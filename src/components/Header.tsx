import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLang } from '../i18n'
import { ui } from '../content'
import { useMotionPref } from '../motionPref'
import { Link } from '../router'

const links = [
  { href: '/#work', key: 'work' },
  { href: '/#approach', key: 'approach' },
  { href: '/#experience', key: 'experience' },
  { href: '/#contact', key: 'contact' },
] as const

export default function Header() {
  const { lang, setLang, t } = useLang()
  const { motionOn, setMotionOn } = useMotionPref()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const toggleLang = () => setLang(lang === 'en' ? 'es' : 'en')
  const menuLabel = lang === 'es' ? 'Menú' : 'Menu'

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header-inner">
        <Link className="brand glitch-hover" href="/" aria-label={t(ui.home)}>
          <span aria-hidden="true">Alonso Antúnez</span>
        </Link>

        <nav aria-label={t(ui.navLabel)} className="nav-desktop">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{t(ui.nav[l.key])}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="motion-toggle"
            aria-pressed={motionOn}
            onClick={() => setMotionOn(!motionOn)}
          >
            <span className="motion-led" aria-hidden="true" data-on={motionOn} />
            {t(ui.motionToggle)}
          </button>
          <button type="button" className="lang-toggle" onClick={toggleLang} lang={lang === 'en' ? 'es' : 'en'}>
            {/* Visible label stays in the accessible name (WCAG 2.5.3 Label in Name). */}
            {t(ui.langShort)}
            <span className="sr-only"> – {t(ui.langSwitch)}</span>
          </button>
          <button
            ref={buttonRef}
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-icon" aria-hidden="true" data-open={open} />
            <span className="sr-only">{menuLabel}</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label={menuLabel}
            className="nav-mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)}>
                    {t(ui.nav[l.key])}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
