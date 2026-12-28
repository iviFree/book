import { small } from '../pictures'
import { tracks } from '../tracks'
import { VERT } from './glass'

/**
 * Moving between pages: the ribbons of glass turn shut from the point that was touched,
 * the page changes behind them, and they turn open again.
 */
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A; uniform vec2 res; uniform float shut,open,fw,from; uniform vec3 tint; uniform float has;
out vec4 o;
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  float cell=floor(px.x/fw), f=px.x/fw-cell, x=(cell+.5)*fw/res.x, d=abs(x-from), c=f-.5;
  float s=smoothstep(0.,1.,clamp(shut*1.7-d*.7,0.,1.))*1.04, e=smoothstep(0.,1.,clamp(open*1.7-d*.7,0.,1.))*1.04;
  float al=(1.-smoothstep(s-.04,s,f))*smoothstep(e-.04,e,f+.0001);
  if(s>=1.04&&e<=0.) al=1.;
  float H=max(res.y,res.x/1.2955); vec2 uv=(vec2(px.x+(c*abs(c)*5.+c*1.6)*fw,px.y)-res*.5)/vec2(H*1.2955,H)+.5;
  vec3 col=vec3(0.);
  for(int i=-2;i<3;i++) col+=textureLod(A,uv+vec2(0.,float(i)*.05),4.6).rgb*.2;
  col=mix(tint,col,has)*(.88+.2*f)+.16*smoothstep(.86,.98,f)*(1.-smoothstep(.98,1.,f))+.05*(1.-abs(c)*2.);
  o=vec4(clamp(col,0.,1.)*al,al);
}`

type Kit = { canvas: HTMLCanvasElement; gl: WebGL2RenderingContext; u: (n: string) => WebGLUniformLocation | null; tex: WebGLTexture }
let kit: Kit | null | undefined
let shutting = false
let from = 0.5
window.addEventListener('pointerdown', (e) => (from = e.clientX / window.innerWidth), { passive: true, capture: true })
window.addEventListener('keydown', () => (from = 0.5), { capture: true })

function make(): Kit | null {
  const canvas = document.createElement('canvas')
  canvas.className = 'veil'
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  document.body.append(canvas)
  // A lost context means no veil from then on, never a stuck page.
  canvas.addEventListener('webglcontextlost', () => {
    canvas.remove()
    kit = null
  })
  return { canvas, gl, u: (n) => gl.getUniformLocation(prog, n), tex: gl.createTexture()! }
}

/** Cover the screen, run `change` behind the glass, and open again. Without motion or WebGL it just runs it. */
export async function cover(id: string | null, change: () => void, pace = 1) {
  if (shutting || document.documentElement.dataset.still === 'true') return change()
  if (kit === undefined) kit = make()
  if (!kit) return change()
  const { canvas, gl, u, tex } = kit
  shutting = true
  const track = tracks.find((c) => c.id === id)
  const dark = document.documentElement.dataset.theme === 'dark'
  const tint = track ? (dark ? track.dark[0] : track.tint) : dark ? '#39414e' : '#c9d0db'
  const d = Math.min(window.devicePixelRatio || 1, 1.25)
  canvas.style.display = 'block'
  const { clientWidth: w, clientHeight: h } = canvas
  canvas.width = Math.round(w * d)
  canvas.height = Math.round(h * d)
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.uniform2f(u('res'), canvas.width, canvas.height)
  gl.uniform1f(u('fw'), canvas.width / Math.round(w >= 900 ? w / 46 : w / 26))
  gl.uniform1f(u('from'), from)
  gl.uniform3f(u('tint'), ...([1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16) / 255) as [number, number, number]))
  gl.uniform1f(u('has'), 0)

  // The picture joins as soon as it is decoded; until then the glass wears the project's tint.
  let has = 0
  let want = 0
  if (track?.img) {
    const im = new Image()
    im.src = small(track.img)
    im.decode()
      .then(() => {
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        want = 1
      })
      .catch(() => {})
  }
  const play = (name: 'shut' | 'open', ms: number) =>
    new Promise<void>((done) => {
      const t0 = performance.now()
      const step = (now: number) => {
        const k = Math.min(1, Math.max(0, (now - t0) / ms))
        has += (want - has) * 0.25
        gl.uniform1f(u('has'), has)
        gl.uniform1f(u(name), k)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        if (k < 1) requestAnimationFrame(step)
        else done()
      }
      requestAnimationFrame(step)
      // Hidden tabs do not run animation frames.
      window.setTimeout(done, ms + 400)
    })
  gl.uniform1f(u('open'), 0)
  await play('shut', 520 * pace)
  change()
  await new Promise((r) => window.setTimeout(r, 120))
  await play('open', 700 * pace)
  canvas.style.display = 'none'
  shutting = false
}
