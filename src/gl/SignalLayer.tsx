import { useEffect, useRef, type RefObject } from 'react'
import { useFullMotion } from '../motionPref'
import { Signal, attachSignal, registerImage } from './signal'

/** The fixed WebGL canvas. Mounted once; does nothing without full motion or WebGL. */
export default function SignalLayer() {
  const ref = useRef<HTMLDivElement>(null)
  const full = useFullMotion()

  useEffect(() => {
    const host = ref.current
    if (!full || !host) return
    // A fresh canvas each time: a lost context can't be revived on the same element.
    const canvas = document.createElement('canvas')
    host.appendChild(canvas)
    let s: Signal | null = null
    try {
      s = new Signal(canvas)
    } catch {
      canvas.remove()
      return
    }
    document.documentElement.dataset.gl = 'on'
    attachSignal(s)
    return () => {
      attachSignal(null)
      s?.destroy()
      delete document.documentElement.dataset.gl
      canvas.remove()
    }
  }, [full])

  return <div ref={ref} className="signal-layer" aria-hidden="true" />
}

/** Hand an <img> (and the frame that clips it) to the WebGL layer. */
export function useSignalImage(img: RefObject<HTMLImageElement | null>, frame: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!img.current || !frame.current) return
    return registerImage(img.current, frame.current)
  }, [img, frame])
}
