/**
 * X-ray: draws the accessible structure of the page over the page itself. Nothing here is written by hand:
 * every region, heading, name, alternative text and contrast ratio is read from the live document.
 */
export type Kind = 'regions' | 'headings' | 'keys' | 'images'
export type Reading = { says: string; facts: [string, string][] }
export type Counts = Record<Kind, number>
export type Words = Record<
  | 'banner' | 'navigation' | 'main' | 'contentinfo' | 'region' | 'article'
  | 'heading' | 'link' | 'button' | 'pressed' | 'expanded' | 'collapsed' | 'image' | 'decorative' | 'contrast' | 'target' | 'below',
  string
>

export const COLORS: Record<Kind, string> = { regions: '#2a49c4', headings: '#96215f', keys: '#11151c', images: '#0a6450' }
const REGIONS = 'header.top, nav, main, footer, article, section[aria-labelledby]'
const KEYS = 'a[href], button, summary'
const TEXT = 'p, li, dt, dd, b'

const clean = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()
const own = (el: Element) => !el.closest('.xpanel')

/** The accessible name, by the rules this site needs: label, labelled by, alternative text, content. */
function nameOf(el: Element): string {
  const label = el.getAttribute('aria-label')
  if (label) return clean(label)
  const by = el.getAttribute('aria-labelledby')
  if (by) return clean(by.split(' ').map((id) => document.getElementById(id)?.textContent).join(' '))
  if (el instanceof HTMLImageElement) return clean(el.alt)
  return clean(el.textContent)
}

