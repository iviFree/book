import type { CSSProperties } from 'react'
import { cases, type Case, type Lang } from './content'

/** Each project sits on a tint taken from its own work, with an ink that reads clearly on it. `dark` is the same pair at night. */
const look: Record<string, { short: string; es?: string; tint: string; ink: string; dark: [string, string]; at: string }> = {
  'quinie-john': { short: 'Quinie-John', tint: '#0f1c15', ink: '#dcf7bd', dark: ['#0f1c15', '#dcf7bd'], at: '92% 50%' },
  'copa-live': { short: 'Copa LIVE', tint: '#ffd0dc', ink: '#4a0820', dark: ['#43091e', '#ffd9e2'], at: '50% 34%' },
  palacio: { short: 'El Palacio de Hierro', tint: '#1d1d20', ink: '#f2efe8', dark: ['#1d1d20', '#f2efe8'], at: '66% 66%' },
  totalplay: { short: 'Totalplay', tint: '#dfe1e6', ink: '#17191f', dark: ['#2b2e36', '#eef0f4'], at: '45% 30%' },
  nox: { short: 'Internet NOX', tint: '#d5e2ff', ink: '#101a52', dark: ['#121d50', '#dde6ff'], at: '76% 44%' },
  google: { short: 'Google, Waze', tint: '#eceff3', ink: '#0f2747', dark: ['#12283f', '#e6eff9'], at: '62% 42%' },
  vindow: { short: 'Vindow', tint: '#ffdfc8', ink: '#3d1a06', dark: ['#46220e', '#ffe4d1'], at: '46% 30%' },
  bamx: { short: 'BAMX', tint: '#0b4f2e', ink: '#e4ffe6', dark: ['#0a3f26', '#e4ffe6'], at: '66% 36%' },
  wendys: { short: "Wendy's", tint: '#74101b', ink: '#ffe8e2', dark: ['#5a0c15', '#ffe8e2'], at: '78% 44%' },
  gov: { short: 'Government', es: 'Gobierno', tint: '#1a2134', ink: '#e4ebfb', dark: ['#1a2134', '#e4ebfb'], at: '22% 42%' },
}

/** `at` is the part of the image worth a closer look. */
export type Track = Case & { short: string; es?: string; tint: string; ink: string; dark: [string, string]; at: string }
export const tracks: Track[] = cases.map((c) => ({ ...c, ...look[c.id] }))
export const shortName = (t: Track, lang: Lang) => (lang === 'es' && t.es) || t.short
/** Goes with the class `paint`, which picks the pair for the current theme. */
export const paint = (t: Track) => ({ '--tl': t.tint, '--il': t.ink, '--td': t.dark[0], '--id': t.dark[1] }) as CSSProperties
