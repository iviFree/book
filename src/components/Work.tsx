import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, useScroll, useTransform } from 'motion/react'
import { useLang } from '../i18n'
import { cases, govClientEs, ui, type Case } from '../content'
import Reveal from './Reveal'
import Scramble from './Scramble'

const ease = [0.22, 1, 0.36, 1] as const

function CaseItem({ c, index }: { c: Case; index: number }) {
  const { t, lang } = useLang()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const titleId = useId()
  const figRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotionConfig()

  // Parallax: the image drifts inside its frame while the frame crosses the viewport.
  const { scrollYProgress } = useScroll({ target: figRef, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-8%', '8%'])

  const client = c.id === 'gov' && lang === 'es' ? govClientEs : c.client
  const num = String(index + 1).padStart(2, '0')

  return (
    <article className="case" aria-labelledby={titleId}>
      <motion.div
        ref={figRef}
        className="case-media hud-frame"
        initial={reduce ? false : { clipPath: 'inset(12% 6% 12% 6%)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.2, ease }}
      >
        {c.img && c.alt ? (
          <motion.img
            src={c.img}
            alt={t(c.alt)}
            loading={index < 2 ? 'eager' : 'lazy'}
            decoding="async"
            width={1600}
            height={1235}
            style={{ y, scale: 1.18 }}
          />
        ) : c.visual ? (
          // Typographic panel for projects without screenshots yet.
          <div className="case-visual">
            <motion.span className="case-visual-big" style={{ y }}>
              {c.visual.big}
            </motion.span>
            <span className="case-visual-label">{t(c.visual.label)}</span>
          </div>
        ) : null}
      </motion.div>

      <div className="case-body">
        <Reveal>
          <p className="case-num" aria-hidden="true">
            {num}
          </p>
          <h3 id={titleId} className="case-title glitch-hover">
            {client}
          </h3>
          {c.via && <p className="case-via">{(lang === 'es' ? 'vía ' : 'via ') + t(c.via)}</p>}
          <p className="case-summary">{t(c.summary)}</p>
          <dl className="case-meta">
            <div>
              <dt>{t(ui.role)}</dt>
              <dd>{t(c.role)}</dd>
            </div>
            <div>
              <dt>{t(ui.year)}</dt>
              <dd>{c.year}</dd>
            </div>
            <div>
              <dt>{t(ui.stack)}</dt>
              <dd>{c.stack}</dd>
            </div>
          </dl>
          <div className="case-actions">
            <button
              type="button"
              className="btn btn-ghost"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? t(ui.closeCase) : t(ui.readCase)}
              <span className="sr-only">: {client}</span>
              <span className={`chev${open ? ' up' : ''}`} aria-hidden="true">
                ↓
              </span>
            </button>
            {c.url && (
              <a className="text-link" href={c.url} target="_blank" rel="noreferrer">
                {t(ui.visit)}
                <span className="sr-only"> {client} {t(ui.opensNew)}</span>
                <span aria-hidden="true"> ↗</span>
              </a>
            )}
          </div>
        </Reveal>

        <div id={panelId}>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                className="case-panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.45, ease }}
              >
                <h4>{t(ui.challenge)}</h4>
                <p>{t(c.challenge)}</p>
                <h4>{t(ui.whatIDid)}</h4>
                <p>{t(c.did)}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  )
}

export default function Work() {
  const { t } = useLang()
  return (
    <section id="work" className="section work" aria-labelledby="work-title" tabIndex={-1}>
      <div className="container">
        <Reveal>
          <p className="label"><Scramble text={t(ui.workLabel)} /></p>
        </Reveal>
        <Reveal as="h2">
          <span id="work-title" className="display-md">
            {t(ui.workTitle)}
          </span>
        </Reveal>
        <div className="cases">
          {cases.map((c, i) => (
            <CaseItem key={c.id} c={c} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
