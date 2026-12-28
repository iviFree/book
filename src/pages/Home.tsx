import { useMemo, type CSSProperties } from 'react'
import { more, jobs, ui } from '../content'
import { useLang } from '../i18n'
import { Link } from '../router'
import { shortName, tracks } from '../tracks'
import Contact from '../ui/Contact'
import Picture from '../ui/Picture'
import Scene from '../ui/Scene'

const small = (src?: string) => (src ?? '').replace('.webp', '-640.webp')
const large = (src?: string) => (src ?? '').replace('.webp', window.innerWidth * window.devicePixelRatio > 1300 ? '.webp' : '-1080.webp')
/** The opening shows the most colourful work, ordered so neighbours blend well. */
const wall = ['wendys', 'copa-live', 'nox', 'totalplay', 'vindow', 'bamx']
/** Work that backs up each discipline, by its place in ui.capabilities. */
const proof = [[], ['quinie-john', 'bamx', 'vindow', 'gov'], ['copa-live', 'palacio', 'totalplay', 'nox', 'google', 'wendys']]

export default function Home() {
  const { t, lang } = useLang()
  const panes = useMemo(
    () => [{ src: wall.map((id) => small(tracks.find((c) => c.id === id)?.img)), clear: 0, mode: 0 }, ...tracks.map((c) => ({ src: large(c.img), clear: 1, mode: 1 }))],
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
              <section key={c.id} id={`case-${c.id}`} className="pane" tabIndex={-1} aria-labelledby={`t-${c.id}`} style={{ '--tint': c.tint, '--ink': c.ink } as CSSProperties}>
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
            <article key={c.t.en}>
              <h3>{t(c.t)}</h3>
              <ul>
                {c.items[lang].map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              <p className="proof">
                {i === 0 ? (
                  <a href="#now-title">Thomson Reuters</a>
                ) : (
                  proof[i].map((id) => {
                    const c = tracks.find((x) => x.id === id)!
                    return (
                      <Link key={id} href={`/work/${id}`}>
                        {shortName(c, lang)}
                      </Link>
                    )
                  })
                )}
              </p>
            </article>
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
      <div className="free" aria-hidden="true" />
    </>
  )
}
