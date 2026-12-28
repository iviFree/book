import { tracks } from './tracks'

export const small = (src?: string) => (src ?? '').replace('.webp', '-640.webp')
export const large = (src?: string) => (src ?? '').replace('.webp', window.innerWidth * window.devicePixelRatio > 1300 ? '.webp' : '-1080.webp')

/** The site opens and closes with the most colourful work, ordered so neighbours blend well. */
export const wall = ['wendys', 'copa-live', 'nox', 'totalplay', 'vindow', 'bamx'].map((id) => small(tracks.find((c) => c.id === id)?.img))
