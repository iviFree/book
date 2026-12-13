import { useLang } from '../i18n'
import { jobs, ui } from '../content'
import Reveal from './Reveal'
import Scramble from './Scramble'

export default function Experience() {
  const { t } = useLang()
  return (
    <section id="experience" className="section experience" aria-labelledby="exp-title" tabIndex={-1}>
      <div className="container exp-grid">
        <div className="exp-intro">
          <Reveal>
            <p className="label"><Scramble text={t(ui.expLabel)} /></p>
          </Reveal>
          <Reveal as="h2">
            <span id="exp-title" className="display-md">
              {t(ui.expTitle)}
            </span>
          </Reveal>
          <Reveal delay={0.1} className="edu">
            <h3 className="label"><Scramble text={t(ui.eduLabel)} /></h3>
            <ul>
              {ui.education.map((e) => (
                <li key={e.s}>
                  <span>{t(e.t)}</span>
                  <span className="muted">{e.s}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <ol className="jobs">
          {jobs.map((j, i) => (
            <Reveal as="li" key={j.company} delay={Math.min(i, 6) * 0.04}>
              <span className="job-years">{j.years.replace('now', t(ui.now))}</span>
              <span className="job-company">{j.company}</span>
              <span className="job-role">
                {t(j.role)}
                {j.note && <span className="muted"> · {t(j.note)}</span>}
              </span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
