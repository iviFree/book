import { Fragment } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

/**
 * Kinetic display title: letters rise from a mask one after another while the typeface
 * opens from condensed to its normal width (Instrument Sans has a width axis).
 * Screen readers get the plain text; the animated letters are aria-hidden.
 */
export default function Kinetic({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotionConfig()
  const words = text.split(' ')
  let i = 0
  return (
    <span className={`kinetic ${className ?? ''}`}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        className="kinetic-inner"
        initial={reduce ? false : { fontVariationSettings: "'wdth' 75" }}
        animate={{ fontVariationSettings: "'wdth' 100" }}
        transition={{ duration: 1.6, delay: delay + 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
        {words.map((w, wi) => (
          <Fragment key={wi}>
          <span className="kinetic-word">
            {[...w].map((ch) => {
              const n = i++
              return (
                <span className="kinetic-mask" key={n}>
                  <motion.span
                    className="kinetic-char"
                    initial={reduce ? false : { y: '105%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.9, delay: delay + n * 0.025, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {ch}
                  </motion.span>
                </span>
              )
            })}
          </span>
          {/* The space lives outside the inline-block word, or it collapses. */}
          {wi < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </motion.span>
    </span>
  )
}
