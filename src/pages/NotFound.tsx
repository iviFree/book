import { useLang } from '../i18n'
import { ui } from '../content'
import { Link } from '../router'
import Scramble from '../components/Scramble'

export default function NotFound() {
  const { t } = useLang()
  return (
    <main id="main" tabIndex={-1} className="not-found">
      <div className="nf-big glitch" data-text="404" aria-hidden="true">
        404
      </div>
      <div className="container nf-body">
        <p className="label">
          <Scramble text={t(ui.notFoundLabel)} />
        </p>
        <h1 id="page-title" tabIndex={-1} className="display-lg">
          {t(ui.notFoundTitle)}
        </h1>
        <p className="lead">{t(ui.notFoundBody)}</p>
        <Link href="/" className="btn btn-primary">
          {t(ui.notFoundCta)}
        </Link>
      </div>
    </main>
  )
}
