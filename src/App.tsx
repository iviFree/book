import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, useScroll, useSpring } from 'motion/react'
import { useLang } from './i18n'
import { cases, ui } from './content'
import { MotionPrefProvider, useFullMotion } from './motionPref'
import { RouterProvider, useRouter, type Route } from './router'
import { SmoothScroll, glideTo, jumpTo } from './smooth'
import SignalLayer from './gl/SignalLayer'
import Header from './components/Header'
import Boot from './components/Boot'
import Cursor from './components/Cursor'
import { caseClient } from './components/Work'
import Home from './pages/Home'
import CasePage from './pages/CasePage'
import NotFound from './pages/NotFound'

const HEADER_OFFSET = 88

/** Scroll to an in-page target and move keyboard focus there, like a native anchor would. */
function goToHash(hash: string, instant: boolean) {
  if (hash === '#top') {
    instant ? jumpTo(0) : glideTo(0)
    document.getElementById('main')?.focus({ preventScroll: true })
    return
  }
  const el = document.getElementById(decodeURIComponent(hash.slice(1)))
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - (el.id === 'main' ? 0 : HEADER_OFFSET)
  instant ? jumpTo(top) : glideTo(top)
  if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

/** The page wipe: five bars close over the screen, the page swaps, the bars open again. */
function PageWipe() {
  const { phase, covered, revealed } = useRouter()
  const bars = 5
  return (
    <div className="wipe" aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <motion.span
          key={i}
          className="wipe-bar"
          initial={false}
          animate={{ scaleY: phase === 'out' ? 1 : 0 }}
          style={{ originY: phase === 'out' ? 1 : 0 }}
          transition={{ duration: 0.55, delay: i * 0.05, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => {
            if (i !== bars - 1) return
            if (phase === 'out') covered()
            else if (phase === 'in') revealed()
          }}
        />
      ))}
    </div>
  )
}

function routeKey(r: Route) {
  return r.name === 'case' ? `case:${r.id}` : r.name
}

function Page({ full }: { full: boolean }) {
  const { t, lang } = useLang()
  const { route, pendingHash } = useRouter()
  const reduce = useReducedMotionConfig()
  const { scrollYProgress } = useScroll()
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  const progress = reduce ? scrollYProgress : smooth
  const [booting, setBooting] = useState(() => full && route.name === 'home' && !sessionStorage.getItem('booted'))
  const finishBoot = useCallback(() => {
    sessionStorage.setItem('booted', '1')
    setBooting(false)
  }, [])
  const [finePointer] = useState(() => window.matchMedia('(pointer: fine)').matches)
  const firstRender = useRef(true)

  const valid = route.name !== 'case' || cases.some((c) => c.id === route.id)
  const view: Route = valid ? route : { name: 'notfound' }
  const key = routeKey(view)

  // Title and description per page (the built HTML already carries them for link previews).
  useEffect(() => {
    const base = lang === 'es' ? 'Alonso Antúnez · Ingeniero de accesibilidad y UX' : 'Alonso Antúnez · Accessibility UX Engineer'
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    let description = t(ui.metaDescription)
    if (view.name === 'case') {
      const c = cases.find((x) => x.id === view.id)!
      document.title = `${caseClient(c, lang)} · ${t(ui.caseLabel)} · Alonso Antúnez`
      description = t(c.summary)
    } else if (view.name === 'notfound') {
      document.title = `404 · ${t(ui.notFoundTitle)} · Alonso Antúnez`
    } else document.title = base
    if (meta) meta.content = description
  }, [key, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  // After every page swap: put the scroll where it belongs and move focus to the new page.
  useLayoutEffect(() => {
    const h = pendingHash.current
    pendingHash.current = null
    if (firstRender.current) {
      firstRender.current = false
      if (h?.startsWith('#')) requestAnimationFrame(() => goToHash(h, true))
      return
    }
    if (h?.startsWith('@')) {
      jumpTo(Number(h.slice(1)))
      document.getElementById('main')?.focus({ preventScroll: true })
    } else if (h?.startsWith('#')) {
      requestAnimationFrame(() => goToHash(h, true))
    } else {
      jumpTo(0)
      ;(document.getElementById('page-title') ?? document.getElementById('main'))?.focus({ preventScroll: true })
    }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  // Same-page anchors (menu, skip link, "back to top") glide instead of jumping.
  useEffect(() => {
    const onHash = () =>
      requestAnimationFrame(() => {
        const h = pendingHash.current
        pendingHash.current = null
        if (h) goToHash(h, false)
      })
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]')
      if (!a) return
      const hash = a.getAttribute('href')!
      if (hash.length < 2) return
      e.preventDefault()
      history.pushState(null, '', hash)
      pendingHash.current = hash
      window.dispatchEvent(new Event('app:hash'))
    }
    window.addEventListener('app:hash', onHash)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('app:hash', onHash)
      document.removeEventListener('click', onClick)
    }
  }, [pendingHash])

  return (
    <>
      <a className="skip-link" href="#main">
        {t(ui.skip)}
      </a>
      <SmoothScroll />
      <SignalLayer />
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
      <div key={key} className="page">
        {view.name === 'home' && <Home />}
        {view.name === 'case' && <CasePage id={view.id} />}
        {view.name === 'notfound' && <NotFound />}
      </div>
      <PageWipe />
      {full && finePointer && <Cursor />}
      <AnimatePresence>{booting && <Boot key="boot" onDone={finishBoot} />}</AnimatePresence>
    </>
  )
}

function Shell() {
  const full = useFullMotion()
  return (
    <RouterProvider instant={!full}>
      <Page full={full} />
    </RouterProvider>
  )
}

export default function App() {
  return (
    <MotionPrefProvider>
      <Shell />
    </MotionPrefProvider>
  )
}
