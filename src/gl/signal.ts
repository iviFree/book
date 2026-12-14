/**
 * "Signal" image layer. One fixed WebGL canvas sits behind the page and draws every registered
 * project image exactly where its <img> is, so the HTML stays the source of truth (alt text,
 * layout, lazy loading) while the pixels get the effect:
 *   - a soft reveal the first time an image enters the screen (colour channels converge),
 *   - RGB split and a slight bend that follow scroll speed,
 *   - a lens ripple and chromatic aberration around the pointer on hover,
 *   - a cool monochrome grade at rest that blooms into full colour on hover (or, on touch
 *     screens, while the image crosses the middle of the screen). Frames marked
 *     data-signal="color" stay in colour.
 * It is only created when full motion is allowed and WebGL works; otherwise the plain images show.
 */
import { addTicker } from '../smooth'

const VERT = `
attribute vec2 aPos;
uniform vec4 uRect;   // x, y, w, h in CSS px (top-left origin)
uniform vec2 uView;   // viewport size in CSS px
uniform float uVel;
varying vec2 vUv;
void main() {
  vUv = aPos;
  vec2 p = uRect.xy + aPos * uRect.zw;
  // Bend: the middle of the image lags a little behind fast scrolling.
  p.y += sin(aPos.x * 3.14159) * uVel * 48.0;
  vec2 clip = p / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`

const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexSize;
uniform vec2 uSize;
uniform vec2 uMouse;
uniform float uTime;
uniform float uHover;
uniform float uReveal;
uniform float uVel;
uniform float uColor;
varying vec2 vUv;

vec2 cover(vec2 uv) {
  float rs = uSize.x / uSize.y;
  float ri = uTexSize.x / uTexSize.y;
  vec2 s = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
  return (uv - 0.5) * s + 0.5;
}

