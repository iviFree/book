import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

/** Light or dark. Follows the system until the visitor chooses. index.html sets it before the first paint. */
export type Theme = 'light' | 'dark'
const PAPER = { light: '#f4f5f7', dark: '#0f1217' }
const Ctx = createContext<{ theme: Theme; flip: () => void }>({ theme: 'light', flip: () => {} })
export const useTheme = () => useContext(Ctx)

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAPER[theme])
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, set] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))
  const busy = useRef(false)

  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)')
    const follow = () => {
      try {
        if (localStorage.getItem('theme')) return
      } catch {
        /* storage can be blocked */
      }
      const next = system.matches ? 'dark' : 'light'
      apply(next)
      set(next)
    }
    system.addEventListener('change', follow)
    return () => system.removeEventListener('change', follow)
  }, [])

  // Night falls, or day breaks, from the button outwards: both versions are on screen while one turns into the other.
  const flip = () => {
    if (busy.current) return
    const root = document.documentElement
    const next = theme === 'dark' ? 'light' : 'dark'
    const change = () => {
      apply(next)
      set(next)
      try {
        localStorage.setItem('theme', next)
      } catch {
        /* storage can be blocked */
      }
    }
    if (root.dataset.still === 'true') return change()
    busy.current = true
    const done = () => {
      busy.current = false
      root.classList.remove('fade')
    }
    if (document.startViewTransition) {
      const b = document.getElementById('theme')!.getBoundingClientRect()
      root.style.setProperty('--sx', `${b.left + b.width / 2}px`)
      root.style.setProperty('--sy', `${b.top + b.height / 2}px`)
      document.startViewTransition(() => flushSync(change)).finished.then(done, done)
    } else {
      // Older browsers fade the colours instead.
      root.classList.add('fade')
      change()
      window.setTimeout(done, 800)
    }
  }
  return <Ctx.Provider value={{ theme, flip }}>{children}</Ctx.Provider>
}
