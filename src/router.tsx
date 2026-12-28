import { cover } from './ui/veil'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react'

/** Tiny history router: three kinds of page (home, a case, not found) don't need a library. */
export type Route = { name: 'home' } | { name: 'case'; id: string } | { name: 'notfound' }

export function parse(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return { name: 'home' }
  const m = path.match(/^\/work\/([a-z0-9-]+)$/)
  return m ? { name: 'case', id: m[1] } : { name: 'notfound' }
}

/** A reload stays where the reader was. Only a fresh visit goes to the #id in the address. */
function arrival() {
  const { hash, pathname } = window.location
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const [path, y] = JSON.parse(sessionStorage.getItem('place') ?? '[]') as [string?, number?]
    if (nav?.type === 'reload' && path === pathname) return `@${Math.max(0, y ?? 0)}`
  } catch {
    /* storage can be blocked */
  }
  return hash || null
}
window.addEventListener('pagehide', () => {
  try {
    sessionStorage.setItem('place', JSON.stringify([window.location.pathname, window.scrollY]))
  } catch {
    /* storage can be blocked */
  }
})

type RouterValue = {
  route: Route
  /** Navigate to an internal URL, e.g. "/work/palacio" or "/#contact". */
  navigate: (to: string) => void
  /** Where to land once the new page is on screen: "#id", or "@pixels" to restore a scroll position. */
  pending: { current: string | null }
}
const RouterContext = createContext<RouterValue | null>(null)

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parse(window.location.pathname))
  const pending = useRef<string | null>(null)
  const arrived = useRef(false)
  if (!arrived.current) {
    arrived.current = true
    pending.current = arrival()
  }
  const current = useRef(route)
  const homeScroll = useRef(0)

  const busy = useRef(false)

  const go = useCallback((to: string, push: boolean) => {
    const url = new URL(to, window.location.origin)
    const target = parse(url.pathname)
    const from = current.current
    if (from.name === 'home') homeScroll.current = window.scrollY
    if (push) history.pushState(null, '', url.pathname + url.search + url.hash)
    // Same page: just move there.
    if (from.name === 'home' && target.name === 'home') {
      pending.current = url.hash || '#main'
      window.dispatchEvent(new Event('app:hash'))
      return
    }
    pending.current = url.hash || (target.name === 'home' && !push ? `@${homeScroll.current}` : null)
    current.current = target
    setRoute(target)
  }, [])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const onPop = () => go(window.location.pathname + window.location.search + window.location.hash, false)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [go])

  const navigate = useCallback(
    (to: string) => {
      const from = current.current
      const target = parse(new URL(to, window.location.origin).pathname)
      if (from.name === 'home' && target.name === 'home') return go(to, true)
      if (busy.current) return
      busy.current = true
      // The glass closes on the project we are going to, or on the one we are leaving.
      void cover(target.name === 'case' ? target.id : from.name === 'case' ? from.id : null, () => go(to, true)).finally(() => {
        busy.current = false
      })
    },
    [go],
  )
  return <RouterContext.Provider value={{ route, navigate, pending }}>{children}</RouterContext.Provider>
}

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter outside RouterProvider')
  return ctx
}

/** An ordinary link that routes inside the app (modifier clicks still open a new tab). */
export function Link({ href, onClick, ...rest }: ComponentProps<'a'> & { href: string }) {
  const { navigate } = useRouter()
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={handle} {...rest} />
}
