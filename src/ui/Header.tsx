import { useEffect, useRef, useState } from 'react'
import { ui } from '../content'
import { useLang } from '../i18n'
import { Link } from '../router'
import { useStill } from '../still'
import { useTheme } from '../theme'
import { useXray } from './XrayPanel'

const links = [
  { href: '/#work', key: 'work' },
  { href: '/#approach', key: 'approach' },
  { href: '/#experience', key: 'experience' },
  { href: '/#contact', key: 'contact' },
] as const

export default function Header() {
  const { lang, setLang, t } = useLang()
  const { still, setStill } = useStill()
  const { theme, flip } = useTheme()
  const { on, setOn } = useXray()
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    // The menu comes before its button, so opening it takes the keyboard there.
    menu.current?.querySelector('a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="top">
      <Link className="brand" href="/" aria-label={t(ui.home)}>
        Alonso Antúnez
      </Link>
      <div className="menu" id="menu" data-open={open} ref={menu}>
        <nav aria-label={t(ui.navLabel)}>
          {links.map((l) => (
            <Link key={l.key} href={l.href} onClick={() => setOpen(false)}>
              {t(ui.nav[l.key])}
            </Link>
          ))}
        </nav>
        <button type="button" className="motion" onClick={() => setStill(!still)} title={t(still ? ui.motionOn : ui.motionOff)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={still ? 'M8 5.5v13l10.5-6.5z' : 'M8.5 6v12M15.5 6v12'} />
          </svg>
          <span>{t(still ? ui.motionOn : ui.motionOff)}</span>
        </button>
        <button type="button" className="lang" lang={lang === 'en' ? 'es' : 'en'} onClick={() => setLang(lang === 'en' ? 'es' : 'en')}>
          {t(ui.langShort)}
          <span> – {t(ui.langSwitch)}</span>
        </button>
      </div>
      <button type="button" id="xray" className="ray" aria-pressed={on} onClick={() => setOn(!on)} aria-label={t(ui.xray.name)} title={t(ui.xray.name)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 8.5V4h4.5M15.5 4H20v4.5M20 15.5V20h-4.5M8.5 20H4v-4.5M12 7.5v9M8.5 9.5h7M8.5 12.5h7M9.5 15.5h5" />
        </svg>
      </button>
      <button type="button" id="theme" onClick={flip} aria-label={t(theme === 'dark' ? ui.toLight : ui.toDark)} title={t(theme === 'dark' ? ui.toLight : ui.toDark)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={theme === 'dark' ? 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.8v1.9M12 19.3v1.9M2.8 12h1.9M19.3 12h1.9M5.5 5.5l1.3 1.3M17.2 17.2l1.3 1.3M5.5 18.5l1.3-1.3M17.2 6.8l1.3-1.3' : 'M19.5 14.2A8 8 0 019.8 4.5a8 8 0 109.7 9.7z'} />
        </svg>
      </button>
      <button ref={button} type="button" className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {t(open ? ui.close : ui.menu)}
      </button>
    </header>
  )
}
