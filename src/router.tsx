import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react'

/**
 * Tiny history router: three kinds of page (home, a case, not found) don't need a library.
 * Navigation goes through a transition phase so the page can wipe out, swap, and wipe in.
 */

export type Route = { name: 'home' } | { name: 'case'; id: string } | { name: 'notfound' }

export function parse(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return { name: 'home' }
  const m = path.match(/^\/work\/([a-z0-9-]+)$/)
  if (m) return { name: 'case', id: m[1] }
  return { name: 'notfound' }
}

type Phase = 'idle' | 'out' | 'in'

type RouterValue = {
  route: Route
  phase: Phase
  /** Navigate to an internal URL, e.g. "/work/palacio" or "/#contact". */
  navigate: (to: string) => void
  /** Called by the transition overlay when the screen is fully covered. */
  covered: () => void
  /** Called by the transition overlay when it has fully revealed the new page. */
  revealed: () => void
  /** Hash to scroll to once the new page is on screen. */
  pendingHash: { current: string | null }
}

const RouterContext = createContext<RouterValue | null>(null)

export function RouterProvider({ children, instant }: { children: ReactNode; instant: boolean }) {
  const [route, setRoute] = useState<Route>(() => parse(window.location.pathname))
  const [phase, setPhase] = useState<Phase>('idle')
  const next = useRef<{ url: string; push: boolean } | null>(null)
  const pendingHash = useRef<string | null>(window.location.hash || null)
  const homeScroll = useRef(0)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])

  const commit = useCallback(() => {
    const n = next.current
    if (!n) return
    const url = new URL(n.url, window.location.origin)
    const target = parse(url.pathname)
    setRoute((current) => {
      if (current.name === 'home') homeScroll.current = window.scrollY
      return target
    })
    if (n.push) history.pushState(null, '', url.pathname + url.search + url.hash)
    pendingHash.current = url.hash || (target.name === 'home' && !n.push ? `@${homeScroll.current}` : null)
    next.current = null
  }, [])

  const go = useCallback(
    (url: string, push: boolean) => {
      next.current = { url, push }
      if (instant) {
        commit()
        setPhase('idle')
      } else {
        setPhase('out')
      }
    },
    [commit, instant],
  )

  const navigate = useCallback(
    (to: string) => {
      const url = new URL(to, window.location.origin)
      const target = parse(url.pathname)
      const here = parse(window.location.pathname)
      // Same page with a hash: just scroll there.
      if (target.name === 'home' && here.name === 'home') {
        if (url.hash) history.pushState(null, '', url.hash)
        pendingHash.current = url.hash || '#top'
        window.dispatchEvent(new Event('app:hash'))
        return
      }
      go(to, true)
    },
    [go],
  )

  useEffect(() => {
    const onPop = () => go(window.location.pathname + window.location.search + window.location.hash, false)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [go])

  const covered = useCallback(() => {
    commit()
    setPhase('in')
  }, [commit])

  const revealed = useCallback(() => setPhase('idle'), [])

  return (
    <RouterContext.Provider value={{ route, phase, navigate, covered, revealed, pendingHash }}>
      {children}
    </RouterContext.Provider>
  )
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
