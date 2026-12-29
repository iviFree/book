import type { CSSProperties } from 'react'
import { cases, type Case, type Lang } from './content'

/**
 * Each project keeps the hue of its own work, at one shared lightness and a very low colour, so the set reads as one family
 * and the pictures bring the colour. `dark` is the same pair at night.
 */
const look: Record<string, { short: string; es?: string; tint: string; ink: string; dark: [string, string]; at: string }> = {
  'quinie-john': { short: 'Quinie-John', tint: '#e0e8e1', ink: '#162618', dark: ['#1b241c', '#e4ece5'], at: '92% 50%' },
  'copa-live': { short: 'Copa LIVE', tint: '#eee2e3', ink: '#311a1e', dark: ['#2b1d20', '#f2e6e8'], at: '50% 34%' },
  palacio: { short: 'El Palacio de Hierro', tint: '#e7e5e1', ink: '#252118', dark: ['#24211c', '#ebe9e5'], at: '66% 66%' },
  totalplay: { short: 'Totalplay', tint: '#e5e5e9', ink: '#212129', dark: ['#212126', '#e9e9ed'], at: '45% 30%' },
  nox: { short: 'Internet NOX', tint: '#e1e5f0', ink: '#192136', dark: ['#1d212d', '#e5e9f4'], at: '76% 44%' },
  google: { short: 'Google, Waze', tint: '#dfe6eb', ink: '#14242d', dark: ['#1a2328', '#e4ebef'], at: '62% 42%' },
  vindow: { short: 'Vindow', tint: '#ede3dc', ink: '#2f1d0e', dark: ['#2a1f17', '#f1e8e1'], at: '46% 30%' },
  bamx: { short: 'BAMX', tint: '#dee8e3', ink: '#10271d', dark: ['#19251f', '#e3ece7'], at: '66% 36%' },
  wendys: { short: "Wendy's", tint: '#eee2e0', ink: '#321a17', dark: ['#2b1e1c', '#f2e6e5'], at: '78% 44%' },
  gov: { short: 'Government', es: 'Gobierno', tint: '#e2e5eb', ink: '#1a222d', dark: ['#1e2228', '#e6eaef'], at: '22% 42%' },
}

/** `at` is the part of the image worth a closer look. */
export type Track = Case & { short: string; es?: string; tint: string; ink: string; dark: [string, string]; at: string }
export const tracks: Track[] = cases.map((c) => ({ ...c, ...look[c.id] }))
export const shortName = (t: Track, lang: Lang) => (lang === 'es' && t.es) || t.short
/** Goes with the class `paint`, which picks the pair for the current theme. */
export const paint = (t: Track) => ({ '--tl': t.tint, '--il': t.ink, '--td': t.dark[0], '--id': t.dark[1] }) as CSSProperties
