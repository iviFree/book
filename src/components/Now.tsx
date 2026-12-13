import { useLang } from '../i18n'
import { ui } from '../content'
import Reveal from './Reveal'
import Scramble from './Scramble'

export default function Now() {
  const { t } = useLang()
  return (
    <section className="section now" aria-labelledby="now-title">
      <div className="container now-grid">
        <Reveal>
          <p className="label">
            <span className="dot" aria-hidden="true" /> <Scramble text={`${t(ui.nowLabel)} · Thomson Reuters`} />
          </p>
        </Reveal>
        <div>
          <Reveal as="h2">
            <span id="now-title" className="display-md">
              {t(ui.nowTitle)}
            </span>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{t(ui.nowBody)}</p>
          </Reveal>
          <ul className="highlights">
            {ui.nowHighlights.map((h, i) => (
              <Reveal as="li" key={i} delay={0.08 * i}>
                <h3>{t(h.t)}</h3>
                <p>{t(h.d)}</p>
              </Reveal>
            ))}
          </ul>
          <ul className="stats">
            {ui.stats.map((s, i) => (
              <Reveal as="li" key={s.n} delay={0.1 * i}>
                <span className="stat-n">{s.n}</span>
                <span className="stat-l">{t(s.label)}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
