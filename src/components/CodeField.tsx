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
type Col = { x: number; speed: number; alpha: number; size: number; lines: Line[]; gap: number }

const pick = () => SNIPPETS[Math.floor(Math.random() * SNIPPETS.length)]

/**
 * Canvas "code rain": columns of accessibility code drifting upward at different depths,
 * with the occasional line lighting up in neon. Decorative (aria-hidden).
 * It only animates while on screen, and renders a single still frame under reduced motion.
 */
export default function CodeField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotionConfig()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let cols: Col[] = []
    let raf = 0
    let visible = false
    let last = performance.now()

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const colWidth = w < 700 ? 210 : 260
      const count = Math.max(2, Math.ceil(w / colWidth) + 1)
      cols = Array.from({ length: count }, (_, i) => {
        const depth = Math.random() // 0 = far, 1 = near
        const size = 11 + depth * 4
        const gap = size * 2.1
        const lines: Line[] = []
        for (let y = -Math.random() * gap * 4; y < h + gap; y += gap * (1 + Math.round(Math.random() * 1.5))) {
          lines.push({ text: pick(), y, hot: 0 })
        }
        return {
          x: i * colWidth + (Math.random() - 0.5) * 60,
          speed: 6 + depth * 18,
          alpha: 0.07 + depth * 0.22,
          size,
          gap,
          lines,
        }
      })
    }

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const c of cols) {
        ctx.font = `${c.size}px "Geist Mono Variable", ui-monospace, monospace`
        for (const l of c.lines) {
          l.y -= c.speed * dt
          if (l.hot > 0) l.hot = Math.max(0, l.hot - dt * 0.9)
          if (dt > 0 && Math.random() < 0.0009) {
            l.hot = 1
            l.color = HOT[Math.floor(Math.random() * HOT.length)]
          }
          if (l.hot > 0) {
            const [r, g, b] = l.color ?? HOT[0]
            const a = Math.min(1, c.alpha + 0.6 * l.hot)
            // Chromatic ghosts: pink to the left, cyan to the right.
            ctx.shadowBlur = 0
            ctx.fillStyle = `rgba(255, 79, 216, ${0.35 * l.hot})`
            ctx.fillText(l.text, c.x - 1.5, l.y)
            ctx.fillStyle = `rgba(62, 242, 255, ${0.35 * l.hot})`
            ctx.fillText(l.text, c.x + 1.5, l.y)
            ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.9)`
            ctx.shadowBlur = 12 * l.hot
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`
          } else {
            ctx.shadowBlur = 0
            ctx.fillStyle = `rgba(160, 220, 228, ${c.alpha})`
          }
          ctx.fillText(l.text, c.x, l.y)
        }
        // Recycle lines that left the top.
        const first = c.lines[0]
        if (first && first.y < -c.gap) {
          c.lines.shift()
          const lastLine = c.lines[c.lines.length - 1]
          c.lines.push({ text: pick(), y: (lastLine ? lastLine.y : h) + c.gap * (1 + Math.round(Math.random() * 1.5)), hot: 0 })
        }
      }
      ctx.shadowBlur = 0
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      draw(dt)
      raf = requestAnimationFrame(loop)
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
    document.fonts?.ready.then(() => draw(0))

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
    }
  }, [reduce])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
