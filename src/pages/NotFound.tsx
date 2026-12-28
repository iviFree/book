import { ui } from '../content'
import { useLang } from '../i18n'
import { wall } from '../pictures'
import { Link } from '../router'
import Scene from '../ui/Scene'

const panes = [{ src: wall, clear: 0, mode: 0 }]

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
