import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

// Real accessibility code: the "video" in the background is made of the craft itself.
const SNIPPETS = [
  '<button aria-pressed="true">',
  'role="alert"',
  'aria-live="polite"',
  'const { errors, focusNext } = useErrorSummary(form)',
  'if (e.altKey && e.key === "e") focusNext()',
  '@media (prefers-reduced-motion: reduce) {',
  ':focus-visible { outline: 2px solid var(--accent) }',
  'aria-describedby="email-error"',
  '<nav aria-label="Main">',
  'tabIndex={-1}',
  'contrast("#3ef2ff", "#07080a") // 13.9:1',
  'await axe.run(document)',
  '<img src="hero.webp" alt="" />',
  'aria-expanded={open}',
  '// WCAG 2.4.11 Focus Not Obscured',
  'scroll-padding-top: 5rem;',
  '<main id="main" tabindex="-1">',
  '<label for="email">Email</label>',
  'aria-invalid="true"',
  '<a class="skip-link" href="#main">',
  'element.inert = true',
  'summary.focus({ preventScroll: false })',
  'min-height: 44px; /* target size */',
  '<html lang="es">',
  'forced-colors: active',
  'useId() // stable label ids',
  'aria-controls={panelId}',
  'prefers-contrast: more',
]

type RGB = [number, number, number]
type Line = { text: string; y: number; hot: number; color?: RGB }

// Cyan, blue, green, pink… and red, rarely.
const HOT: RGB[] = [
  [62, 242, 255], [62, 242, 255], [77, 124, 255], [61, 255, 168], [255, 79, 216], [255, 79, 216],
  [62, 242, 255], [77, 124, 255], [61, 255, 168], [255, 59, 92],
]
type Col = {
  x: number
  speed: number
  alpha: number
  size: number
  lines: Line[]
  gap: number
  pulse: number | null
  pulseColor: RGB
}

const pick = () => SNIPPETS[Math.floor(Math.random() * SNIPPETS.length)]
const hotColor = () => HOT[Math.floor(Math.random() * HOT.length)]
const GLITCH = '#%&$@01<>/\\_|'
// Replace a few characters, briefly, while a line is lit: a subtle signal glitch.
const corrupt = (text: string) =>
  text.replace(/./g, (ch) => (ch !== ' ' && Math.random() < 0.12 ? GLITCH[Math.floor(Math.random() * GLITCH.length)] : ch))

type Props = {
  className?: string
  /** -1 drifts up, 1 falls like a curtain. */
  direction?: 1 | -1
  /** Base font size in px (the nearest columns add a few more). */
  size?: number
  /** Approximate distance between columns, in px. */
  columnWidth?: number
  /** Overall opacity multiplier for the resting text. */
  intensity?: number
  /** How often a given line lights up on its own, per second. */
  hotRate?: number
  /** How often a column gets a scan pulse that lights its lines in a cascade, per second. */
  pulseRate?: number
}

/**
 * Canvas "code rain": columns of accessibility code drifting upward at different depths,
 * with the occasional line lighting up in neon. Decorative (aria-hidden).
 * It only animates while on screen, and renders a single still frame under reduced motion.
 */
