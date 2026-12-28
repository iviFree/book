import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { cases, ui } from './src/content.ts'

// The address the site is served from, so share images and the sitemap get absolute URLs.
// Vercel exposes these at build time; previews point at their own branch URL.
function siteUrl() {
  const env = process.env
  if (env.VERCEL_ENV === 'production' && env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
  if (env.VERCEL_BRANCH_URL) return `https://${env.VERCEL_BRANCH_URL}`
  if (env.VERCEL_URL) return `https://${env.VERCEL_URL}`
  return 'http://localhost:4173'
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

type Meta = { path: string; title: string; description: string }

/**
 * Link previews (WhatsApp, LinkedIn, Slack…) don't run JavaScript, so every page gets its own
 * HTML file with its title, description and share image already in it. Also writes robots.txt
 * and sitemap.xml.
 */
function seo(): Plugin {
  return {
    name: 'seo-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const asset = bundle['index.html']
      if (!asset || asset.type !== 'asset') return
      const html = String(asset.source)
      const site = siteUrl()
      const head = ({ path, title, description }: Meta) =>
        [
          `<title>${esc(title)}</title>`,
          `<meta name="description" content="${esc(description)}" />`,
          `<link rel="canonical" href="${site}${path}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="Alonso Antúnez" />`,
          `<meta property="og:title" content="${esc(title)}" />`,
          `<meta property="og:description" content="${esc(description)}" />`,
          `<meta property="og:url" content="${site}${path}" />`,
          `<meta property="og:image" content="${site}/og.jpg" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="Alonso Antúnez, Accessibility UX Engineer" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
        ].join('\n    ')
      const page = (m: Meta) => html.replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/, head(m))

      const home: Meta = {
        path: '/',
        title: 'Alonso Antúnez · Accessibility UX Engineer',
        description: ui.metaDescription.en,
      }
      asset.source = page(home)
      for (const c of cases) {
        this.emitFile({
          type: 'asset',
          fileName: `work/${c.id}.html`,
          source: page({ path: `/work/${c.id}`, title: `${c.client} · Case study · Alonso Antúnez`, description: c.summary.en }),
        })
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` })
      const urls = ['/', ...cases.map((c) => `/work/${c.id}`)]
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n') +
          `\n</urlset>\n`,
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), seo()],
})
