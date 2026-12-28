import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/** Motion on or off. Starts from the system setting; the visitor's own choice wins and is remembered. */
const Ctx = createContext({ still: false, setStill: (_: boolean) => {} })
export const useStill = () => useContext(Ctx)

export function StillProvider({ children }: { children: ReactNode }) {
  const [still, set] = useState(() => {
    try {
      const saved = localStorage.getItem('still')
      if (saved) return saved === '1'
    } catch {
      /* storage can be blocked */
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  useEffect(() => {
    document.documentElement.dataset.still = String(still)
  }, [still])
  const setStill = (v: boolean) => {
    set(v)
    try {
      localStorage.setItem('still', v ? '1' : '0')
    } catch {
      /* storage can be blocked */
    }
  }
  return <Ctx.Provider value={{ still, setStill }}>{children}</Ctx.Provider>
}
