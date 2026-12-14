import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotionConfig, useScroll, useTransform } from 'motion/react'
import { useLang } from '../i18n'
import { ui } from '../content'
import CodeField from './CodeField'
import GlitchHud from './GlitchHud'
import Scramble from './Scramble'
import { jumpTo } from '../smooth'

// Once the intro has been scrolled past it stays gone for the rest of the visit, across pages.
let introSeen = false

/**
 * Opening scene. A pinned parallax intro: a code field far away, a HUD of reticles and glyphs,
 * a falling code curtain closer to the viewer, and the statement nearest.
 * Scrolling down splits the statement with chromatic aberration and dissolves it into the site.
 * Once the intro has scrolled fully out of view it is removed for the rest of the visit
 * (the scroll position is compensated so nothing jumps). It comes back only on reload.
 * Keyboard and screen reader users can skip it with the "Skip intro" button or the skip link.
 */
export default function Intro() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotionConfig()
  // Arriving with a target (/#contact, or back to a case) skips the intro.
  const [gone, setGone] = useState(() => {
    if (window.location.hash.length > 1) introSeen = true
    return introSeen
  })
  const removedHeight = useRef(0)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = scrollYProgress
  const yFar = useTransform(p, [0, 1], reduce ? ['0%', '0%'] : ['0%', '-18%'])
  const yHud = useTransform(p, [0, 1], reduce ? ['0%', '0%'] : ['0%', '-10%'])
  const scaleHud = useTransform(p, [0, 1], reduce ? [1, 1] : [1, 1.12])
  const yCurtain = useTransform(p, [0, 1], reduce ? ['0%', '0%'] : ['0%', '-34%'])
  const yNear = useTransform(p, [0, 1], reduce ? ['0%', '0%'] : ['0%', '-12%'])
  const opacityNear = useTransform(p, [0.35, 0.85], reduce ? [1, 1] : [1, 0])
  const scaleNear = useTransform(p, [0, 1], reduce ? [1, 1] : [1, 1.08])
  const blur = useTransform(p, [0.4, 0.9], reduce ? ['blur(0px)', 'blur(0px)'] : ['blur(0px)', 'blur(6px)'])
  // Chromatic aberration grows as you scroll: pink and cyan drift apart, a touch of blue below.
  const split = useTransform(p, [0, 0.8], reduce ? [0, 0] : [0.6, 9])
  // Drawn as moving copies rather than an animated text-shadow, so the browser only moves layers.
  const splitL = useTransform(split, (d) => -d)
  const splitY = useTransform(split, (d) => d * 0.4)
  const cueOpacity = useTransform(p, [0, 0.15], [1, 0])

  // Remove the intro once it has fully left the viewport, and keep the content where it was.
  useEffect(() => {
    if (gone) return
    const check = () => {
      const el = ref.current
      if (!el) return
      if (el.getBoundingClientRect().bottom <= 0) {
        removedHeight.current = el.offsetHeight
        introSeen = true
        setGone(true)
      }
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [gone])

  // Jumping to a section from the menu or a skip link removes the intro right away.
  useEffect(() => {
    if (gone) return
    const onHash = () => {
      const el = ref.current
      if (!el) return
      removedHeight.current = el.offsetHeight
      introSeen = true
      setGone(true)
    }
    window.addEventListener('app:hash', onHash)
    return () => window.removeEventListener('app:hash', onHash)
  }, [gone])

  useLayoutEffect(() => {
    if (gone && removedHeight.current) {
      jumpTo(Math.max(0, window.scrollY - removedHeight.current))
      removedHeight.current = 0
    }
  }, [gone])

  const skip = () => {
    const main = document.getElementById('main')
    if (!main) return
    jumpTo(main.getBoundingClientRect().top + window.scrollY)
    main.focus({ preventScroll: true })
  }

  if (gone) return null

  return (
    <section ref={ref} className="interlude intro" aria-labelledby="intro-title">
      <div className="interlude-sticky">
        <motion.div className="interlude-far" style={{ y: yFar }}>
          <CodeField className="code-field" />
        </motion.div>

        <motion.div className="interlude-hud" style={{ y: yHud, scale: scaleHud }}>
          <GlitchHud />
        </motion.div>

        <motion.div className="interlude-curtain" style={{ y: yCurtain }}>
          <CodeField
            className="code-field"
            direction={1}
            size={15}
            columnWidth={420}
            intensity={0.42}
            hotRate={0.05}
            pulseRate={0.07}
          />
        </motion.div>

        <motion.div className="interlude-near container" style={{ y: yNear, opacity: opacityNear, scale: scaleNear, filter: blur }}>
          <p className="label">
            <Scramble text={t(ui.introLabel)} />
          </p>
          <p id="intro-title" className="interlude-title">
            <motion.span className="it-ghost it-pink" aria-hidden="true" style={{ x: splitL }}>
              {t(ui.introTitle)}
            </motion.span>
            <motion.span className="it-ghost it-cyan" aria-hidden="true" style={{ x: split }}>
              {t(ui.introTitle)}
            </motion.span>
            <motion.span className="it-ghost it-blue" aria-hidden="true" style={{ y: splitY }}>
              {t(ui.introTitle)}
            </motion.span>
            <span className="it-main">{t(ui.introTitle)}</span>
          </p>
          <p className="lead">{t(ui.introBody)}</p>
        </motion.div>

        <motion.div className="intro-cue" style={{ opacity: cueOpacity }}>
          <span className="intro-cue-text" aria-hidden="true">
            {t(ui.scrollCue)}
          </span>
          <span className="intro-cue-line" aria-hidden="true" />
        </motion.div>
        <button type="button" className="intro-skip" onClick={skip}>
          {t(ui.skipIntro)}
        </button>
      </div>
    </section>
  )
}
