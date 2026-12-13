import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useFullMotion } from './motionPref'

/**
 * Smooth, weighted scrolling (Lenis) while full motion is allowed. Native scrolling otherwise.
 * The instance is exposed so other parts can jump or glide without fighting it.
 */
let lenis: Lenis | null = null

// One animation loop for the whole site: Lenis moves first, then everything that draws
// (the WebGL layer) reads positions in the same frame, so nothing trails behind the page.
const tickers = new Set<(t: number) => void>()
let rafId = 0
const loop = (t: number) => {
  lenis?.raf(t)
  tickers.forEach((f) => f(t))
  rafId = lenis || tickers.size ? requestAnimationFrame(loop) : 0
}
const ensureLoop = () => {
  if (!rafId && (lenis || tickers.size)) rafId = requestAnimationFrame(loop)
}

export function addTicker(f: (t: number) => void) {
  tickers.add(f)
  ensureLoop()
  return () => {
    tickers.delete(f)
  }
}

export function getLenis() {
  return lenis
}

/** Jump instantly (no smoothing), e.g. to compensate a layout change. */
export function jumpTo(top: number) {
  if (lenis) lenis.scrollTo(top, { immediate: true, force: true })
  else window.scrollTo({ top, behavior: 'instant' })
}

/** Glide to an element or position, respecting the motion preference. */
export function glideTo(target: Element | number, offset = 0) {
  if (lenis) {
    lenis.scrollTo(target as HTMLElement | number, { offset, duration: 1.4 })
    return
  }
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + offset
  window.scrollTo({ top, behavior: 'instant' })
}

export function SmoothScroll() {
  const full = useFullMotion()
  useEffect(() => {
    if (!full) return
    lenis = new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9 })
    ensureLoop()
    return () => {
      lenis?.destroy()
      lenis = null
    }
  }, [full])
  return null
}
