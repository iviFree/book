import { useId, useRef } from 'react'
import { motion, useReducedMotionConfig, useScroll, useTransform } from 'motion/react'
import { useLang } from '../i18n'
import { cases, govClientEs, ui, type Case } from '../content'
import { Link, useRouter } from '../router'
import { useFullMotion } from '../motionPref'
import { useSignalImage } from '../gl/SignalLayer'
import Reveal from './Reveal'
import Scramble from './Scramble'
import { imageSet } from '../media'

const ease = [0.22, 1, 0.36, 1] as const
// The image is drawn 18% larger for the parallax.
const SIZES = '(max-width: 860px) 110vw, 70vw'

export function caseClient(c: Case, lang: string) {
  return c.id === 'gov' && lang === 'es' ? govClientEs : c.client
}

function CaseItem({ c, index }: { c: Case; index: number }) {
  const { t, lang } = useLang()
  const { navigate } = useRouter()
  const titleId = useId()
  const figRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const reduce = useReducedMotionConfig()
  const full = useFullMotion()
  useSignalImage(imgRef, figRef)

  // Parallax: the image drifts inside its frame while the frame crosses the viewport.
  const { scrollYProgress } = useScroll({ target: figRef, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-8%', '8%'])

  const client = caseClient(c, lang)
  const num = String(index + 1).padStart(2, '0')
  const href = `/work/${c.id}`

  return (
    <article className="case" id={`case-${c.id}`} aria-labelledby={titleId} tabIndex={-1}>
      {/* Mouse shortcut to the case; keyboard and screen reader users get the real link below. */}
      <motion.div
        ref={figRef}
        className="case-media"
        data-cursor={t(ui.cursorView)}
        onClick={() => navigate(href)}
        // With full motion the WebGL layer does the reveal; this is the fallback.
        initial={reduce || full ? false : { clipPath: 'inset(12% 6% 12% 6%)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.2, ease }}
      >
        {c.img && c.alt ? (
          <picture>
            <source type="image/avif" srcSet={imageSet(c.img).avif} sizes={SIZES} />
            <motion.img
              ref={imgRef}
              src={c.img}
              srcSet={imageSet(c.img).webp}
              sizes={SIZES}
              alt={t(c.alt)}
              loading={index < 2 ? 'eager' : 'lazy'}
              decoding="async"
              width={1600}
              height={1235}
              style={{ y, scale: 1.18 }}
            />
          </picture>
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
          </dl>
          <div className="case-actions">
            <Link className="btn btn-ghost" href={href}>
              {t(ui.viewCase)}
              <span className="sr-only">: {client}</span>
              <span className="chev" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </Reveal>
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
