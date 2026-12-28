/**
 * Native snapping sends a single wheel notch back to where it started, so with a mouse the page
 * settles by itself: once scrolling ends between two projects it finishes the move in the same direction.
 */
export function settle(root: HTMLElement, still: () => boolean) {
  if (window.matchMedia('(pointer: coarse)').matches) return () => {}
  let last = window.scrollY
  let down = true
  let timer = 0
  const rest = () => {
    if (document.documentElement.dataset.glass === 'off') return
    const bar = document.querySelector('.top')!.clientHeight
    const tops = [...root.querySelectorAll('.pane')].map((p) => p.getBoundingClientRect().top - bar)
    tops.push(root.getBoundingClientRect().bottom - bar)
    const i = tops.filter((t) => t <= 1).length - 1
    if (i < 0 || i === tops.length - 1 || Math.abs(tops[i]) < 2) return
    const part = -tops[i] / (tops[i + 1] - tops[i])
    const go = down ? (part > 0.05 ? i + 1 : i) : part < 0.95 ? i : i + 1
    window.scrollBy({ top: tops[go], behavior: still() ? 'instant' : 'smooth' })
  }
  const native = 'onscrollend' in window
  const onScroll = () => {
    if (window.scrollY !== last) down = window.scrollY > last
    last = window.scrollY
    if (native) return
    clearTimeout(timer)
    timer = window.setTimeout(rest, 140)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  if (native) window.addEventListener('scrollend', rest)
  return () => {
    clearTimeout(timer)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('scrollend', rest)
  }
}
