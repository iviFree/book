/**
 * One project at a time, then free scrolling.
 *
 * On touch the browser snaps between projects by itself. Past the last project snapping is switched
 * off for real, because browsers disagree on how to treat a long area at the end of a snapping page.
 * With a mouse, and on the way back up, the page finishes the move in the direction it was going.
 */
export function settle(root: HTMLElement, still: () => boolean) {
  const html = document.documentElement
  const touch = window.matchMedia('(pointer: coarse)').matches
  const byEvent = !touch && 'onscrollend' in window
  const panes = [...root.querySelectorAll('.pane')]
  let last = window.scrollY
  let down = true
  let held = false
  let timer = 0

  const tops = () => {
    const bar = document.querySelector('.top')!.clientHeight
    return panes.map((p) => p.getBoundingClientRect().top - bar)
  }
  const snap = (on: boolean) => {
    const v = touch && on ? 'on' : 'off'
    if (html.dataset.snap !== v) html.dataset.snap = v
  }
  const rest = () => {
    if (held) return
    if (root.dataset.glass === 'off') return snap(false)
    const t = tops()
    const i = t.filter((y) => y <= 1).length - 1
    if (i < 0) return
    // From the last project on, the page stays wherever it is left.
    if (i === t.length - 1) return snap(false)
    if (Math.abs(t[i]) < 2) return snap(true)
    if (html.dataset.snap === 'on') return
    const part = -t[i] / (t[i + 1] - t[i])
    const go = down ? (part > 0.05 ? i + 1 : i) : part < 0.95 ? i : i + 1
    window.scrollBy({ top: t[go], behavior: still() ? 'instant' : 'smooth' })
  }
  const later = () => {
    clearTimeout(timer)
    timer = window.setTimeout(rest, 140)
  }
  const onScroll = () => {
    if (window.scrollY !== last) down = window.scrollY > last
    last = window.scrollY
    // Above the top the page is only bouncing back: that is not a move towards the first project.
    if (window.scrollY <= 0) down = false
    if (window.scrollY < 0 || root.dataset.glass === 'off' || tops()[panes.length - 1] < -4) snap(false)
    if (!byEvent) later()
  }
  let from = 0
  const onTouch = (e: TouchEvent) => {
    held = e.touches.length > 0
    if (held) from = e.touches[0].clientY
    if (!held) later()
  }

  // Resting on the last project, a pull towards the others brings snapping back; a push down stays free.
  // At the very top, a pull to refresh must not be snapped at all.
  const onPull = (e: TouchEvent) => {
    if (window.scrollY <= 0) return snap(root.dataset.glass !== 'off' && e.touches[0].clientY <= from)
    if (html.dataset.snap === 'off' && e.touches[0].clientY > from + 2 && Math.abs(tops()[panes.length - 1]) <= 4) snap(true)
  }
  // Moving focus to something below the projects must not be pulled back either.
  const onFocus = (e: FocusEvent) => {
    if (!root.contains(e.target as Node)) snap(false)
    later()
  }

  snap(root.dataset.glass !== 'off' && tops()[panes.length - 1] > 4)
  window.addEventListener('touchmove', onPull, { passive: true })
  window.addEventListener('focusin', onFocus)
  window.addEventListener('scroll', onScroll, { passive: true })
  if (byEvent) window.addEventListener('scrollend', rest)
  for (const n of ['touchstart', 'touchend', 'touchcancel'] as const) window.addEventListener(n, onTouch, { passive: true })
  return () => {
    clearTimeout(timer)
    delete html.dataset.snap
    window.removeEventListener('focusin', onFocus)
    window.removeEventListener('touchmove', onPull)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('scrollend', rest)
    for (const n of ['touchstart', 'touchend', 'touchcancel'] as const) window.removeEventListener(n, onTouch)
  }
}
