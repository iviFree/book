/**
 * X-ray: draws the accessible structure of the page over the page itself. Nothing here is written by hand:
 * every region, heading, name, alternative text and contrast ratio is read from the live document.
 * One colour, hairlines, and a different mark for each kind, so nothing depends on telling colours apart.
 */
export type Kind = 'regions' | 'headings' | 'keys' | 'images'
export type Reading = { says: string; facts: [string, string][] }
export type Counts = Record<Kind, number>
export type Words = Record<
  | 'banner' | 'navigation' | 'main' | 'contentinfo' | 'region' | 'article'
  | 'heading' | 'link' | 'button' | 'pressed' | 'expanded' | 'collapsed' | 'image' | 'decorative' | 'skipped' | 'contrast' | 'target' | 'below',
  string
>

/** The ray and the plate behind its labels, on light and on dark surfaces. */
const RAY = ['#34539b', '#afc4f1'] as const
const PLATE = ['#f4f5f7', '#11151c'] as const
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
/** The solid colour an element sits on. */
function surface(el: Element) {
  for (let at: Element | null = el; at; at = at.parentElement) {
    const c = rgb(getComputedStyle(at).backgroundColor)
    if (c.length === 3 || c[3] === 1) return light(c)
  }
  return 1
}
function contrast(el: Element) {
  const [a, b] = [light(rgb(getComputedStyle(el).color)), surface(el)].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

type Found = { el: Element; kind: Kind | 'text'; label: string; n?: number }
/** `night`: 1 on a dark surface. `round`: the corners of its box. */
type Item = Found & { night: 0 | 1; round: number }
type Seen = Item & { b: DOMRect }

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
    const next: Found[] = []
    for (const el of document.querySelectorAll(REGIONS)) {
      if (!own(el) || !visible(el)) continue
      const tag = el.tagName.toLowerCase()
      const role = { header: t.banner, nav: t.navigation, main: t.main, footer: t.contentinfo, article: t.article }[tag] ?? t.region
      const named = el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby')
      next.push({ el, kind: 'regions', label: named ? `${role}: ${nameOf(el)}` : role })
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
    items = next.map((i) => {
      const round = parseFloat(getComputedStyle(i.el).borderTopLeftRadius) || 4
      // Marks go around a button, so what counts is the page behind it.
      return { ...i, night: surface(i.kind === 'keys' ? i.el.parentElement! : i.el) < 0.18 ? 1 : 0, round }
    })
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
  const font = (weight: number) => (cx.font = `${weight} 12px "Mona Sans Variable", system-ui, sans-serif`)
  const cut = (text: string, max: number) => {
    if (cx.measureText(text).width <= max) return text
    while (text && cx.measureText(`${text}…`).width > max) text = text.slice(0, -1)
    return `${text.trimEnd()}…`
  }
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
    return [...lines, line]
  }
  /** A small plate with text. It hangs from `y`, or stands on it, and steps aside when the place is taken. */
  const plate = (x: number, y: number, lines: string[], night: 0 | 1, W: number, stand = false) => {
    const w = Math.max(...lines.map((l) => cx.measureText(l).width)) + 16
    const h = lines.length * 16 + 8
    if (stand) y -= h
    x = Math.max(8, Math.min(W - w - 8, x))
    for (let k = 0; k < 4; k++) {
      const at = y + (stand ? -k : k) * (h + 4)
      if (taken.some((o) => x < o[0] + o[2] && o[0] < x + w && at < o[1] + o[3] && o[1] < at + h)) continue
      y = at
      break
    }
    taken.push([x, y, w, h])
    cx.globalAlpha = 0.94
    cx.fillStyle = PLATE[night]
    cx.beginPath()
    cx.roundRect(x, y, w, h, 6)
    cx.fill()
    cx.globalAlpha = 1
    cx.fillStyle = RAY[night]
    lines.forEach((l, n) => cx.fillText(l, x + 8, y + 16 + n * 16))
  }
  /** Over a picture a hairline needs a soft edge of the opposite tone. */
  const line = (night: 0 | 1, path: () => void, edge = false) => {
    cx.beginPath()
    path()
    if (edge) {
      cx.globalAlpha = 0.5
      cx.lineWidth = 3
      cx.strokeStyle = PLATE[night]
      cx.stroke()
      cx.globalAlpha = 1
    }
    cx.lineWidth = 1
    cx.strokeStyle = RAY[night]
    cx.stroke()
  }

  const regions = (seen: Seen[], from: number, to: number, W: number, head: boolean) => {
    const all = seen.filter((i) => i.kind === 'regions')
    for (const i of all) {
      // Only the innermost region is marked. The ones around it come first in its label, like a path.
      const inner = all.filter((o) => o !== i && i.el.contains(o.el))
      const top = Math.max(i.b.top, from)
      const trail = [...all.filter((o) => o !== i && o.el.contains(i.el)), i].map((o) => o.label).join('  /  ')
      if (head) {
        if (!inner.length) plate(W, below() + 16, [cut(trail, W - 32)], i.night, W)
        continue
      }
      if (inner.some((o) => o.b.top <= top + 40 && o.b.bottom > top + 40)) continue
      const bottom = Math.min(i.b.bottom, to, ...inner.map((o) => o.b.top).filter((y) => y > top))
      const [l, t, r, b] = [Math.max(0, i.b.left) + 7.5, Math.round(top) + 7.5, Math.min(W, i.b.right) - 7.5, Math.round(bottom) - 7.5]
      if (b - t < 56) continue
      const s = 14
      line(i.night, () => {
        for (const [x, y, dx, dy] of [[l, t, s, s], [r, t, -s, s], [l, b, s, -s], [r, b, -s, -s]]) {
          cx.moveTo(x + dx, y)
          cx.lineTo(x, y)
          cx.lineTo(x, y + dy)
        }
      }, true)
      plate(l + 8, t + 8, [cut(trail, W - 48)], i.night, W)
    }
  }
  /** The level, and a rule as wide as the heading, like a type specimen. */
  const heading = ({ b, label, night }: Seen, W: number) => {
    font(650)
    cx.fillStyle = RAY[night]
    cx.fillText(label, b.left, b.top - 5)
    line(night, () => {
      cx.moveTo(b.left + 24, Math.round(b.top - 9) - 0.5)
      cx.lineTo(Math.min(W - 16, b.right), Math.round(b.top - 9) - 0.5)
    })
  }
  const picture = (i: Seen, from: number, to: number, W: number) => {
    const { b, night } = i
    const pane = i.el.matches('.pane')
    const text = i.label ? `${w().image}: ${i.label}` : w().skipped
    font(550)
    if (!pane) {
      const y = Math.min(b.bottom, to) - 10
      if (y > Math.max(b.top, from) + 30) plate(b.left + 10, y, wrap(text, Math.min(320, b.width - 36)), night, W, true)
      return
    }
    // On wide screens the project's glass hangs to the right of the words; otherwise, above them.
    const side = W >= 900 && !i.el.matches('.hero, .contact .pane')
    const words = i.el.querySelector('.words')!.getBoundingClientRect()
    const y = side ? Math.min(b.bottom, to) - 26 : words.top - 34
    if (y > Math.max(b.top, from) + 90) plate(side ? W * 0.56 : b.left + 18, y, wrap(text, Math.min(340, W - 60)), night, W, true)
  }
  const keyboard = (stops: Seen[], W: number) => {
    const bottom = bar()
    const dots = stops.map(({ b, n, night, el }) => {
      const top = b.top < bottom && !!el.closest('.top')
      const row = !!el.closest('.menu') && !top
      // Along the header the stops line up on its lower edge, like marks on a ruler.
      // In the open menu they make a column at the end of the rows.
      const [x, y] = top ? [b.left + b.width / 2, bottom] : row ? [W - 26, b.top + b.height / 2] : [b.left, b.top]
      return { x: Math.max(11, Math.min(W - 11, x)), y, n: n!, night, el, top }
    })
    for (const { b, night, round, el } of stops) {
      if (!el.closest('.top')) line(night, () => cx.roundRect(b.left - 3.5, b.top - 3.5, b.width + 7, b.height + 7, Math.min(round + 3, b.height / 2 + 3)))
    }
    // The route the Tab key follows.
    cx.setLineDash([0.1, 5])
    cx.lineCap = 'round'
    cx.lineWidth = 1.6
    dots.forEach((d, k) => {
      const o = dots[k - 1]
      if (!o || o.n !== d.n - 1) return
      cx.beginPath()
      cx.moveTo(o.x, o.y)
      if (Math.abs(o.y - d.y) < 24) cx.lineTo(d.x, d.y)
      else if (Math.abs(o.x - d.x) < 40 && !d.el.closest('.menu')) {
        // Straight down, it keeps to the margin and off the words.
        const x = Math.max(5, Math.min(o.x, d.x) - 14)
        cx.bezierCurveTo(x, o.y + 16, x, o.y + 16, x, o.y + 30)
        cx.lineTo(x, d.y - 30)
        cx.bezierCurveTo(x, d.y - 16, x, d.y - 16, d.x, d.y)
      } else cx.bezierCurveTo(o.x, (o.y + d.y) / 2, d.x, (o.y + d.y) / 2, d.x, d.y)
      cx.strokeStyle = RAY[d.night]
      cx.stroke()
    })
    cx.setLineDash([])
    cx.lineCap = 'butt'
    font(600)
    cx.textAlign = 'center'
    for (const d of dots) {
      const on = d.el === aim
      cx.beginPath()
      cx.arc(d.x, d.y, 9.5, 0, 7)
      cx.fillStyle = on ? RAY[d.night] : PLATE[d.night]
      cx.fill()
      cx.lineWidth = 1
      cx.strokeStyle = RAY[d.night]
      cx.stroke()
      cx.fillStyle = on ? PLATE[d.night] : RAY[d.night]
      cx.fillText(String(d.n), d.x, d.y + 4.2)
      taken.push([d.x - 10, d.y - 10, 20, 20])
    }
    cx.textAlign = 'left'
  }

  /** The box around what is being read glides from one thing to the next. */
  let box: Box | null = null
  let boxOf: Element | null = null
  let glide = 1
  const spot = (i: Seen, dt: number) => {
    const { b } = i
    // A heading takes its level along.
    const up = i.kind === 'headings' && shown().headings ? 20 : 5
    const want: Box = [b.left - 7, b.top - up, b.width + 14, b.height + up + 5]
    if (boxOf !== i.el) {
      boxOf = i.el
      glide = 0
    }
    glide = document.documentElement.dataset.still === 'true' || !box ? 1 : Math.min(1, glide + dt / 0.35)
    const e = 1 - (1 - glide) ** 3
    // Once it arrives it is fixed to the page, so it never trails behind while scrolling.
    box = glide === 1 ? want : (box!.map((v, n) => v + (want[n] - v) * e) as Box)
    cx.beginPath()
    cx.roundRect(...box, Math.min(i.round + 5, box[3] / 2))
    cx.fillStyle = RAY[i.night]
    cx.globalAlpha = 0.1
    cx.fill()
    cx.globalAlpha = 1
    cx.strokeStyle = RAY[i.night]
    cx.lineWidth = 2
    cx.stroke()
  }

  const draw = (list: Item[], from: number, to: number, W: number, head: boolean, dt = 0) => {
    const on = shown()
    cx.save()
    cx.beginPath()
    cx.rect(0, head ? 0 : from, W, to - (head ? 0 : from))
    cx.clip()
    const seen: Seen[] = list
      .map((i) => ({ ...i, b: i.el.getBoundingClientRect() }))
      .filter(({ b }) => b.bottom > from + 4 && b.top < to - 4 && b.right > 0 && b.left < W)
    const hit = seen.find((i) => i.el === aim && !i.el.matches('.pane'))
    // The pass that only reserves places has no time, and draws no box.
    if (hit && dt) spot(hit, dt)
    if (on.keys) keyboard(seen.filter((i) => i.kind === 'keys'), W)
    if (on.headings) for (const i of seen) if (i.kind === 'headings') heading(i, W)
    font(550)
    if (on.regions) regions(seen, from, to, W, head)
    if (on.images) for (const i of seen) if (i.kind === 'images') picture(i, from, to, W)
    cx.restore()
  }

  let before = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    if (now - stamp > 300) {
      stamp = now
      collect()
      // Keep the reading true when a menu opens, or when the page it came from is gone.
      const same = aim?.isConnected && items.find((i) => i.el === aim && i.kind !== 'text' && i.kind !== 'regions')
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
    if (!veil) draw(items.filter((i) => !i.el.closest('.top')), below(), to, W, false, dt)
    taken = []
    draw(head, 0, to, W, true, dt)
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
