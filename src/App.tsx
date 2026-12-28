import { useEffect, useLayoutEffect, useRef } from 'react'
import { ui } from './content'
import { useLang } from './i18n'
import { RouterProvider, useRouter } from './router'
import { tracks } from './tracks'
import CasePage from './pages/CasePage'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Header from './ui/Header'
import XrayPanel from './ui/XrayPanel'

/** Land on a target and move keyboard focus there. Jumps are instant, so nothing races past on the way. */
function land(where: string) {
  // Snapping would pull a jump back to the nearest project; settle.ts turns it on again after landing.
  if (document.documentElement.dataset.snap) document.documentElement.dataset.snap = 'off'
  if (where.startsWith('@')) {
    window.scrollTo({ top: Number(where.slice(1)), behavior: 'instant' })
    document.getElementById('main')?.focus({ preventScroll: true })
    return
  }
  const el = document.getElementById(decodeURIComponent(where.slice(1)))
  if (!el) return
  if (el.id === 'main') window.scrollTo({ top: 0, behavior: 'instant' })
  else el.scrollIntoView({ behavior: 'instant', block: 'start' })
  el.focus({ preventScroll: true })
}

function Page() {
  const { t, lang } = useLang()
  const { route, pending } = useRouter()
  const caseIndex = route.name === 'case' ? tracks.findIndex((c) => c.id === route.id) : -1
  const kind = route.name === 'home' ? 'home' : caseIndex >= 0 ? 'case' : 'notfound'
  const key = kind === 'case' ? `case:${caseIndex}` : kind
  const first = useRef(true)

  useEffect(() => {
    const c = tracks[caseIndex]
    document.title =
      kind === 'case'
        ? `${c.client} · ${t(ui.caseLabel)} · Alonso Antúnez`
        : kind === 'notfound'
          ? `404 · Alonso Antúnez`
          : `Alonso Antúnez · ${lang === 'es' ? 'Ingeniero de accesibilidad y UX' : 'Accessibility UX Engineer'}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', t(kind === 'case' ? c.summary : ui.metaDescription))
  }, [key, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const p = pending.current
    pending.current = null
    if (p) land(p)
    else if (!first.current) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      ;(document.getElementById('page-title') ?? document.getElementById('main'))?.focus({ preventScroll: true })
    }
    first.current = false
  }, [key, pending])

  useEffect(() => {
    const onHash = () => {
      const p = pending.current
      pending.current = null
      if (p) land(p)
    }
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const hash = (e.target as Element | null)?.closest?.('a[href^="#"]')?.getAttribute('href')
      if (!hash || hash.length < 2) return
      e.preventDefault()
      land(hash)
    }
    window.addEventListener('app:hash', onHash)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('app:hash', onHash)
      document.removeEventListener('click', onClick)
    }
  }, [pending])

  return (
    <>
      <a className="skip" href="#main">
        {t(ui.skip)}
      </a>
      <Header />
      <XrayPanel />
      <div key={key} className="page">
        {kind === 'home' && <Home />}
        {kind === 'case' && <CasePage index={caseIndex} />}
        {kind === 'notfound' && <NotFound />}
      </div>
    </>
  )
}

export default function App() {
  return (
    <RouterProvider>
      <Page />
    </RouterProvider>
  )
}
