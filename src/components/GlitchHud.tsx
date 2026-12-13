/**
 * Decorative HUD overlay for the intro: fine reticles, measuring rulers, crosshairs,
 * small glyphs, readouts and the occasional glitch block. Everything is aria-hidden,
 * small and low contrast; it stays out of the central area where the text sits.
 * All motion is CSS and stops with the Motion switch or prefers-reduced-motion.
 */

type Pos = { top: string; left?: string; right?: string; delay?: string; dur?: string; c?: string }

const plus: Pos[] = [
  { top: '14%', left: '18%' },
  { top: '22%', right: '24%', delay: '-2s' },
  { top: '71%', left: '12%', delay: '-5s' },
  { top: '82%', right: '16%', delay: '-1s' },
  { top: '38%', left: '6%', delay: '-3s' },
  { top: '58%', right: '7%', delay: '-6s' },
  { top: '9%', left: '52%', delay: '-4s' },
  { top: '90%', left: '40%', delay: '-7s' },
]

const glyphs: (Pos & { kind: 'tri' | 'dia' | 'chev' | 'bars' | 'hex' })[] = [
  { kind: 'tri', top: '18%', left: '30%', c: 'var(--pink)', dur: '7s' },
  { kind: 'dia', top: '76%', right: '28%', c: 'var(--green)', dur: '9s', delay: '-3s' },
  { kind: 'chev', top: '30%', right: '11%', c: 'var(--cyan)', dur: '6s', delay: '-1s' },
  { kind: 'hex', top: '64%', left: '22%', c: 'var(--blue)', dur: '11s', delay: '-6s' },
  { kind: 'bars', top: '12%', right: '36%', c: 'var(--cyan)', dur: '8s', delay: '-4s' },
]

const blocks: Pos[] = [
  { top: '26%', left: '9%', c: 'var(--cyan)', dur: '7s' },
  { top: '67%', right: '9%', c: 'var(--pink)', dur: '9s', delay: '-4s' },
  { top: '44%', right: '20%', c: 'var(--blue)', dur: '11s', delay: '-2s' },
  { top: '85%', left: '27%', c: 'var(--green)', dur: '13s', delay: '-8s' },
  { top: '8%', left: '64%', c: 'var(--red)', dur: '17s', delay: '-11s' },
]

const readout = ['0x3EF2FF', '0x4D7CFF', '0xFF4FD8', '0x3DFFA8', 'A11Y::OK', 'WCAG 2.2']

const style = (p: Pos) => ({
  top: p.top,
  left: p.left,
  right: p.right,
  animationDelay: p.delay,
  animationDuration: p.dur,
  color: p.c,
})

function Glyph({ kind }: { kind: 'tri' | 'dia' | 'chev' | 'bars' | 'hex' }) {
  switch (kind) {
    case 'tri':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 3 L22 20 H2 Z M12 10 V15" />
        </svg>
      )
    case 'dia':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 2 L22 12 L12 22 L2 12 Z M12 7 L17 12 L12 17 L7 12 Z" />
        </svg>
      )
    case 'chev':
      return (
        <svg viewBox="0 0 48 16">
          <path d="M2 2 L10 8 L2 14 M14 2 L22 8 L14 14 M26 2 L34 8 L26 14" />
        </svg>
      )
    case 'hex':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 2 L21 7 V17 L12 22 L3 17 V7 Z M3 7 L12 12 L21 7 M12 12 V22" />
        </svg>
      )
    case 'bars':
      return (
        <svg viewBox="0 0 48 12">
          <path d="M1 1 V11 M4 1 V11 M6 1 V11 M10 1 V11 M13 1 V11 M14 1 V11 M18 1 V11 M22 1 V11 M23 1 V11 M27 1 V11 M31 1 V11 M33 1 V11 M34 1 V11 M38 1 V11 M42 1 V11 M45 1 V11 M47 1 V11" />
        </svg>
      )
  }
}

export default function GlitchHud() {
  return (
    <div className="ghud" aria-hidden="true">
      <div className="ghud-grid" />

      <span className="ghud-corner tl" />
      <span className="ghud-corner tr" />
      <span className="ghud-corner bl" />
      <span className="ghud-corner br" />

      <div className="ghud-ruler">
        {['00', '20', '40', '60', '80'].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>

      <ul className="ghud-readout">
        {readout.map((r, i) => (
          <li key={r} style={{ animationDelay: `${-i * 1.3}s` }}>
            {r}
          </li>
        ))}
      </ul>

      <p className="ghud-tag tag-a">SYS://A11Y-UX</p>
      <p className="ghud-tag tag-b">
        SIG <span className="ghud-blink" /> 98.2%
      </p>

      {plus.map((p, i) => (
        <span key={i} className="ghud-plus" style={style(p)} />
      ))}

      {glyphs.map((g, i) => (
        <span key={i} className={`ghud-glyph g-${g.kind}`} style={style(g)}>
          <Glyph kind={g.kind} />
        </span>
      ))}

      {blocks.map((b, i) => (
        <span key={i} className="ghud-block" style={style(b)} />
      ))}

      <span className="ghud-scan" />
    </div>
  )
}
