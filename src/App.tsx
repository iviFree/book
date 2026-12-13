import { motion, useReducedMotionConfig, useScroll, useSpring } from 'motion/react'
import { useLang } from './i18n'
import { ui } from './content'
import { MotionPrefProvider } from './motionPref'
import Header from './components/Header'
import Intro from './components/Intro'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Now from './components/Now'
import Work from './components/Work'
import MoreWork from './components/MoreWork'
import Approach from './components/Approach'
import Experience from './components/Experience'
import Contact from './components/Contact'

function Page() {
  const { t } = useLang()
  const reduce = useReducedMotionConfig()
  const { scrollYProgress } = useScroll()
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  const progress = reduce ? scrollYProgress : smooth

  return (
    <>
      <a className="skip-link" href="#main">
        {t(ui.skip)}
      </a>
      <motion.div className="progress" style={{ scaleX: progress }} aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />
      <svg className="fx-defs" aria-hidden="true" focusable="false">
        <filter id="chroma" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx="-5" result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="b" dx="5" result="b2" />
          <feBlend in="r2" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b2" mode="screen" />
        </filter>
      </svg>
      <Header />
      <Intro />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Now />
        <Work />
        <MoreWork />
        <Approach />
        <Experience />
        <Contact />
      </main>
    </>
  )
}

export default function App() {
  return (
    <MotionPrefProvider>
      <Page />
    </MotionPrefProvider>
  )
}