void main() {
  vec2 uv = vUv;
  float aspect = uSize.x / uSize.y;

  // Hover: a soft lens ripple around the pointer and a slow push-in.
  vec2 d = uv - uMouse;
  d.x *= aspect;
  float dist = length(d);
  vec2 dirM = dist > 0.0001 ? d / dist : vec2(1.0, 0.0);
  float ripple = sin(dist * 26.0 - uTime * 3.2) * exp(-dist * 4.5) * 0.007 * uHover;
  uv += dirM * ripple;
  uv = (uv - 0.5) * (1.0 - 0.035 * uHover - 0.04 * (1.0 - uReveal)) + 0.5;

  // Reveal: no glitch bands, just the colour channels converging as the image settles.
  float glitch = 1.0 - uReveal;

  // Chromatic aberration: always a hair, more with speed, hover and the reveal.
  float split = 0.0015 + abs(uVel) * 0.018 + uHover * 0.010 * exp(-dist * 2.2) + glitch * 0.02;
  vec2 dir = normalize(mix(vec2(1.0, 0.0), dirM, uHover * 0.65) + vec2(0.0, uVel * 0.8));
  float r = texture2D(uTex, cover(uv + dir * split)).r;
  float g = texture2D(uTex, cover(uv)).g;
  float b = texture2D(uTex, cover(uv - dir * split)).b;
  vec3 col = vec3(r, g, b);

  // Art direction: every project rests as the same cool monochrome plate, so bright and
  // dark mockups sit together on the black page; colour comes back with attention.
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  lum = smoothstep(0.02, 0.98, lum);
  vec3 mono = mix(vec3(0.03, 0.035, 0.045), vec3(0.62, 0.67, 0.7), lum);
  col = mix(mono, col, uColor);

  // A soft wipe from the top, with a slight lift in from 4% zoom.
  float front = uReveal * 1.25;
  float mask = 1.0 - smoothstep(front - 0.25, front, vUv.y);

  gl_FragColor = vec4(col * mask, mask);
}`

type Item = {
  img: HTMLImageElement
  frame: HTMLElement
  tex: WebGLTexture | null
  size: [number, number]
  hover: number
  mouse: [number, number]
  revealStart: number | null
  onLoad: () => void
  visible: boolean
  color: number
  keep: boolean
}

const SEG = 24

export class Signal {
  private gl: WebGLRenderingContext
  private prog: WebGLProgram
  private items = new Set<Item>()
  private u: Record<string, WebGLUniformLocation | null> = {}
  private count = 0
  private stopTicker: () => void
  private dpr = 1
  private vel = 0
  private lastY = window.scrollY
  private lastT = 0
  private px = -1
  private py = -1
  private lost = false
  private canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  private drew = false
  // Only frames near the viewport are measured and drawn each frame.
  private io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const it = this.byFrame.get(e.target)
        if (it) it.visible = e.isIntersecting
      }
    },
    { rootMargin: '25% 0px' },
  )
  private byFrame = new Map<Element, Item>()

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', {
      premultipliedAlpha: true,
      antialias: true,
      alpha: true,
      // Software rendering would make the whole page stutter: fall back to plain images instead.
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'high-performance',
    })
    if (!gl) throw new Error('no webgl')
    this.gl = gl
    this.prog = this.program(VERT, FRAG)
    gl.useProgram(this.prog)
    for (const name of ['uRect', 'uView', 'uVel', 'uTex', 'uTexSize', 'uSize', 'uMouse', 'uTime', 'uHover', 'uReveal', 'uColor']) {
      this.u[name] = gl.getUniformLocation(this.prog, name)
    }

    // A subdivided quad so the vertex shader can bend it.
    const pos: number[] = []
    for (let y = 0; y <= SEG; y++) for (let x = 0; x <= SEG; x++) pos.push(x / SEG, y / SEG)
    const idx: number[] = []
    for (let y = 0; y < SEG; y++)
      for (let x = 0; x < SEG; x++) {
        const a = y * (SEG + 1) + x
        idx.push(a, a + 1, a + SEG + 1, a + 1, a + SEG + 2, a + SEG + 1)
      }
    this.count = idx.length
    const vb = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vb)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW)
    const ib = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(this.prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.enable(gl.SCISSOR_TEST)
    gl.uniform1i(this.u.uTex, 0)

    this.resize()
    window.addEventListener('resize', this.resize)
    window.addEventListener('pointermove', this.onPointer, { passive: true })
    canvas.addEventListener('webglcontextlost', this.onLost)
    this.stopTicker = addTicker(this.render)
  }

  private program(vs: string, fs: string) {
    const gl = this.gl
    const make = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader')
      return sh
    }
    const p = gl.createProgram()!
    gl.attachShader(p, make(gl.VERTEX_SHADER, vs))
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link')
    return p
  }

  // The canvas must match the *visible* viewport exactly. On phones 100vh is taller than the
  // screen while the address bar shows, which stretched the drawing and pushed images off their frames.
  private resize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    this.canvas.style.width = `${w}px`
    this.canvas.style.height = `${h}px`
    this.canvas.width = Math.round(w * this.dpr)
    this.canvas.height = Math.round(h * this.dpr)
  }

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    this.px = e.clientX
    this.py = e.clientY
  }

  private onLost = (e: Event) => {
    e.preventDefault()
    this.lost = true
    this.items.forEach((it) => delete it.frame.dataset.gl)
  }

  add(img: HTMLImageElement, frame: HTMLElement) {
    const item: Item = { img, frame, tex: null, size: [1, 1], hover: 0, mouse: [0.5, 0.5], revealStart: null, onLoad: () => {}, visible: false, color: 0, keep: frame.dataset.signal === 'color' }
    if (item.keep) item.color = 1
    item.onLoad = () => this.upload(item)
    if (img.complete && img.naturalWidth) this.upload(item)
    else img.addEventListener('load', item.onLoad, { once: true })
    this.items.add(item)
    this.byFrame.set(frame, item)
    this.io.observe(frame)
    return () => this.remove(item)
  }

  private upload(item: Item) {
    if (this.lost) return
    const gl = this.gl
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, item.img)
    } catch {
      return
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    item.tex = tex
    item.size = [item.img.naturalWidth, item.img.naturalHeight]
    item.frame.dataset.gl = 'on'
  }

  private remove(item: Item) {
    item.img.removeEventListener('load', item.onLoad)
    if (item.tex) this.gl.deleteTexture(item.tex)
    delete item.frame.dataset.gl
    this.io.unobserve(item.frame)
    this.byFrame.delete(item.frame)
    this.items.delete(item)
  }

  private render = (t: number) => {
    if (this.lost) return
    const gl = this.gl
    const time = t / 1000
    const dt = this.lastT ? Math.min(0.1, time - this.lastT) : 0.016
    this.lastT = time

    // Scroll speed, smoothed and normalised to roughly -1..1.
    const y = window.scrollY
    const raw = dt > 0 ? (y - this.lastY) / dt : 0
    this.lastY = y
    this.vel += (Math.max(-1, Math.min(1, raw / 4000)) - this.vel) * 0.12

    // Nothing near the viewport: clear once, then leave the canvas alone.
    let any = false
    for (const it of this.items) if (it.visible && it.tex) any = true
    if (!any) {
      if (this.drew) {
        gl.scissor(0, 0, this.canvas.width, this.canvas.height)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        this.drew = false
      }
      return
    }
    this.drew = true

    const vw = window.innerWidth
    const vh = window.innerHeight
    if (Math.round(vh * this.dpr) !== this.canvas.height || Math.round(vw * this.dpr) !== this.canvas.width) this.resize()
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.scissor(0, 0, this.canvas.width, this.canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(this.u.uView, vw, vh)
    gl.uniform1f(this.u.uTime, time)
    gl.uniform1f(this.u.uVel, this.vel)

    for (const it of this.items) {
      if (!it.tex || !it.visible) continue
      const fr = it.frame.getBoundingClientRect()
      if (fr.bottom < 0 || fr.top > vh || fr.width === 0) continue

      if (it.revealStart === null && fr.top < vh * 0.88) it.revealStart = time
      const reveal = it.revealStart === null ? 0 : Math.min(1, (time - it.revealStart) / 1.5)
      const eased = 1 - Math.pow(1 - reveal, 3)

      const inside = this.px >= fr.left && this.px <= fr.right && this.py >= fr.top && this.py <= fr.bottom
      it.hover += ((inside ? 1 : 0) - it.hover) * 0.08
      if (!it.keep) {
        let want = inside ? 1 : 0
        if (!this.canHover) {
          // Touch: colour while the frame's centre is in the middle band of the screen.
          const c = (fr.top + fr.bottom) / 2 / vh
          want = 1 - Math.min(1, Math.max(0, (Math.abs(c - 0.5) - 0.18) / 0.14))
        }
        it.color += (want - it.color) * 0.06
      }
      const ir = it.img.getBoundingClientRect()
      if (inside) {
        const mx = (this.px - ir.left) / ir.width
        const my = (this.py - ir.top) / ir.height
        it.mouse[0] += (mx - it.mouse[0]) * 0.15
        it.mouse[1] += (my - it.mouse[1]) * 0.15
      }

      const d = this.dpr
      // Clip to the visible part of the frame (scissor works in device pixels, from the bottom).
      const left = Math.max(0, fr.left)
      const right = Math.min(vw, fr.right)
      const top = Math.max(0, fr.top)
      const bottom = Math.min(vh, fr.bottom)
      gl.scissor(
        Math.floor(left * d),
        Math.floor((vh - bottom) * d),
        Math.ceil((right - left) * d),
        Math.ceil((bottom - top) * d),
      )
      gl.bindTexture(gl.TEXTURE_2D, it.tex)
      gl.uniform4f(this.u.uRect, ir.left, ir.top, ir.width, ir.height)
      gl.uniform2f(this.u.uSize, ir.width, ir.height)
      gl.uniform2f(this.u.uTexSize, it.size[0], it.size[1])
      gl.uniform2f(this.u.uMouse, it.mouse[0], it.mouse[1])
      gl.uniform1f(this.u.uHover, it.hover)
      gl.uniform1f(this.u.uReveal, eased)
      gl.uniform1f(this.u.uColor, it.color)
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0)
    }
  }

  destroy() {
    this.stopTicker()
    window.removeEventListener('resize', this.resize)
    window.removeEventListener('pointermove', this.onPointer)
    this.canvas.removeEventListener('webglcontextlost', this.onLost)
    for (const it of [...this.items]) this.remove(it)
    this.io.disconnect()
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

/* ---------- Registry so images can register before or after the canvas exists ---------- */
type Reg = { img: HTMLImageElement; frame: HTMLElement; off?: () => void }
const registry = new Set<Reg>()
let active: Signal | null = null

export function attachSignal(s: Signal | null) {
  if (active) registry.forEach((r) => r.off?.())
  active = s
  registry.forEach((r) => (r.off = active?.add(r.img, r.frame)))
}

export function registerImage(img: HTMLImageElement, frame: HTMLElement) {
  const reg: Reg = { img, frame }
  registry.add(reg)
  reg.off = active?.add(img, frame)
  return () => {
    reg.off?.()
    registry.delete(reg)
  }
}
