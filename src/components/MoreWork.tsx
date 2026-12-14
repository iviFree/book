import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { useLang } from '../i18n'
import { more, ui } from '../content'
import Reveal from './Reveal'
import Scramble from './Scramble'
import { imageSet } from '../media'

/**
 * A plain list of projects. On devices with a fine pointer, a preview image follows the cursor.
 * The preview is decorative (all the information is in the text), so it is hidden from assistive tech.
 * It only shows while the mouse itself moves: scrolling with a still mouse used to flip through
 * the images as rows slid under the pointer.
 */
export default function MoreWork() {
  const { t } = useLang()
  const [active, setActive] = useState<number | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 300, damping: 30 })
  const sy = useSpring(y, { stiffness: 300, damping: 30 })
  const moved = useRef(false)
  const lastMove = useRef(0)

  useEffect(() => {
    if (active === null) return
    const hide = () => {
      // Scrolling while the mouse rests: hide. Scrolling while it moves: keep following it.
      if (performance.now() - lastMove.current < 200) return
      moved.current = false
      setActive(null)
    }
    window.addEventListener('scroll', hide, { passive: true })
    return () => window.removeEventListener('scroll', hide)
  }, [active])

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
            if (e.pointerType !== 'mouse') return
            lastMove.current = performance.now()
            if (!moved.current) {
              // First real movement: start the preview at the pointer instead of sliding in from a corner.
              x.jump(e.clientX)
              y.jump(e.clientY)
              moved.current = true
            } else {
              x.set(e.clientX)
              y.set(e.clientY)
            }
            const row = (e.target as Element).closest('[data-i]')
            const i = row ? Number(row.getAttribute('data-i')) : null
            if (i !== active) setActive(i)
          }}
          onPointerLeave={() => {
            moved.current = false
            setActive(null)
          }}
        >
          {more.map((m, i) => (
            <Reveal as="li" key={m.name} delay={0.04 * i}>
              <div className="more-row" data-i={i}>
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
            <picture>
              <source type="image/avif" srcSet={imageSet(more[active].img).avif} sizes="320px" />
              <img src={more[active].img} srcSet={imageSet(more[active].img).webp} sizes="320px" alt="" />
            </picture>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
