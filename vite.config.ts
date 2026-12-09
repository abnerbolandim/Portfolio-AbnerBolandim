import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { projects } from './src/data/projects'
import { SITE } from './src/utils/head'
import { pt } from './src/i18n/messages'
import { llmsText } from './src/utils/llms'
import { pageDates } from './scripts/lastmod'

// link previews (LinkedIn, WhatsApp) don't run the app, they only read the first html.
// so each page gets its own copy of index.html with its own title, text and picture.
function sharePages(): Plugin {
  let outDir = 'dist'
  const attr = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const meta = (html: string, pattern: RegExp, value: string) =>
    html.replace(pattern, (_match, start: string) => start + value)

  const pages: { path: string; title: string; text: string; image?: string }[] = [
    { path: '/projetos', title: pt['head.projects'], text: pt['head.projectsDesc'] },
    { path: '/sobre', title: pt['head.journey'], text: pt['head.journeyDesc'] },
    ...projects.map((p) => ({
      path: `/projetos/${p.slug}`,
      title: p.title,
      text: p.summary,
      // a screenshot or a departure card with the project's facts; the site's own picture
      // stands in for a project that has neither yet
      image: existsSync(`public/og/${p.slug}.jpg`) ? `/og/${p.slug}.jpg` : undefined,
    })),
  ]

  return {
    name: 'share-pages',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const base = readFileSync(join(outDir, 'index.html'), 'utf8')
      for (const page of pages) {
        const title = attr(`${page.title} | Abner Bolandim`)
        const text = attr(page.text)
        const url = SITE + page.path
        let html = base.replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
        html = meta(html, /(<meta name="description" content=")[^"]*/, text)
        html = meta(html, /(<link rel="canonical" href=")[^"]*/, url)
        html = meta(html, /(<meta property="og:url" content=")[^"]*/, url)
        html = meta(html, /(<meta property="og:title" content=")[^"]*/, title)
        html = meta(html, /(<meta property="og:description" content=")[^"]*/, text)
        html = meta(html, /(<meta property="og:image:alt" content=")[^"]*/, title)
        if (page.image)
          html = meta(html, /(<meta property="og:image" content=")[^"]*/, SITE + page.image)
        // /projetos/x is served from projetos/x.html (cleanUrls in vercel.json)
        const file = join(outDir, page.path + '.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }

      // Vercel answers any unknown address with this page and a real 404 status;
      // the app inside still shows the lost-flight board, and search engines skip it
      const lostTitle = attr(`${pt['head.missing']} | Abner Bolandim`)
      let lost = base.replace(/<title>.*?<\/title>/, `<title>${lostTitle}</title>`)
      lost = lost.replace(/\s*<link rel="canonical"[^>]*>/, '')
      lost = lost.replace('</head>', '  <meta name="robots" content="noindex">\n  </head>')
      writeFileSync(join(outDir, '404.html'), lost)
    },
  }
}

// sitemap.xml for search engines, built from the same project list as the site
function sitemap(): Plugin {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const paths = ['/', '/projetos', '/sobre', ...projects.map((p) => `/projetos/${p.slug}`)]
      // lastmod only where git knows the date, so search engines can trust it
      const dates = pageDates(projects.map((p) => p.slug))
      const urls = paths.map((path) => {
        const lastmod = dates[path] ? `<lastmod>${dates[path]}</lastmod>` : ''
        return `  <url><loc>${SITE}${path}</loc>${lastmod}</url>`
      })
      // the same site in plain text, for AI assistants (llmstxt.org)
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsText() })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          '</urlset>',
          '',
        ].join('\n'),
      })
    },
  }
}

// the board faces load first, so the flaps and rows don't jump when they arrive
const PRELOAD = /^assets\/barlow-(condensed-latin-(700|800)|latin-(400|500))-normal-.*\.woff2$/

function preloadFonts(): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        return Object.keys(ctx.bundle ?? {})
          .filter((file) => PRELOAD.test(file))
          .map((file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              href: `/${file}`,
              as: 'font',
              type: 'font/woff2',
              crossorigin: '',
            },
            injectTo: 'head' as const,
          }))
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), sitemap(), preloadFonts(), sharePages()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
