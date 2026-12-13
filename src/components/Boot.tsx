import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ui } from '../content'
import { getLenis } from '../smooth'

/**
 * Boot sequence shown once per visit (and only with full motion): a short system log,
 * a counter that runs to 100 while fonts load, then the screen lifts off with an RGB split.
 * It is decorative (aria-hidden) and never longer than about two seconds.
 */
export default function Boot({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0)
  const [fontsReady, setFontsReady] = useState(false)

  useEffect(() => {
    getLenis()?.stop()
    let alive = true
    document.fonts?.ready.then(() => alive && setFontsReady(true))
    const t = setTimeout(() => alive && setFontsReady(true), 1100)
    return () => {
      alive = false
      clearTimeout(t)
      getLenis()?.start()
    }
  }, [])

  const start = useRef(performance.now())
  useEffect(() => {
    let raf = 0
    const readyAt = performance.now()
    const tick = (now: number) => {
      const elapsed = (now - start.current) / 1000
      // Ease up to 90 on time; the last stretch waits for the fonts, then takes a quarter second.
      const timed = 90 * (1 - Math.pow(1 - Math.min(1, elapsed / 0.95), 3))
      const tail = fontsReady ? Math.min(1, (now - readyAt) / 250) : 0
      setP((prev) => Math.max(prev, fontsReady ? Math.max(timed, 90) + 10 * tail : timed))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [fontsReady])

  useEffect(() => {
    if (p >= 100) {
      // Give the scroll back as the curtain starts to lift, not after.
      getLenis()?.start()
      const t = setTimeout(onDone, 220)
      return () => clearTimeout(t)
    }
  }, [p, onDone])

  const n = Math.floor(p)
  const lines = ui.bootLines.slice(0, Math.min(ui.bootLines.length, Math.floor(p / 22) + 1))

  return (
    <motion.div
      className="boot"
      aria-hidden="true"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <ul className="boot-log">
        {lines.map((l, i) => (
          <li key={l}>
            <span className="boot-ok">{i < lines.length - 1 || p >= 100 ? '[ok]' : '[..]'}</span> {l}
          </li>
        ))}
      </ul>
      <p className="boot-name">Alonso Antúnez</p>
      <p className="boot-count" style={{ fontVariationSettings: `'wdth' ${75 + (n / 100) * 25}` }}>
        {String(n).padStart(3, '0')}
      </p>
      <span className="boot-bar" style={{ transform: `scaleX(${p / 100})` }} />
    </motion.div>
  )
}