const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number)
const light = ([r, g, b]: number[]) => {
  const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
function contrast(el: Element) {
  let at: Element | null = el
  let bg: number[] | undefined
  while (at && !bg) {
    const c = rgb(getComputedStyle(at).backgroundColor)
    if (c.length === 3 || c[3] === 1) bg = c
    at = at.parentElement
  }
  const [a, b] = [light(rgb(getComputedStyle(el).color)), light(bg ?? [255, 255, 255])].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

type Item = { el: Element; kind: Kind | 'text'; label: string; n?: number; depth?: number }

export function xray(canvas: HTMLCanvasElement, w: () => Words, shown: () => Record<Kind, boolean>, onRead: (r: Reading) => void, onCount: (c: Counts) => void) {
  const cx = canvas.getContext('2d')!
  let items: Item[] = []
  let aim: Element | null = null
  let raf = 0
  let stamp = 0
  let told = ''
  let counted = ''
  let mouse = false

  const visible = (el: Element) => (el.checkVisibility ? el.checkVisibility() : true) && el.getClientRects().length > 0

  const collect = () => {
    const t = w()
    const next: Item[] = []
    for (const el of document.querySelectorAll(REGIONS)) {
      if (!own(el) || !visible(el)) continue
      const tag = el.tagName.toLowerCase()
      const role = { header: t.banner, nav: t.navigation, main: t.main, footer: t.contentinfo, article: t.article }[tag] ?? t.region
      const named = el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby')
      let depth = 0
      for (let p = el.parentElement?.closest(REGIONS); p; p = p.parentElement?.closest(REGIONS)) depth++
      next.push({ el, kind: 'regions', label: named ? `${role}: ${nameOf(el)}` : role, depth })
    }
    for (const el of document.querySelectorAll('h1, h2, h3')) if (own(el) && visible(el)) next.push({ el, kind: 'headings', label: el.tagName })
    let n = 0
    for (const el of document.querySelectorAll(KEYS)) if (own(el) && visible(el)) next.push({ el, kind: 'keys', label: nameOf(el), n: ++n })
    // Behind the glass there is a canvas, which says nothing. The real image, with its text, sits next to it.
    for (const el of document.querySelectorAll('.pane')) {
      if (el.closest('[data-glass="on"]')) next.push({ el, kind: 'images', label: el.querySelector<HTMLImageElement>('.flat img')?.alt ?? '' })
    }
    for (const el of document.querySelectorAll('main img')) {
      if (visible(el) && !el.closest('[data-glass="on"] .flat')) next.push({ el, kind: 'images', label: (el as HTMLImageElement).alt })
    }
    const count: Counts = { regions: 0, headings: 0, keys: 0, images: 0 }
    for (const i of next) count[i.kind as Kind]++
    for (const el of document.querySelectorAll(TEXT)) if (own(el) && !el.closest(KEYS) && visible(el)) next.push({ el, kind: 'text', label: '' })
    items = next
    const s = JSON.stringify(count)
    if (s !== counted) {
      counted = s
      onCount(count)
    }
  }

  const describe = (i: Item): Reading => {
    const t = w()
    const { el } = i
    if (i.kind === 'images') return { says: i.label ? `${t.image}: ${i.label}` : t.decorative, facts: [] }
    const name = nameOf(el)
    const facts: [string, string][] = []
    const c = contrast(el)
    const css = getComputedStyle(el)
    const size = parseFloat(css.fontSize)
    const big = size >= 24 || (size >= 18.66 && Number(css.fontWeight) >= 700)
    const need = big ? 3 : 4.5
    facts.push([t.contrast, `${(Math.floor(c * 10) / 10).toFixed(1)}:1 ${c >= (big ? 4.5 : 7) ? 'AAA' : c >= need ? 'AA' : t.below}`])
    let says = name
    if (i.kind === 'headings') says = `${t.heading} ${el.tagName[1]}: ${name}`
    if (i.kind === 'keys') {
      const b = el.getBoundingClientRect()
      facts.push([t.target, `${Math.round(b.width)} × ${Math.round(b.height)} px`])
      says = `${el.tagName === 'A' ? t.link : t.button}: ${name}`
      if (el.getAttribute('aria-pressed') === 'true') says += `, ${t.pressed}`
      const open = el.tagName === 'SUMMARY' ? String((el.parentElement as HTMLDetailsElement).open) : el.getAttribute('aria-expanded')
      if (open) says += `, ${open === 'true' ? t.expanded : t.collapsed}`
    }
    return { says, facts }
  }

  const tell = (i: Item | undefined) => {
    if (!i) return
    aim = i.el
    const r = describe(i)
    const s = JSON.stringify(r)
    if (s === told) return
    told = s
    onRead(r)
  }
  const inside = (b: DOMRect, x: number, y: number) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom
  const bar = () => document.querySelector('.top')!.clientHeight
  /** Where the page shows: under the header, or under the open menu on phones. */
  const below = () => Math.max(bar(), document.querySelector('#menu')!.getBoundingClientRect().bottom)

  /** What is under the pointer: the smallest thing that holds the point. */
  const point = (x: number, y: number) => {
    const under = document.elementFromPoint(x, y)
    if (!under || !own(under)) return
    const top = !!under.closest('.top')
    let best: Item | undefined
    let area = Infinity
    for (const i of items) {
      if (i.kind === 'regions' || !!i.el.closest('.top') !== top) continue
      const b = i.el.getBoundingClientRect()
      if (!inside(b, x, y)) continue
      const a = b.width * b.height
      // A link wrapped tightly by its own list item wins the tie.
      if (a < area || (a <= area * 1.05 && i.kind !== 'text')) {
        best = i
        area = a
      }
    }
    tell(best)
  }
  /** While scrolling by touch, read whatever heading is nearest the middle. */
  const middle = () => {
    let best: Item | undefined
    let far = Infinity
    for (const i of items) {
      if (i.kind !== 'headings') continue
      const b = i.el.getBoundingClientRect()
      if (b.bottom < bar() || b.top > window.innerHeight) continue
      const d = Math.abs(b.top - window.innerHeight * 0.5)
      if (d < far) {
        best = i
        far = d
      }
    }
    tell(best)
  }

  type Box = [number, number, number, number]
  let taken: Box[] = []
  const wrap = (text: string, max: number) => {
    const lines: string[] = []
    let line = ''
    for (const word of text.split(' ')) {
      const go = line ? `${line} ${word}` : word
      if (line && cx.measureText(go).width > max) {
        lines.push(line)
        line = word
      } else line = go
    }
    lines.push(line)
    return lines
  }
  /** Labels step aside for each other: headings go sideways, the rest go down. */
  const chip = (x: number, y: number, text: string, color: string, W: number, max = 300, how: 'line' | 'side' | 'center' = 'line') => {
    cx.font = '600 13px "Mona Sans Variable", system-ui, sans-serif'
    const room = Math.min(max, W - 40)
    let lines = wrap(text, room)
    if (how === 'line' && lines.length > 1) lines = [`${lines[0]}…`]
    const bw = Math.max(...lines.map((l) => cx.measureText(l).width)) + 16
    const bh = lines.length * 17 + 8
    if (how === 'center') {
      x -= bw / 2
      y -= bh / 2
    }
    x = Math.max(6, Math.min(W - bw - 6, x))
    const steps = how === 'side' ? [[0, 0], [28, 0], [60, 0], [100, 0], [0, -bh - 4]] : [[0, 0], [0, bh + 4], [0, 2 * bh + 8], [0, 3 * bh + 12], [0, -bh - 4]]
    for (const [dx, dy] of steps) {
      const b: Box = [Math.min(x + dx, W - bw - 6), y + dy, bw, bh]
      if (taken.some((o) => b[0] < o[0] + o[2] && o[0] < b[0] + b[2] && b[1] < o[1] + o[3] && o[1] < b[1] + b[3])) continue
      ;[x, y] = b
      break
    }
    taken.push([x, y, bw, bh])
    cx.beginPath()
    cx.roundRect(x, y, bw, bh, 5)
    cx.fillStyle = color
    cx.fill()
    cx.strokeStyle = '#fff'
    cx.lineWidth = 1.5
    cx.stroke()
    cx.fillStyle = '#fff'
    lines.forEach((l, n) => cx.fillText(l, x + 8, y + 17 + n * 17))
  }
  const frameOf = (x: number, y: number, bw: number, bh: number, color: string, lw = 2, dash: number[] = []) => {
    cx.setLineDash([])
    cx.strokeStyle = '#ffffffd9'
    cx.lineWidth = lw + 2.5
    cx.strokeRect(x, y, bw, bh)
    cx.setLineDash(dash)
    cx.strokeStyle = color
    cx.lineWidth = lw
    cx.strokeRect(x, y, bw, bh)
    cx.setLineDash([])
  }

  const draw = (list: Item[], from: number, to: number, W: number, head: boolean) => {
    const on = shown()
    const to0 = below()
    cx.save()
    cx.beginPath()
    cx.rect(0, head ? 0 : from, W, to - (head ? 0 : from))
    cx.clip()
    const seen = list
      .map((i) => ({ ...i, b: i.el.getBoundingClientRect() }))
      .filter(({ b }) => b.bottom > from + 4 && b.top < to - 4 && b.right > 0 && b.left < W)
    const chips: (() => void)[] = []
    for (const i of seen) {
      const { b } = i
      if (i.kind === 'regions' && on.regions) {
        const d = 5 + (i.depth ?? 0) * 7
        const top = Math.max(b.top, from) + d
        const bottom = Math.min(b.bottom, to) - d
        frameOf(Math.max(0, b.left) + d, top, Math.min(W, b.width) - 2 * d, Math.max(0, bottom - top), COLORS.regions, 2, [9, 6])
        // The site header is too thin to hold its own label, so labels hang from it.
        if (head) chips.push(() => chip(i.el.matches('nav') ? b.left : W, to0 + 6, i.label, COLORS.regions, W, 300))
        else if (bottom - top > 30) chips.push(() => chip(Math.max(0, b.left) + d + 6, top + 6, i.label, COLORS.regions, W, 380))
      }
      if (i.kind === 'headings' && on.headings) {
        frameOf(b.left - 5, b.top - 3, Math.min(b.width + 10, W - b.left - 4), b.height + 6, COLORS.headings)
        chips.push(() => chip(b.left - 5, b.top - 32, i.label, COLORS.headings, W, 60, 'side'))
      }
      if (i.kind === 'images' && on.images) {
        const pane = i.el.matches('.pane')
        const text = i.label || w().decorative
        const words = pane ? i.el.querySelector('.words')!.getBoundingClientRect() : null
        // On wide screens the project's glass hangs to the right of the words.
        const right = pane && W >= 900 && !i.el.matches('.hero, .contact .pane')
        const x = right ? W * 0.71 : pane ? W / 2 : b.left + b.width / 2
        const y = right ? b.top + (window.innerHeight - bar()) / 2 : words ? (Math.max(b.top, 0) + words.top) / 2 : b.top + b.height / 2
        const max = pane ? 330 : Math.min(330, b.width - 24)
        if (y > from + 10 && y < to - 10) chips.push(() => chip(x, y, i.label ? `${w().image}: ${text}` : text, COLORS.images, W, max, 'center'))
      }
    }
    const stops = seen.filter((i) => i.kind === 'keys')
    if (on.keys) {
      for (const { b } of stops) frameOf(b.left, b.top, b.width, b.height, COLORS.keys, 1.5)
      const dots = stops.map(({ b, n }) => ({ x: Math.max(12, b.left - 5), y: b.top + (head ? b.height - 4 : -5), n: n! }))
      // The route the Tab key follows.
      for (const [color, lw] of [['#ffffffd9', 4], [COLORS.keys, 1.5]] as const) {
        cx.strokeStyle = color
        cx.lineWidth = lw
        cx.beginPath()
        dots.forEach((d, k) => (k && dots[k - 1].n === d.n - 1 ? cx.lineTo(d.x, d.y) : cx.moveTo(d.x, d.y)))
        cx.stroke()
      }
      for (const d of dots) {
        cx.beginPath()
        cx.arc(d.x, d.y, 11, 0, 7)
        cx.fillStyle = COLORS.keys
        cx.fill()
        cx.strokeStyle = '#fff'
        cx.lineWidth = 1.5
        cx.stroke()
        cx.fillStyle = '#fff'
        cx.font = '650 12px "Mona Sans Variable", system-ui, sans-serif'
        cx.textAlign = 'center'
        cx.fillText(String(d.n), d.x, d.y + 4.3)
        cx.textAlign = 'left'
        taken.push([d.x - 11, d.y - 11, 22, 22])
      }
    }
    chips.forEach((c) => c())
    const hit = seen.find((i) => i.el === aim && !i.el.matches('.pane'))
    if (hit) frameOf(hit.b.left - 4, hit.b.top - 4, hit.b.width + 8, hit.b.height + 8, '#11151c', 3)
    cx.restore()
  }

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (now - stamp > 300) {
      stamp = now
      collect()
      // Keep the reading true when a menu opens, or when the page it came from is gone.
      const same = aim?.isConnected && items.find((i) => i.el === aim && i.kind !== 'text')
      if (same) tell(same)
      else if (!aim?.isConnected) middle()
    }
    const W = canvas.clientWidth
    const H = canvas.clientHeight
    const d = Math.min(window.devicePixelRatio || 1, 2)
    if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) {
      canvas.width = Math.round(W * d)
      canvas.height = Math.round(H * d)
    }
    cx.setTransform(d, 0, 0, d, 0, 0)
    cx.clearRect(0, 0, W, H)
    taken = []
    const to = document.querySelector('.xpanel')?.getBoundingClientRect().top ?? H
    // While the glass is closed between pages there is nothing to annotate.
    const veil = document.querySelector<HTMLElement>('.veil')?.style.display === 'block'
    // The header goes first to keep its places, and again at the end to stay on top.
    const head = items.filter((i) => i.el.closest('.top'))
    draw(head, 0, to, W, true)
    if (!veil) draw(items.filter((i) => !i.el.closest('.top')), below(), to, W, false)
    taken = []
    draw(head, 0, to, W, true)
  }

  const onMove = (e: PointerEvent) => {
    mouse = e.pointerType === 'mouse'
    if (mouse) point(e.clientX, e.clientY)
  }
  const onTouch = (e: TouchEvent) => {
    mouse = false
    point(e.touches[0].clientX, e.touches[0].clientY)
  }
  const onScroll = () => {
    if (!mouse) middle()
  }
  const onFocus = (e: FocusEvent) => tell(items.find((i) => i.el === e.target))
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('touchstart', onTouch, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('focusin', onFocus)
  raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('touchstart', onTouch)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('focusin', onFocus)
  }
}
