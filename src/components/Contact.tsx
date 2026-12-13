import { useRef } from 'react'
import { motion, useReducedMotionConfig, useScroll, useTransform } from 'motion/react'
import { useLang } from '../i18n'
import { EMAIL, GITHUB, ui } from '../content'
import Reveal from './Reveal'
import Scramble from './Scramble'

export default function Contact() {
  const { t, lang } = useLang()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotionConfig()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.92, 1])

  return (
    <>
      <section id="contact" ref={ref} className="section contact" aria-labelledby="contact-title" tabIndex={-1}>
        <motion.div className="container" style={{ scale }}>
          <Reveal>
            <p className="label"><Scramble text={t(ui.contactLabel)} /></p>
          </Reveal>
          <Reveal as="h2">
            <span id="contact-title" className="display-xl">
              {t(ui.contactTitle)}
            </span>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{t(ui.contactBody)}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <a className="email-link glitch-hover" href={`mailto:${EMAIL}`}>
              {EMAIL}
              <span aria-hidden="true"> →</span>
            </a>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className="contact-links">
              <li>
                <a className="text-link" href={GITHUB} target="_blank" rel="noreferrer">
                  GitHub<span className="sr-only"> {t(ui.opensNew)}</span>
                  <span aria-hidden="true"> ↗</span>
                </a>
              </li>
              <li>
                <a className="text-link" href={lang === 'es' ? '/docs/cv-es.pdf' : '/docs/cv-en.pdf'} target="_blank" rel="noreferrer">
                  {t(ui.resume)}<span className="sr-only"> {t(ui.opensNew)}</span>
                  <span aria-hidden="true"> ↗</span>
                </a>
              </li>
              <li>
                <a className="text-link" href={lang === 'es' ? '/docs/portfolio-es.pdf' : '/docs/portfolio-en.pdf'} target="_blank" rel="noreferrer">
                  {t(ui.archive)}<span className="sr-only"> {t(ui.opensNew)}</span>
                  <span aria-hidden="true"> ↗</span>
                </a>
              </li>
            </ul>
          </Reveal>
        </motion.div>
      </section>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p>© {new Date().getFullYear()} Alonso Antúnez</p>
          <p className="footer-note">{t(ui.footer)}</p>
          <p className="eot" aria-hidden="true">// END OF TRANSMISSION</p>
          <a className="text-link" href="#main">
            {t(ui.backTop)} <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
    </>
  )
}
