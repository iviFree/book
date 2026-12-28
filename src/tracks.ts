import { cases, type Case, type Lang } from './content'

/** Each project sits on a tint taken from its own work, with an ink that reads clearly on it. */
const look: Record<string, { short: string; es?: string; tint: string; ink: string }> = {
  'quinie-john': { short: 'Quinie-John', tint: '#0f1c15', ink: '#dcf7bd' },
  'copa-live': { short: 'Copa LIVE', tint: '#ffd0dc', ink: '#4a0820' },
  palacio: { short: 'El Palacio de Hierro', tint: '#1d1d20', ink: '#f2efe8' },
  totalplay: { short: 'Totalplay', tint: '#dfe1e6', ink: '#17191f' },
  nox: { short: 'Internet NOX', tint: '#d5e2ff', ink: '#101a52' },
  google: { short: 'Google, Waze', tint: '#eceff3', ink: '#0f2747' },
  vindow: { short: 'Vindow', tint: '#ffdfc8', ink: '#3d1a06' },
  bamx: { short: 'BAMX', tint: '#0b4f2e', ink: '#e4ffe6' },
  wendys: { short: "Wendy's", tint: '#74101b', ink: '#ffe8e2' },
  gov: { short: 'Government', es: 'Gobierno', tint: '#1a2134', ink: '#e4ebfb' },
}

export type Track = Case & { short: string; es?: string; tint: string; ink: string }
export const tracks: Track[] = cases.map((c) => ({ ...c, ...look[c.id] }))
export const shortName = (t: Track, lang: Lang) => (lang === 'es' && t.es) || t.short
