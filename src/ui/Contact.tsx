import { EMAIL, ui } from '../content'
import { useLang } from '../i18n'

export default function Contact() {
  const { t } = useLang()
  return (
    <footer className="contact" id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <h2 id="contact-title">{t(ui.contactTitle)}</h2>
      <p className="lead">{t(ui.contactBody)}</p>
      <a className="mail" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <div className="foot">
        <p>© {new Date().getFullYear()} Alonso Antúnez</p>
        <p>{t(ui.footer)}</p>
        <a href="#main">{t(ui.backTop)}</a>
      </div>
    </footer>
  )
}
