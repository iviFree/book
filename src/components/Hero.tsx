import { Fragment, useRef } from 'react'
import { motion, useReducedMotionConfig, useScroll, useTransform } from 'motion/react'
import { useLang } from '../i18n'
import { ui } from '../content'
import Scramble from './Scramble'

const ease = [0.22, 1, 0.36, 1] as const

export default function Hero() {
  const { t, lang } = useLang()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotionConfig()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const bigX = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-30%'])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0.2])
  // The giant word stretches open from condensed to wide as you scroll past it.
  const bigWidth = useTransform(scrollYProgress, [0, 0.9], reduce ? [88, 88] : [75, 100], { clamp: true })
  const bigFvs = useTransform(bigWidth, (w) => `'wdth' ${w.toFixed(1)}`)
  const words = t(ui.heroTitle).split(' ')

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="container">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <Scramble text={t(ui.heroEyebrow)} />
        </motion.p>

        {/* Each word slides up from behind a mask. The h1 keeps the full sentence for assistive tech. */}
        <motion.h1 id="hero-title" className="hero-title" style={{ opacity: fade }} key={lang}>
          <span className="sr-only">{t(ui.heroTitle)}</span>
          <span aria-hidden="true" className="glitch-shadow">
            {words.map((w, i) => (
              <Fragment key={i}>
                <span className="word-mask">
                  <motion.span
                    className="word"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.9, delay: 0.15 + i * 0.06, ease }}
                  >
                    {w}
                  </motion.span>
                </span>{' '}
              </Fragment>
            ))}
          </span>
        </motion.h1>

        <motion.div
          className="hero-bottom"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.8, ease }}
        >
          <p className="hero-body">{t(ui.heroBody)}</p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#work">
              {t(ui.heroCtaWork)}
              <span aria-hidden="true"> ↓</span>
            </a>
            <a className="btn btn-ghost" href="#contact">
              {t(ui.heroCtaContact)}
            </a>
          </div>
        </motion.div>
      </div>

      <div className="hud" aria-hidden="true">
        <span>N 19°25′ · W 99°08′</span>
        <span>WCAG 2.2 · AA</span>
        <span className="hud-status">
          <span className="dot" /> {lang === 'es' ? 'En línea' : 'Online'}
        </span>
      </div>

      <motion.div className="hero-big glitch" data-text={t(ui.heroBig)} style={{ x: bigX, fontVariationSettings: bigFvs }} aria-hidden="true">
        {t(ui.heroBig)}
      </motion.div>
    </section>
  )
}
