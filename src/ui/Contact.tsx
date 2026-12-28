import { EMAIL, ui } from '../content'
import { useLang } from '../i18n'
import { wall } from '../pictures'
import Scene from './Scene'

const panes = [{ src: wall, clear: 0, mode: 0 }]

/** The home page closes the way it opens, under the glass. A case already ends on the next project's. */
export default function Contact({ plain }: { plain?: boolean }) {
  const { t } = useLang()
  const body = (
    <div className="pane">
        <div className="words">
          <h2 id="contact-title">{t(ui.contactTitle)}</h2>
          <div className="reach">
            <p className="lead">{t(ui.contactBody)}</p>
            <a className="mail" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
          </div>
          <div className="foot">
            <p>© {new Date().getFullYear()} Alonso Antúnez</p>
            <p>{t(ui.footer)}</p>
            <a href="#main">{t(ui.backTop)}</a>
          </div>
        </div>
      </div>
  )
  return (
    <footer className={plain ? 'contact plain' : 'contact'} id="contact" tabIndex={-1} aria-labelledby="contact-title">
      {plain ? (
        body
      ) : (
        <Scene panes={panes} inner>
          {body}
        </Scene>
      )}
    </footer>
  )
}
