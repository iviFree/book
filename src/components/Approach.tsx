import { useRef } from 'react'
import { motion, useReducedMotionConfig, useScroll, useTransform } from 'motion/react'
import { useLang } from '../i18n'
import { ui } from '../content'
import Reveal from './Reveal'
import Scramble from './Scramble'

export default function Approach() {
  const { t, lang } = useLang()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotionConfig()
  // Scroll-linked background: the grid drifts against the scroll, two soft glows travel at other speeds.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const gridY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-6%', '6%'])
  const glowAY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-25%', '35%'])
  const glowAX = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-10%', '12%'])
  const glowBY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['30%', '-30%'])
  const glowBX = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['8%', '-10%'])

  return (
    <section ref={ref} id="approach" className="section approach" aria-labelledby="approach-title" tabIndex={-1}>
      <div className="approach-bg" aria-hidden="true">
        <motion.div className="approach-grid" style={{ y: gridY }} />
        <motion.div className="approach-glow glow-a" style={{ x: glowAX, y: glowAY }} />
        <motion.div className="approach-glow glow-b" style={{ x: glowBX, y: glowBY }} />
      </div>
      <div className="container">
        <Reveal>
          <p className="label"><Scramble text={t(ui.approachLabel)} /></p>
        </Reveal>
        <Reveal as="h2">
          <span id="approach-title" className="display-lg">
            {t(ui.approachTitle)}
          </span>
        </Reveal>

        <ol className="principles">
          {ui.principles.map((p, i) => (
            <Reveal as="li" key={i} delay={0.08 * i}>
              <span className="principle-n" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{t(p.t)}</h3>
              <p>{t(p.d)}</p>
            </Reveal>
          ))}
        </ol>

        <div className="caps">
          <Reveal>
            <h3 className="label"><Scramble text={t(ui.capLabel)} /></h3>
          </Reveal>
          <div className="caps-grid">
            {ui.capabilities.map((c, i) => (
              <Reveal key={i} delay={0.08 * i}>
                <h4>{t(c.t)}</h4>
                <ul>
                  {c.items[lang].map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="site-features">
          <h3 className="label"><Scramble text={t(ui.siteFeaturesLabel)} /></h3>
          <ul>
            {ui.siteFeatures[lang].map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
