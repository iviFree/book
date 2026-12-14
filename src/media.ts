/**
 * Responsive sources for a project image. Each /work/name.webp (1600 px wide) has AVIF copies at
 * 640, 1080 and 1600 px and WebP copies at 640 and 1080 px, so phones download a fraction of it.
 */
export function imageSet(src: string) {
  const base = src.replace(/\.webp$/, '')
  return {
    avif: `${base}-640.avif 640w, ${base}-1080.avif 1080w, ${base}-1600.avif 1600w`,
    webp: `${base}-640.webp 640w, ${base}-1080.webp 1080w, ${src} 1600w`,
  }
}
