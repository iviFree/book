import { MotionConfig, motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useLang } from './i18n'
import { ui } from './content'
import Header from './components/Header'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Now from './components/Now'
import Work from './components/Work'
import MoreWork from './components/MoreWork'
import Approach from './components/Approach'
import Experience from './components/Experience'
import Contact from './components/Contact'

export default function App() {
  const { t } = useLang()
  const { scrollYProgress } = useScroll()
  const reduce = useReducedMotion()
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  const progress = reduce ? scrollYProgress : smooth

  return (
    // reducedMotion="user": Motion drops transform/layout animation when the OS asks for reduced motion.
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        {t(ui.skip)}
      </a>
      <motion.div className="progress" style={{ scaleX: progress }} aria-hidden="true" />
      <Header />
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
    </MotionConfig>
  )
}
