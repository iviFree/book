import { ui } from '../content'
import { useLang } from '../i18n'
import { Link } from '../router'
import { tracks } from '../tracks'
import Scene from '../ui/Scene'

const panes = [{ src: tracks.slice(0, 8).map((c) => (c.img ?? '').replace('.webp', '-640.webp')), clear: 0, mode: 0 }]

export default function NotFound() {
  const { t } = useLang()
  return (
    <main id="main" tabIndex={-1}>
      <Scene panes={panes}>
        <section className="pane hero" aria-labelledby="page-title">
          <div className="words">
            <h1 id="page-title" tabIndex={-1}>
              {t(ui.notFoundTitle)}
            </h1>
            <div className="under">
              <p>{t(ui.notFoundBody)}</p>
              <Link className="go" href="/">
                {t(ui.notFoundCta)}
              </Link>
            </div>
          </div>
        </section>
      </Scene>
    </main>
  )
}
