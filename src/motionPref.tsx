import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'

/**
 * Site-wide "Motion" switch on top of the OS setting. When off, Motion's JS animations are disabled
 * (MotionConfig reducedMotion="always") and CSS animations stop via html[data-motion="off"].
 * This is also the pause mechanism for the looping glitch effects (WCAG 2.2.2).
 */
type Ctx = { motionOn: boolean; setMotionOn: (v: boolean) => void }
const MotionPrefContext = createContext<Ctx | null>(null)

export function MotionPrefProvider({ children }: { children: ReactNode }) {
  const [motionOn, setMotionOn] = useState(() => localStorage.getItem('motion') !== 'off')

  useEffect(() => {
    document.documentElement.dataset.motion = motionOn ? 'on' : 'off'
    localStorage.setItem('motion', motionOn ? 'on' : 'off')
  }, [motionOn])

  return (
    <MotionPrefContext.Provider value={{ motionOn, setMotionOn }}>
      <MotionConfig reducedMotion={motionOn ? 'user' : 'always'}>{children}</MotionConfig>
    </MotionPrefContext.Provider>
  )
}

export function useMotionPref() {
  const ctx = useContext(MotionPrefContext)
  if (!ctx) throw new Error('useMotionPref must be used inside MotionPrefProvider')
  return ctx
}

/** True only when the site switch is on AND the OS does not ask for reduced motion. */
export function useFullMotion() {
  const { motionOn } = useMotionPref()
  const [osReduce, setOsReduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setOsReduce(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return motionOn && !osReduce
}
