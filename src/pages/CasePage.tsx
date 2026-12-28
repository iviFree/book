import type { CSSProperties } from 'react'
import { ui } from '../content'
import { useLang } from '../i18n'
import { Link } from '../router'
import { shortName, tracks } from '../tracks'
import Contact from '../ui/Contact'
import Picture from '../ui/Picture'

export default function CasePage({ index }: { index: number }) {
  const { t, lang } = useLang()
  const c = tracks[index]
  const next = tracks[(index + 1) % tracks.length]
  return (
    <>
      <main id="main" tabIndex={-1}>
        <article className="case" style={{ '--tint': c.tint, '--ink': c.ink } as CSSProperties}>
          <header>
            <h1 id="page-title" tabIndex={-1}>
              {c.id === 'gov' && lang === 'es' ? 'Plataformas de inteligencia para gobierno' : c.client}
            </h1>
            <p className="lead">{t(c.summary)}</p>
          </header>
          {c.img && <Picture className="full" src={c.img} alt={c.alt ? t(c.alt) : ''} sizes="100vw" eager />}
          <div className="story">
            <div>
              <h2>{t(ui.challenge)}</h2>
              <p className="lead">{t(c.challenge)}</p>
              <h2>{t(ui.whatIDid)}</h2>
              <p className="lead">{t(c.did)}</p>
            </div>
            <dl>
              <dt>{t(ui.role)}</dt>
              <dd>{t(c.role)}</dd>
              {c.via && (
                <>
                  <dt>{t(ui.with)}</dt>
                  <dd>{t(c.via)}</dd>
                </>
              )}
              <dt>{t(ui.year)}</dt>
              <dd>{c.year}</dd>
              <dt>{t(ui.stack)}</dt>
              <dd>{c.stack}</dd>
              {c.url && (
                <>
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
                </>
              )}
            </dl>
          </div>
          <p className="back">
            <Link href={`/#case-${c.id}`}>{t(ui.allWork)}</Link>
          </p>
        </article>
        <Link className="next" href={`/work/${next.id}`} style={{ '--tint': next.tint, '--ink': next.ink } as CSSProperties}>
          <span>{t(ui.nextProject)}</span>
          <b>{shortName(next, lang)}</b>
        </Link>
      </main>
      <Contact />
    </>
  )
}
