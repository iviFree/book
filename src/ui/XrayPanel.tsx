import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { ui } from '../content'
import { useLang } from '../i18n'
import { xray, type Counts, type Kind, type Reading, type Words } from './xray'

const Ctx = createContext<{ on: boolean; setOn: (v: boolean) => void }>({ on: false, setOn: () => {} })
export const useXray = () => useContext(Ctx)
const kinds: Kind[] = ['regions', 'headings', 'keys', 'images']
/** Each filter wears the mark it draws on the page, so the filters are also the key to it. */
const marks: Record<Kind, string> = {
  regions: 'M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4',
  headings: 'M3 3h14M5 8v9M12 8v9M5 12.5h7',
  keys: 'M10 3a7 7 0 100 14 7 7 0 000-14zM8.6 8.2L10.4 7v6',
  images: 'M3 4h14v12H3zM3 13l4-4 4 4 2.5-2.5L17 14',
}

export function XrayProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false)
  return <Ctx.Provider value={{ on, setOn }}>{children}</Ctx.Provider>
}

/** The panel and the drawing over the page. Only exists while X-ray is on. */
export default function XrayPanel() {
  const { on } = useXray()
  return on ? <Panel /> : null
}

function Panel() {
  const { setOn } = useXray()
  const { t, lang } = useLang()
  const canvas = useRef<HTMLCanvasElement>(null)
  const panel = useRef<HTMLElement>(null)
  const [shown, setShown] = useState<Record<Kind, boolean>>({ regions: true, headings: true, keys: true, images: true })
  const [reading, setReading] = useState<Reading>({ says: '', facts: [] })
  const [counts, setCounts] = useState<Counts>({ regions: 0, headings: 0, keys: 0, images: 0 })
  const live = useRef(shown)
  live.current = shown

  const close = () => {
    setOn(false)
    document.getElementById('xray')?.focus()
  }

  useEffect(() => {
    const words = Object.fromEntries(Object.entries(ui.xray.words).map(([k, v]) => [k, v[lang]])) as Words
    return xray(canvas.current!, () => words, () => live.current, setReading, setCounts)
  }, [lang])

  // The page makes room for the panel, so it never covers the words.
  useEffect(() => {
    const root = document.documentElement
    const ro = new ResizeObserver(() => root.style.setProperty('--panel', `${panel.current!.offsetHeight}px`))
    ro.observe(panel.current!)
    root.dataset.xray = 'on'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      ro.disconnect()
      root.style.removeProperty('--panel')
      delete root.dataset.xray
      window.removeEventListener('keydown', onKey)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="xlayer" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <aside className="xpanel" ref={panel} aria-label={t(ui.xray.name)}>
        <div className="said">
          <p>{t(ui.xray.says)}</p>
          <p className="say">{reading.says}</p>
        </div>
        <ul className="xfacts">
          {reading.facts.map(([k, v]) => (
            <li key={k}>
              <span>{k} </span>
              {v}
            </li>
          ))}
        </ul>
        <div className="kinds" role="group" aria-label={t(ui.xray.show)}>
          {kinds.map((k) => (
            <button key={k} type="button" aria-pressed={shown[k]} onClick={() => setShown({ ...shown, [k]: !shown[k] })}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d={marks[k]} />
              </svg>
              <span className="kind">{t(ui.xray[k])} </span>
              <span>{counts[k]}</span>
            </button>
          ))}
        </div>
        <button type="button" className="shut" onClick={close} aria-label={t(ui.xray.close)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </aside>
    </>
  )
}
