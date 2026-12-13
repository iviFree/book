import { useState } from 'react'
import { useLang } from '../i18n'
import { brands, ui } from '../content'
import Scramble from './Scramble'

/**
 * Auto-scrolling brand strip. WCAG 2.2.2 asks that anything moving on its own for more than
 * five seconds can be paused, so it has a pause button; under reduced motion it doesn't move at all (CSS).
 */
export default function Marquee() {
  const { t } = useLang()
  const [paused, setPaused] = useState(false)

  return (
    <section className="marquee-section" aria-labelledby="marquee-title">
      <div className="container marquee-head">
        <h2 id="marquee-title" className="label">
          <Scramble text={t(ui.marqueeLabel)} />
        </h2>
        <button
          type="button"
          className="marquee-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
          <span className="sr-only">{t(ui.pause)}</span>
        </button>
      </div>
      <div className={`marquee${paused ? ' is-paused' : ''}`}>
        <ul className="marquee-track">
          {brands.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        {/* Duplicate for a seamless loop; hidden from assistive tech so names aren't read twice. */}
        <ul className="marquee-track" aria-hidden="true">
          {brands.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