export default function CodeField({
  className,
  direction = -1,
  size: baseSize = 11,
  columnWidth = 260,
  intensity = 1,
  hotRate = 0.08,
  pulseRate = 0.05,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotionConfig()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let dpr = 1
    let cols: Col[] = []
    let raf = 0
    let visible = false
    let last = performance.now()
    let lastDraw = 0
    const FONT = '"Geist Mono Variable", ui-monospace, monospace'

    // Text is drawn once into small sprites and then blitted: fillText and shadowBlur on every
    // frame were what made scrolling through the intro stutter.
    const rest = new Map<string, HTMLCanvasElement>()
    const lit = new Map<string, HTMLCanvasElement>()
    const PAD = 14
    const sprite = (text: string, size: number, color?: RGB) => {
      const c = document.createElement('canvas')
      const g = c.getContext('2d')!
      g.font = `${size}px ${FONT}`
      const tw = Math.ceil(g.measureText(text).width) + PAD * 2
      const th = Math.ceil(size * 1.5) + PAD * 2
      c.width = Math.ceil(tw * dpr)
      c.height = Math.ceil(th * dpr)
      g.scale(dpr, dpr)
      g.font = `${size}px ${FONT}`
      const by = PAD + size
      if (color) {
        const [r, gg, b] = color
        // Chromatic ghosts: pink to the left, cyan to the right, then the glowing line.
        g.fillStyle = 'rgba(255, 79, 216, 0.35)'
        g.fillText(text, PAD - 1.5, by)
        g.fillStyle = 'rgba(62, 242, 255, 0.35)'
        g.fillText(text, PAD + 1.5, by)
        g.shadowColor = `rgba(${r}, ${gg}, ${b}, 0.9)`
        g.shadowBlur = 12
        g.fillStyle = `rgb(${r}, ${gg}, ${b})`
      } else {
        g.fillStyle = 'rgb(160, 220, 228)'
      }
      g.fillText(text, PAD, by)
      return c
    }
    const getRest = (text: string, size: number) => {
      const k = size + '|' + text
      let c = rest.get(k)
      if (!c) rest.set(k, (c = sprite(text, size)))
      return c
    }
    const getLit = (text: string, size: number, color: RGB) => {
      const k = size + '|' + color.join(',') + '|' + text
      let c = lit.get(k)
      if (c) {
        // Keep recently used sprites at the end so the oldest are dropped first.
        lit.delete(k)
        lit.set(k, c)
        return c
      }
      c = sprite(text, size, color)
      lit.set(k, c)
      if (lit.size > 90) lit.delete(lit.keys().next().value!)
      return c
    }
    const blit = (c: HTMLCanvasElement, x: number, y: number, size: number) =>
      ctx.drawImage(c, x - PAD, y - size - PAD, c.width / dpr, c.height / dpr)

    const build = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5)
      if (nextDpr !== dpr) {
        rest.clear()
        lit.clear()
      }
      dpr = nextDpr
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const colWidth = w < 700 ? columnWidth * 0.8 : columnWidth
      const count = Math.max(2, Math.ceil(w / colWidth) + 1)
      cols = Array.from({ length: count }, (_, i) => {
        const depth = Math.random() // 0 = far, 1 = near
        const size = Math.round(baseSize + depth * 4)
        const gap = size * 2.1
        const lines: Line[] = []
        for (let y = -Math.random() * gap * 4; y < h + gap; y += gap * (1 + Math.round(Math.random() * 1.5))) {
          lines.push({ text: pick(), y, hot: 0 })
        }
        return {
          x: i * colWidth + (Math.random() - 0.5) * 60,
          speed: 6 + depth * 18,
          alpha: (0.07 + depth * 0.22) * intensity,
          size,
          gap,
          lines,
          pulse: null,
          pulseColor: HOT[0],
        }
      })
    }

    const step = (c: Col) => c.gap * (1 + Math.round(Math.random() * 1.5))

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const c of cols) {
        // Scan pulse: travels down the column and lights each line it crosses.
        if (dt > 0 && c.pulse === null && Math.random() < pulseRate * dt) {
          c.pulse = -c.gap
          c.pulseColor = hotColor()
        }
        if (c.pulse !== null) {
          c.pulse += 520 * dt
          if (c.pulse > h + c.gap) c.pulse = null
        }

        for (const l of c.lines) {
          l.y += direction * c.speed * dt
          if (l.hot > 0) l.hot = Math.max(0, l.hot - dt * 0.6)
          if (dt > 0 && Math.random() < hotRate * dt) {
            l.hot = 1
            l.color = hotColor()
          }
          if (c.pulse !== null && l.hot < 0.6 && Math.abs(l.y - c.pulse) < c.gap * 0.6) {
            l.hot = 0.85
            l.color = c.pulseColor
          }
          if (l.y < -c.gap * 2 || l.y > h + c.gap * 2) continue

          if (l.hot > 0) {
            const color = l.color ?? HOT[0]
            if (l.hot > 0.75 && Math.random() < 0.18) {
              // A brief corrupted frame: drawn directly, it changes every time.
              const [r, g, b] = color
              ctx.font = `${c.size}px ${FONT}`
              ctx.globalAlpha = 1
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, c.alpha + 0.6 * l.hot)})`
              ctx.fillText(corrupt(l.text), c.x, l.y)
              continue
            }
            ctx.globalAlpha = c.alpha * (1 - l.hot)
            if (ctx.globalAlpha > 0.01) blit(getRest(l.text, c.size), c.x, l.y, c.size)
            ctx.globalAlpha = Math.min(1, l.hot * 0.95)
            blit(getLit(l.text, c.size, color), c.x, l.y, c.size)
          } else {
            ctx.globalAlpha = c.alpha
            blit(getRest(l.text, c.size), c.x, l.y, c.size)
          }
        }

        // Recycle lines that left the canvas, keeping the list ordered top to bottom.
        if (direction < 0) {
          const first = c.lines[0]
          if (first && first.y < -c.gap) {
            c.lines.shift()
            const lastLine = c.lines[c.lines.length - 1]
            c.lines.push({ text: pick(), y: (lastLine ? lastLine.y : h) + step(c), hot: 0 })
          }
        } else {
          const lastLine = c.lines[c.lines.length - 1]
          if (lastLine && lastLine.y > h + c.gap) {
            c.lines.pop()
            const first = c.lines[0]
            c.lines.unshift({ text: pick(), y: (first ? first.y : 0) - step(c), hot: 0 })
          }
        }
      }
      ctx.globalAlpha = 1
    }

    // The drift is slow, so 30 frames a second look the same and leave room for scrolling.
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - lastDraw < 31) return
      lastDraw = now
      const dt = Math.min(0.08, (now - last) / 1000)
      last = now
      draw(dt)
    }

    const start = () => {
      if (reduce || raf) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    build()
    draw(0)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      build()
      draw(0)
    })
    ro.observe(canvas)

    // Fonts load async; redraw once they're ready so the first frame uses the mono font.
    document.fonts?.ready.then(() => {
      rest.clear()
      lit.clear()
      draw(0)
    })

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
    }
  }, [reduce, direction, baseSize, columnWidth, intensity, hotRate, pulseRate])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
