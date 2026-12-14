import { useRef } from 'react'
import { motion, useReducedMotionConfig, useScroll, useTransform } from 'motion/react'
import { useLang } from '../i18n'
import { cases, ui, type Case } from '../content'
import { Link } from '../router'
import { useSignalImage } from '../gl/SignalLayer'
import { caseClient } from '../components/Work'
import Kinetic from '../components/Kinetic'
import Reveal from '../components/Reveal'
import Scramble from '../components/Scramble'
import Contact from '../components/Contact'
import { imageSet } from '../media'

function NextCase({ c }: { c: Case }) {
  const { t, lang } = useLang()
  const frame = useRef<HTMLAnchorElement>(null)
  const img = useRef<HTMLImageElement>(null)
  useSignalImage(img, frame)
  const client = caseClient(c, lang)
  return (
    <nav className="cp-next container" aria-label={t(ui.nextProject)}>
      <Link ref={frame} href={`/work/${c.id}`} className="cp-next-link" data-cursor={t(ui.cursorView)}>
        {c.img && (
          <picture>
            <source type="image/avif" srcSet={imageSet(c.img).avif} sizes="100vw" />
            <img
              ref={img}
              src={c.img}
              srcSet={imageSet(c.img).webp}
              sizes="100vw"
              alt=""
              loading="lazy"
              decoding="async"
              width={1600}
              height={1235}
            />
          </picture>
        )}
        <span className="cp-next-shade" aria-hidden="true" />
        <span className="cp-next-label">{t(ui.nextProject)}</span>
        <span className="cp-next-title">{client}</span>
        <span className="cp-next-arrow" aria-hidden="true">
          →
        </span>
      </Link>
    </nav>
  )
}

export default function CasePage({ id }: { id: string }) {
  const { t, lang } = useLang()
  const index = cases.findIndex((c) => c.id === id)
  const c = cases[index]
  const next = cases[(index + 1) % cases.length]
  const frame = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const reduce = useReducedMotionConfig()
  useSignalImage(img, frame)

  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-7%', '7%'])

  const client = caseClient(c, lang)
  const num = String(index + 1).padStart(2, '0')
  const total = String(cases.length).padStart(2, '0')

  return (
    <>
      <main id="main" tabIndex={-1} className="case-page" key={c.id}>
        <header className="cp-hero container">
          <Link href={`/#case-${c.id}`} className="cp-back text-link">
            <span aria-hidden="true">← </span>
            {t(ui.allWork)}
          </Link>
          <p className="label">
            <Scramble text={`${t(ui.caseLabel)} · ${num} / ${total}`} />
          </p>
          <h1 className="cp-title" tabIndex={-1} id="page-title">
            <Kinetic text={client} delay={0.35} />
          </h1>
          {c.via && (
            <motion.p
              className="case-via"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              {(lang === 'es' ? 'vía ' : 'via ') + t(c.via)}
            </motion.p>
          )}
          <motion.p
            className="lead cp-summary"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {t(c.summary)}
          </motion.p>
        </header>

        <div className="container">
          <div ref={frame} className="case-media cp-media" data-signal="color">
            {c.img && c.alt ? (
              <picture>
                <source type="image/avif" srcSet={imageSet(c.img).avif} sizes="(max-width: 860px) 110vw, 100vw" />
                <motion.img
                  ref={img}
                  src={c.img}
                  srcSet={imageSet(c.img).webp}
                  sizes="(max-width: 860px) 110vw, 100vw"
                  alt={t(c.alt)}
                  decoding="async"
                  fetchPriority="high"
                  width={1600}
                  height={1235}
                  style={{ y, scale: 1.16 }}
                />
              </picture>
            ) : c.visual ? (
              <div className="case-visual">
                <span className="case-visual-big">{c.visual.big}</span>
                <span className="case-visual-label">{t(c.visual.label)}</span>
              </div>
            ) : null}
          </div>
        </div>

        <section className="container cp-body" aria-label={t(ui.caseLabel)}>
          <Reveal>
            <dl className="cp-meta">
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
              {c.url && (
                <div>
                  <dt>Web</dt>
                  <dd>
                    <a className="text-link" href={c.url} target="_blank" rel="noreferrer">
                      {t(ui.visit)}
                      <span className="sr-only"> {client} {t(ui.opensNew)}</span>
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </Reveal>
          <div className="cp-text">
            <Reveal>
              <h2 className="cp-h">
                <span className="cp-h-num" aria-hidden="true">
                  01
                </span>
                {t(ui.challenge)}
              </h2>
              <p className="cp-p">{t(c.challenge)}</p>
            </Reveal>
            <Reveal>
              <h2 className="cp-h">
                <span className="cp-h-num" aria-hidden="true">
                  02
                </span>
                {t(ui.whatIDid)}
              </h2>
              <p className="cp-p">{t(c.did)}</p>
            </Reveal>
          </div>
        </section>

        <NextCase c={next} />
      </main>
      <Contact />
    </>
  )
}
