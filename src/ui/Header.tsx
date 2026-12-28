import { useEffect, useRef, useState } from 'react'
import { ui } from '../content'
import { useLang } from '../i18n'
import { Link } from '../router'
import { useStill } from '../still'

const links = [
  { href: '/#work', key: 'work' },
  { href: '/#approach', key: 'approach' },
  { href: '/#experience', key: 'experience' },
  { href: '/#contact', key: 'contact' },
] as const

export default function Header() {
  const { lang, setLang, t } = useLang()
  const { still, setStill } = useStill()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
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
      <nav aria-label={t(ui.navLabel)} id="menu" data-open={open}>
        {links.map((l) => (
          <Link key={l.key} href={l.href} onClick={() => setOpen(false)}>
            {t(ui.nav[l.key])}
          </Link>
        ))}
      </nav>
      <button type="button" className="motion" onClick={() => setStill(!still)} aria-label={t(still ? ui.motionOn : ui.motionOff)} title={t(still ? ui.motionOn : ui.motionOff)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={still ? 'M8 5.5v13l10.5-6.5z' : 'M8.5 6v12M15.5 6v12'} />
        </svg>
      </button>
      <button type="button" className="lang" lang={lang === 'en' ? 'es' : 'en'} onClick={() => setLang(lang === 'en' ? 'es' : 'en')}>
        {t(ui.langShort)}
        <span className="sr-only"> – {t(ui.langSwitch)}</span>
      </button>
      <button ref={button} type="button" className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {t(open ? ui.close : ui.menu)}
      </button>
    </header>
  )
}
