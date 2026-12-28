import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { cover } from './ui/veil'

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

  // The glass closes on one version and opens on the other.
  const flip = () => {
    if (busy.current) return
    busy.current = true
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
    void cover(null, change, 0.7).finally(() => {
      busy.current = false
    })
  }
  return <Ctx.Provider value={{ theme, flip }}>{children}</Ctx.Provider>
}
