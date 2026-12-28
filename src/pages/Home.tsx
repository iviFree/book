import { useMemo } from 'react'
import { more, jobs, ui } from '../content'
import { useLang } from '../i18n'
import { large, wall } from '../pictures'
import { Link } from '../router'
import { paint, shortName, tracks } from '../tracks'
import Contact from '../ui/Contact'
import Picture from '../ui/Picture'
import Scene from '../ui/Scene'
import { useXray } from '../ui/XrayPanel'

/** Work that backs up each discipline, by its place in ui.capabilities. */
const proof = [[], ['quinie-john', 'bamx', 'vindow', 'gov'], ['copa-live', 'palacio', 'totalplay', 'nox', 'google', 'wendys']]

export default function Home() {
  const { t, lang } = useLang()
  const { on, setOn } = useXray()
  const panes = useMemo(
    () => [{ src: wall, clear: 0, mode: 0 }, ...tracks.map((c) => ({ src: large(c.img), clear: 1, mode: 1 }))],
    [],
  )
  return (
    <>
      <main id="main" tabIndex={-1}>
        <Scene panes={panes}>
          <section className="pane hero" aria-labelledby="hero">
            <div className="words">
              <h1 id="hero">{t(ui.heroTitle)}</h1>
              <div className="under">
                <p>{t(ui.heroEyebrow)}</p>
                <p className="hint">{t(ui.focusHint)}</p>
                <Link className="go" href="/#work">
                  {t(ui.heroCtaWork)}
                </Link>
              </div>
            </div>
          </section>
          <div id="work" tabIndex={-1}>
            {tracks.map((c) => (
              <section key={c.id} id={`case-${c.id}`} className="pane paint" tabIndex={-1} aria-labelledby={`t-${c.id}`} style={paint(c)}>
                {c.img && <Picture className="flat" src={c.img} alt={c.alt ? t(c.alt) : ''} sizes="(max-width: 900px) 100vw, 60vw" />}
                <div className="words">
                  <h2 id={`t-${c.id}`}>{shortName(c, lang)}</h2>
                  <p className="sum">{t(c.summary)}</p>
                  <p className="meta">
                    {t(c.role)}, {c.year}
                  </p>
                  <Link className="go whole" href={`/work/${c.id}`}>
                    {t(ui.viewCase)}
                    <span className="sr-only">: {shortName(c, lang)}</span>
                  </Link>
                </div>
              </section>
            ))}
          </div>
        </Scene>

        <div className="after">
        <section className="read now" aria-labelledby="now-title">
          <h2 id="now-title">{t(ui.nowTitle)}</h2>
          <div>
            <p className="lead">{t(ui.nowBody)}</p>
            <ul className="stack">
              {ui.nowHighlights.map((h) => (
                <li key={h.t.en}>
                  <h3>{t(h.t)}</h3>
                  <p>{t(h.d)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="read crafts" aria-labelledby="cap-title">
          <h2 id="cap-title">{t(ui.capLabel)}</h2>
          {ui.capabilities.map((c, i) => (
            <details key={c.t.en} name="craft" open={i === 0}>
              <summary>
                <h3>{t(c.t)}</h3>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 12h18" />
                  <path className="up" d="M12 3v18" />
                </svg>
              </summary>
              <div className="panel">
                <ul>
                  {c.items[lang].map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                {proof[i].length === 0 ? (
                  <div>
                    <p className="lead">{t(ui.xray.pitch)}</p>
                    <button type="button" className="go" aria-pressed={on} onClick={() => setOn(!on)}>
                      {t(ui.xray.see)}
                    </button>
                  </div>
                ) : (
                  <ul className="thumbs">
                    {proof[i].map((id) => {
                      const w = tracks.find((x) => x.id === id)!
                      return (
                        <li key={id}>
                          <Link href={`/work/${id}`}>
                            {w.img && <Picture src={w.img} alt="" sizes="(max-width: 900px) 44vw, 18vw" />}
                            {shortName(w, lang)}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </details>
          ))}
        </section>

        <section className="read" id="approach" tabIndex={-1} aria-labelledby="approach-title">
          <h2 id="approach-title">{t(ui.approachTitle)}</h2>
          <ul className="four">
            {ui.principles.map((p) => (
              <li key={p.t.en}>
                <h3>{t(p.t)}</h3>
                <p>{t(p.d)}</p>
              </li>
            ))}
          </ul>
          <h3>{t(ui.siteFeaturesLabel)}</h3>
          <ul className="feats">
            {ui.siteFeatures[lang].map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>

        <section className="read" aria-labelledby="more-title">
          <h2 id="more-title">{t(ui.moreLabel)}</h2>
          <ul className="more">
            {more.map((m) => (
              <li key={m.name}>
                <Picture src={m.img} alt="" sizes="(max-width: 900px) 46vw, 23vw" />
                <h3>{m.name}</h3>
                <p>
                  {t(m.desc)}, {m.year}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="read" id="experience" tabIndex={-1} aria-labelledby="exp-title">
          <h2 id="exp-title">{t(ui.expTitle)}</h2>
          <ol className="jobs">
            {jobs.map((j) => (
              <li key={j.company}>
                <span>{j.years.replace('now', t(ui.now))}</span>
                <b>{j.company}</b>
                <span>
                  {t(j.role)}
                  {j.note && `. ${t(j.note)}`}
                </span>
              </li>
            ))}
          </ol>
          <h3>{t(ui.eduLabel)}</h3>
          <ul className="four">
            {ui.education.map((e) => (
              <li key={e.s}>
                <b>{t(e.t)}</b>
                <p>{e.s}</p>
              </li>
            ))}
          </ul>
        </section>
        </div>
      </main>
      <Contact />
    </>
  )
}
