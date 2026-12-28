import { imageSet } from '../media'

export default function Picture({ src, alt, sizes, className, eager }: { src: string; alt: string; sizes: string; className?: string; eager?: boolean }) {
  const s = imageSet(src)
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={s.avif} sizes={sizes} />
      <img src={src} srcSet={s.webp} sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" width={1600} height={1235} />
    </picture>
  )
}
