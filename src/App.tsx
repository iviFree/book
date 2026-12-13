import { motion, useReducedMotionConfig, useScroll, useSpring } from 'motion/react'
import { useLang } from './i18n'
import { ui } from './content'
import { MotionPrefProvider } from './motionPref'
import Header from './components/Header'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Now from './components/Now'
import Work from './components/Work'
import MoreWork from './components/MoreWork'
import Interlude from './components/Interlude'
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
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Now />
        <Work />
        <MoreWork />
        <Interlude />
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
