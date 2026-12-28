import { useMemo, type CSSProperties } from 'react'
import { ui } from '../content'
import { useLang } from '../i18n'
import { large } from '../pictures'
import { Link } from '../router'
import { shortName, tracks, type Track } from '../tracks'
import Contact from '../ui/Contact'
import Picture from '../ui/Picture'
import Scene from '../ui/Scene'

const paint = (c: Track) => ({ '--tint': c.tint, '--ink': c.ink }) as CSSProperties

export default function CasePage({ index }: { index: number }) {
  const { t, lang } = useLang()
  const c = tracks[index]
  const next = tracks[(index + 1) % tracks.length]
  const open = useMemo(() => [{ src: large(c.img), clear: 1, mode: 1 }], [c])
  const after = useMemo(() => [{ src: large(next.img), clear: 0, mode: 1 }], [next])
  return (
    <>
      <main id="main" tabIndex={-1}>
        <article className="case" style={paint(c)}>
          <Scene panes={open} intro="focus">
            <header className="pane" style={paint(c)}>
              <div className="words">
                <h1 id="page-title" tabIndex={-1}>
                  {c.id === 'gov' && lang === 'es' ? 'Plataformas de inteligencia para gobierno' : c.client}
                </h1>
                <p className="sum">{t(c.summary)}</p>
              </div>
            </header>
          </Scene>

          <dl className="facts">
            <div>
              <dt>{t(ui.role)}</dt>
              <dd>{t(c.role)}</dd>
            </div>
            {c.via && (
              <div>
                <dt>{t(ui.with)}</dt>
                <dd>{t(c.via)}</dd>
              </div>
            )}
            <div>
              <dt>{t(ui.year)}</dt>
              <dd>{c.year}</dd>
            </div>
            <div>
              <dt>{t(ui.stack)}</dt>
              <dd>{c.stack}</dd>
            </div>
            {c.url && (
              <div>
                <dt>Web</dt>
                <dd>
                  <a href={c.url} target="_blank" rel="noreferrer">
                    {t(ui.visit)}
                    <span className="sr-only">
                      {' '}
                      {c.client} {t(ui.opensNew)}
                    </span>
                  </a>
                </dd>
              </div>
            )}
          </dl>

          <section className="why" aria-labelledby="why">
            <h2 id="why">{t(ui.challenge)}</h2>
            <p>{t(c.challenge)}</p>
          </section>

          {c.img && (
            <figure className="full">
              <Picture src={c.img} alt={c.alt ? t(c.alt) : ''} sizes="100vw" />
            </figure>
          )}

          <section className={`did did-${index % 3}`} aria-labelledby="did">
            {c.img && (
              <div className="closer" style={{ '--at': c.at } as CSSProperties}>
                <Picture src={c.img} alt="" sizes="160vw" />
              </div>
            )}
            <div className="told">
              <h2 id="did">{t(ui.whatIDid)}</h2>
              <p>{t(c.did)}</p>
              <Link className="go" href={`/#case-${c.id}`}>
                {t(ui.allWork)}
              </Link>
            </div>
          </section>
        </article>

        <Scene panes={after} inner>
          <section className="pane next" style={paint(next)} aria-labelledby="next">
            <div className="words">
              <p>{t(ui.nextProject)}</p>
              <h2 id="next">{shortName(next, lang)}</h2>
              <p className="sum">{t(next.summary)}</p>
              <Link className="go whole" href={`/work/${next.id}`}>
                {t(ui.viewCase)}
                <span className="sr-only">: {shortName(next, lang)}</span>
              </Link>
            </div>
          </section>
        </Scene>
      </main>
      <Contact plain />
    </>
  )
}
