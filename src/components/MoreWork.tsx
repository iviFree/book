import { useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { useLang } from '../i18n'
import { more, ui } from '../content'
import Reveal from './Reveal'
import Scramble from './Scramble'

/**
 * A plain list of projects. On devices with a fine pointer, a preview image follows the cursor.
 * The preview is decorative (all the information is in the text), so it is hidden from assistive tech.
 */
export default function MoreWork() {
  const { t } = useLang()
  const [active, setActive] = useState<number | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 300, damping: 30 })
  const sy = useSpring(y, { stiffness: 300, damping: 30 })

  return (
    <section className="section more" aria-labelledby="more-title">
      <div className="container">
        <Reveal as="h2">
          <span id="more-title" className="label">
            <Scramble text={t(ui.moreLabel)} />
          </span>
        </Reveal>
        <ul
          className="more-list"
          onPointerMove={(e) => {
            x.set(e.clientX)
            y.set(e.clientY)
          }}
          onPointerLeave={() => setActive(null)}
        >
          {more.map((m, i) => (
            <Reveal as="li" key={m.name} delay={0.04 * i}>
              <div className="more-row" onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}>
                <span className="more-name">{m.name}</span>
                <span className="more-desc">{t(m.desc)}</span>
                <span className="more-year">{m.year}</span>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            className="more-preview"
            aria-hidden="true"
            style={{ left: sx, top: sy }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.2 }}
          >
            <img src={more[active].img} alt="" />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
