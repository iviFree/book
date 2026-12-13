import { useRef } from 'react'
import { motion, useReducedMotionConfig, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useLang } from '../i18n'
import { ui } from '../content'
import CodeField from './CodeField'
import Scramble from './Scramble'

function Word({ children, progress, range, reduce }: { children: string; progress: MotionValue<number>; range: [number, number]; reduce: boolean | null }) {
  // Large text: 0.4 opacity still keeps 3:1 contrast on the dark background.
  const opacity = useTransform(progress, range, reduce ? [1, 1] : [0.4, 1])
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{' '}
    </>
  )
}

/**
 * Pinned parallax scene. Three depths move at different speeds while the section is pinned:
 * a canvas of drifting accessibility code (far), HUD rings (middle) and the statement (near).
 * The statement lights up word by word as you scroll.
 */
export default function Interlude() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotionConfig()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const yFar = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['6%', '-14%'])
  const yMid = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['18%', '-28%'])
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-25, 35])
  const scaleMid = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.85, 1.15])
  const yNear = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['10%', '-10%'])

  const words = t(ui.interludeTitle).split(' ')
  const step = 0.6 / words.length

  return (
    <section ref={ref} className="interlude" aria-labelledby="interlude-title">
      <div className="interlude-sticky">
        <motion.div className="interlude-far" style={{ y: yFar }}>
          <CodeField className="code-field" />
        </motion.div>

        <motion.div className="interlude-mid" style={{ y: yMid, rotate, scale: scaleMid }} aria-hidden="true">
          <svg viewBox="0 0 600 600" className="hud-rings">
            <circle cx="300" cy="300" r="290" className="ring ring-1" />
            <circle cx="300" cy="300" r="230" className="ring ring-2" />
            <circle cx="300" cy="300" r="170" className="ring ring-3" />
            <path d="M300 0 V40 M300 560 V600 M0 300 H40 M560 300 H600" className="ring-ticks" />
          </svg>
        </motion.div>

        <motion.div className="interlude-near container" style={{ y: yNear }}>
          <p className="label">
            <Scramble text={t(ui.interludeLabel)} />
          </p>
          <h2 id="interlude-title" className="interlude-title">
            {words.map((w, i) => (
              <Word key={i} progress={scrollYProgress} range={[0.1 + i * step, 0.1 + (i + 1) * step]} reduce={reduce}>
                {w}
              </Word>
            ))}
          </h2>
          <p className="lead">{t(ui.interludeBody)}</p>
        </motion.div>
      </div>
    </section>
  )
}
