/**
 * Reeded glass in plain WebGL2. The work sits behind it: frosted, it turns into ribbons of colour;
 * where the visitor passes a finger or the pointer, or where the page comes to rest, it clears.
 */
export const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A,B,M;
uniform vec2 res; uniform vec4 ra,rb; uniform float aa,ab,ca,cb,ma,mb,ea,eb,k,t,fw,side,grow,focus,dim,film;
out vec4 o;
vec3 look(sampler2D s, vec2 px, vec4 r, float asp, float fr, float drift){
  float H=max(r.w,r.z/asp); vec2 size=vec2(H*asp,H);
  vec2 uv=(px-r.xy)/size+.5; uv.x+=drift;
  float l=fr*5.; vec2 d=vec2(0.,.05*fr);
  return (textureLod(s,uv,l).rgb*2.+textureLod(s,uv+d,l).rgb*1.5+textureLod(s,uv-d,l).rgb*1.5+textureLod(s,uv+2.*d,l).rgb+textureLod(s,uv-2.*d,l).rgb)/7.;
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  float cell=floor(px.x/fw), f=px.x/fw-cell, x=(cell+.5)*fw/res.x, y=px.y/res.y;
  // The change of project crosses the glass like light, from one side to the other.
  float q=smoothstep(0.,1.,clamp(k*1.9-x*.9,0.,1.));
  float m=mix(ma,mb,q), e=mix(ea,eb,q);
  // Hanging: a curtain with a slow wave along its hem. Sideways: it fades into the text column.
  float len=e-.045+sin(x*7.+t*.35)*.028+sin(x*15.-t*.22)*.014;
  // Opening: the curtain unrolls ribbon by ribbon, or slides in from the edge.
  len=mix(-.3,len,smoothstep(0.,1.,clamp(grow*1.6-x*.6,0.,1.)));
  float hang=1.-smoothstep(len-.3,len,y);
  float at=side+(1.-grow)*.85;
  float open=smoothstep(at,at+.2,x);
  float al=mix(hang,open,m);
  float move=sin(3.14159*clamp(k,0.,1.));
  float touch=texture(M,vec2(px.x/res.x,y)).r*(1.-smoothstep(0.,.35,move));
  float rest=mix(ca,cb,q)*(1.-move)*smoothstep(.45,1.,al)*focus;
  float fr=1.-smoothstep(0.,1.,max(rest,touch));
  float c=f-.5;
  vec2 s=vec2(px.x+(c*abs(c)*5.+c*1.6)*fw*fr,px.y);
  vec3 col=mix(look(A,s,ra,aa,fr,ma<0.?0.:t*.006*(1.-ca)),look(B,s,rb,ab,fr,t*.006*(1.-cb)),q);
  float g=dot(col,vec3(.299,.587,.114));
  // Frosted, the colours calm down; clear, they are the work's own.
  col=mix(col,g+(col-g)*.86,fr);
  // X-ray: the picture turns into a cool plate, from one side to the other.
  col=mix(col,mix(vec3(.07,.1,.17),vec3(.93,.95,1.),g),smoothstep(0.,1.,clamp(film*1.5-px.x/res.x*.5,0.,1.)));
  col*=mix(1.,.88+.2*f,fr);
  col+=fr*(.16*smoothstep(.86,.98,f)*(1.-smoothstep(.98,1.,f))+.05*(1.-abs(c)*2.));
  o=vec4(clamp(col,0.,1.)*dim*al,al);
}`

export type Pane = { src: string | string[]; clear: number; mode: number }
/** How the glass arrives: it unrolls, or it is already there and comes into focus. */
export type Intro = 'unroll' | 'focus'
type Tex = { t: WebGLTexture; asp: number; ready: boolean }

export class Glass {
  private gl: WebGL2RenderingContext
  private u: Record<string, WebGLUniformLocation | null> = {}
  private tex = new Map<number, Tex>()
  private maskTex: WebGLTexture
  private mask = document.createElement('canvas')
  private mx: CanvasRenderingContext2D
  private raf = 0
  private last = 0
  private time = 0
  private touched = false
  private x = -1
  private y = -1
  private held = 0
  private rest = 0
  private dpr = 1.75
  private slow = 0
  private seen = true
  private near = false
  private age = 0
  private film = 0
  private io: IntersectionObserver
  private ro: ResizeObserver
  private ends: number[] = []
  still = false

  constructor(private canvas: HTMLCanvasElement, private sections: HTMLElement[], private panes: Pane[], private intro: Intro, private scene: HTMLElement) {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false })
    if (!gl) throw new Error('no webgl2')
    this.gl = gl
    const prog = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog)
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    for (const n of ['A', 'B', 'M', 'res', 'ra', 'rb', 'aa', 'ab', 'ca', 'cb', 'ma', 'mb', 'ea', 'eb', 'k', 't', 'fw', 'side', 'grow', 'focus', 'dim', 'film']) this.u[n] = gl.getUniformLocation(prog, n)
    gl.uniform1i(this.u.A, 0)
    gl.uniform1i(this.u.B, 1)
    gl.uniform1i(this.u.M, 2)

    this.mask.width = 160
    this.mask.height = 100
    this.mx = this.mask.getContext('2d', { willReadFrequently: true })!
    this.mx.fillRect(0, 0, 160, 100)
    this.maskTex = this.texture(gl.CLAMP_TO_EDGE)

    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(canvas)
    sections.forEach((s) => this.ro.observe(s))
    this.io = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting
      if (e.intersectionRatio > 0.3) this.near = true
      if (this.seen) this.wake()
    }, { threshold: [0, 0.35] })
    this.io.observe(canvas)
    window.addEventListener('scroll', this.wake, { passive: true })
    window.addEventListener('pointermove', this.onMove, { passive: true })
    window.addEventListener('pointerdown', this.onMove, { passive: true })
    // Touch events keep coming while the page scrolls; pointer events do not.
    window.addEventListener('touchmove', this.onTouch, { passive: true })
    this.resize()
  }

  wake = () => {
    if (!this.raf && this.seen) {
      this.last = performance.now()
      this.raf = requestAnimationFrame(this.frame)
    }
  }

  private onMove = (e: PointerEvent) => this.point(e.clientX, e.clientY)
  private onTouch = (e: TouchEvent) => this.point(e.touches[0].clientX, e.touches[0].clientY)
  private point(cx: number, cy: number) {
    const b = this.canvas.getBoundingClientRect()
    this.x = (cx - b.left) / b.width
    this.y = (cy - b.top) / b.height
    this.held = 1
    this.touched = true
    this.wake()
  }

  private texture(wrap: number) {
    const gl = this.gl
    const t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(document.documentElement.dataset.theme === 'dark' ? [36, 41, 50, 255] : [225, 228, 234, 255]))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap === gl.REPEAT ? gl.MIRRORED_REPEAT : wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    return t
  }

  private load(i: number): Tex {
    const got = this.tex.get(i)
    if (got) return got
    const gl = this.gl
    const { src } = this.panes[i]
    const wall = Array.isArray(src)
    const x: Tex = { t: this.texture(wall ? gl.REPEAT : gl.MIRRORED_REPEAT), asp: 1.2955, ready: false }
    this.tex.set(i, x)
    const get = (url: string) => {
      const im = new Image()
      im.src = url
      return im.decode().then(() => im)
    }
    void Promise.all((wall ? src : [src]).map(get))
      .then((ims) => {
        let from: TexImageSource = ims[0]
        if (wall) {
          // The first pane is a wall with every project on it.
          const cols = Math.ceil(ims.length / 2)
          const c = document.createElement('canvas')
          c.width = cols * 512
          c.height = 790
          const g = c.getContext('2d')!
          ims.forEach((im, n) => g.drawImage(im, (n % cols) * 512, Math.floor(n / cols) * 395, 512, 395))
          from = c
          x.asp = c.width / c.height
        }
        gl.bindTexture(gl.TEXTURE_2D, x.t)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        x.ready = true
        this.canvas.dataset.ready = 'true'
        this.wake()
      })
      .catch(() => {})
    return x
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas
    if (!w || !h) return
    const d = Math.min(window.devicePixelRatio || 1, this.dpr)
    const W = Math.round(w * d)
    const H = Math.round(h * d)
    if (this.canvas.width !== W || this.canvas.height !== H) {
      this.canvas.width = W
      this.canvas.height = H
    }
    // The ribbons always end above the words, whatever the text size.
    let room = true
    this.ends = this.sections.map((s) => {
      const text = s.querySelector<HTMLElement>('.words')!
      const top = (text.getBoundingClientRect().top - s.getBoundingClientRect().top - 14) / h
      if (s.offsetHeight > h * 1.08 || top < 0.2) room &&= w >= 900 && s.offsetHeight <= h * 1.08
      return top
    })
    this.scene.dataset.glass = room ? 'on' : 'off'
    this.wake()
  }

  private frame = (now: number) => {
    this.raf = 0
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    if (!this.still) this.time += dt
    const gl = this.gl
    const { width: W, height: H, clientWidth: w } = this.canvas

    // Where the page is, measured in panes.
    let at = 0
    const bar = parseFloat(getComputedStyle(this.canvas).top)
    this.sections.forEach((s, i) => {
      const b = s.getBoundingClientRect()
      if (b.top <= bar + 1) at = i + Math.min(1, Math.max(0, bar - b.top) / b.height)
    })
    const n = this.panes.length - 1
    const i = Math.min(n, Math.floor(at))
    const j = Math.min(n, i + 1)
    let k = i === j ? 0 : at - i
    if (this.still) k = k > 0.5 ? 1 : 0

    // On phones the words leave before the glass reaches them. The last pane takes its glass with it.
    this.sections.forEach((s, n) => {
      const o = n === i && i < j && w < 900 ? Math.max(0, 1 - (at - i) * 4) : 1
      s.querySelector<HTMLElement>('.words')!.style.opacity = o === 1 ? '' : o.toFixed(2)
    })

    // The clear trail closes right behind the finger. It wanders by itself until the first touch.
    const g = this.mx
    g.globalCompositeOperation = 'source-over'
    g.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * 6)})`
    g.fillRect(0, 0, 160, 100)
    let { x, y } = this
    if (!this.still && !this.touched) {
      x = 0.5 + Math.sin(this.time * 0.45) * 0.36
      y = Math.max(0.2, (this.ends[i] ?? 0.5) * 0.55) + Math.sin(this.time * 0.73) * 0.1
      this.held = 1
    }
    if (this.held > 0.02) {
      const R = 160 * Math.min(0.26, 150 / w)
      const ry = (R / 160) * (W / H) * 100
      g.save()
      g.translate(x * 160, y * 100)
      g.scale(1, ry / R)
      const grad = g.createRadialGradient(0, 0, R * 0.25, 0, 0, R)
      grad.addColorStop(0, `rgba(255,255,255,${0.5 * this.held})`)
      grad.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = grad
      g.fillRect(-R, -R, R * 2, R * 2)
      g.restore()
      this.held *= Math.exp(-dt * 14)
    }
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, this.maskTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.mask)

    // The arrival waits for the picture and for the glass to be on screen.
    if (this.near && this.tex.get(0)?.ready) this.age += dt
    const ease = (v: number) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 3
    gl.uniform1f(this.u.grow, this.still || this.intro === 'focus' ? 1 : ease(this.age / 1.5))
    gl.uniform1f(this.u.focus, this.still || this.intro === 'unroll' ? 1 : ease((this.age - 0.35) / 1.5))

    // At night the work shines a little less.
    gl.uniform1f(this.u.dim, document.documentElement.dataset.theme === 'dark' ? 0.88 : 1)

    const film = document.documentElement.dataset.xray ? 1 : 0
    this.film = this.still ? film : this.film + Math.max(-dt / 0.6, Math.min(dt / 0.9, film - this.film))
    gl.uniform1f(this.u.film, this.film)

    const wide = w >= 900
    const side = 0.38
    const put = (s: 'a' | 'b', p: number, unit: number) => {
      gl.activeTexture(unit)
      const x = this.load(p)
      gl.activeTexture(unit)
      gl.bindTexture(gl.TEXTURE_2D, x.t)
      const mode = wide ? this.panes[p].mode : 0
      const e = this.ends[p] ?? 0.5
      gl.uniform1f(this.u[`a${s}`], x.asp)
      gl.uniform1f(this.u[`c${s}`], this.panes[p].clear)
      gl.uniform1f(this.u[`m${s}`], mode)
      gl.uniform1f(this.u[`e${s}`], e)
      if (mode) gl.uniform4f(this.u[`r${s}`], W * (0.5 + (side + 0.06) / 2), H / 2, W * (1 - side - 0.06), H)
      else gl.uniform4f(this.u[`r${s}`], W / 2, (H * e) / 2, W, H * e)
    }
    put('a', i, gl.TEXTURE0)
    put('b', j, gl.TEXTURE1)
    if (j < n) this.load(j + 1)
    gl.viewport(0, 0, W, H)
    gl.uniform2f(this.u.res, W, H)
    gl.uniform1f(this.u.k, k)
    gl.uniform1f(this.u.t, this.time)
    gl.uniform1f(this.u.side, side)
    gl.uniform1f(this.u.fw, W / Math.round(wide ? w / 46 : w / 26))
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // Slower devices get fewer pixels.
    this.slow = dt > 0.026 ? this.slow + 1 : Math.max(0, this.slow - 1)
    if (this.slow > 45 && this.dpr > 1) {
      this.dpr -= 0.375
      this.slow = 0
      this.resize()
    }
    this.rest = this.held > 0.02 ? 60 : this.rest - 1
    if (this.seen && (!this.still || this.rest > 0)) this.raf = requestAnimationFrame(this.frame)
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.seen = false
    this.io.disconnect()
    this.ro.disconnect()
    window.removeEventListener('scroll', this.wake)
    window.removeEventListener('pointermove', this.onMove)
    window.removeEventListener('pointerdown', this.onMove)
    window.removeEventListener('touchmove', this.onTouch)
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
