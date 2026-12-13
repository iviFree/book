import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

/**
 * A follower ring for mouse users. The system cursor stays (people rely on it, and on its size
 * settings); the ring only adds weight. Over a project image it opens up and shows a label
 * taken from data-cursor. Decorative: aria-hidden, and gone without full motion or a fine pointer.
 */
export default function Cursor() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.6 })
  const [label, setLabel] = useState<string | null>(null)
  const [down, setDown] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const el = (e.target as Element | null)?.closest?.('[data-cursor]')
      setLabel(el ? el.getAttribute('data-cursor') : null)
    }
    const leave = () => setVisible(false)
    const press = () => setDown(true)
    const release = () => setDown(false)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
    }
  }, [x, y])

  return (
    <motion.div
      className="cursor"
      aria-hidden="true"
      data-active={label ? 'true' : undefined}
      data-down={down ? 'true' : undefined}
      style={{ x: sx, y: sy, opacity: visible ? 1 : 0 }}
    >
      <span className="cursor-ring" />
      <span className="cursor-label">{label}</span>
    </motion.div>
  )
}
