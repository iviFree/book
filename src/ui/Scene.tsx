import { useEffect, useRef, type ReactNode } from 'react'
import { useStill } from '../still'
import { useTheme } from '../theme'
import { Glass, type Intro, type Pane } from './glass'
import { settle } from './settle'
import { useXray } from './XrayPanel'

/** A run of full-height panes with one sheet of glass that stays put while they scroll by. */
export default function Scene({ panes, children, intro = 'unroll', inner }: { panes: Pane[]; children: ReactNode; intro?: Intro; inner?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const glass = useRef<Glass | null>(null)
  const { still } = useStill()
  const { theme } = useTheme()
  const { on } = useXray()

  useEffect(() => {
    // A canvas that gave up its context cannot be used again, so each run gets a new one.
    const canvas = document.createElement('canvas')
    canvas.className = 'glass'
    canvas.setAttribute('aria-hidden', 'true')
    // The track ends with the last pane, so the glass never reaches the sections below.
    const track = document.createElement('div')
    track.className = 'track'
    track.append(canvas)
    root.current!.prepend(track)
    try {
      glass.current = new Glass(canvas, [...root.current!.querySelectorAll<HTMLElement>('.pane')], panes, intro, root.current!)
    } catch {
      root.current!.dataset.glass = 'off'
    }
    const stop = panes.length > 1 ? settle(root.current!, () => document.documentElement.dataset.still === 'true') : undefined
    return () => {
      stop?.()
      glass.current?.destroy()
      glass.current = null
      track.remove()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!glass.current) return
    glass.current.still = still
    glass.current.wake()
  }, [still, theme, on])

  return (
    <div className={inner ? 'scene inner' : 'scene'} ref={root}>
      {children}
    </div>
  )
}
