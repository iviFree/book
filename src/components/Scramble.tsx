import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotionConfig } from 'motion/react'

const CHARS = '!<>-_\\/[]{}=+*^?#01ABCDEF'
const rand = () => CHARS[Math.floor(Math.random() * CHARS.length)]

/**
 * "Decoding" text effect: random glyphs resolve into the real text when it scrolls into view.
 * Screen readers only get the final text; the animated copy is hidden from them.
 * With reduced motion the final text shows immediately.
 */
export default function Scramble({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotionConfig()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const [out, setOut] = useState(text)

  useEffect(() => {
    if (reduce || !inView) {
      setOut(text)
      return
    }
    const total = 18
    let frame = 0
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      frame++
      const p = frame / total
      setOut(
        text
          .split('')
          .map((ch, i) => (ch === ' ' || i / text.length < p ? ch : rand()))
          .join(''),
      )
      if (frame < total) timer = setTimeout(tick, 45)
      else setOut(text)
    }
    tick()
    return () => clearTimeout(timer)
  }, [inView, text, reduce])

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{out}</span>
      <span className="sr-only">{text}</span>
    </span>
  )
}
