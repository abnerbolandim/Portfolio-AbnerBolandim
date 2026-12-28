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

function sharePages(): Plugin {
  let outDir = 'dist'
  const attr = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const meta = (html: string, pattern: RegExp, value: string) =>
    html.replace(pattern, (_match, start: string) => start + value)

  const pages: { path: string; title: string; text: string; image?: string; hidden?: boolean }[] = [
    { path: '/projetos', title: pt['head.projects'], text: pt['head.projectsDesc'] },
    { path: '/sobre', title: pt['head.journey'], text: pt['head.journeyDesc'] },
    ...projects.map((p) => ({
      path: `/projetos/${p.slug}`,
      title: p.title,
      text: p.summary,
      hidden: true,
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
      const base = readFileSync(join(outDir, 'index.html'), 'utf8').replace(
        /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/,
        '',
      )
      const hide = (html: string) =>
        html.replace('</head>', '  <meta name="robots" content="noindex, follow">\n  </head>')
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
        if (page.hidden) html = hide(html)
        const file = join(outDir, page.path + '.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }

      const lostTitle = attr(`${pt['head.missing']} | Abner Bolandim`)
      let lost = base.replace(/<title>.*?<\/title>/, `<title>${lostTitle}</title>`)
      lost = lost.replace(/\s*<link rel="canonical"[^>]*>/, '')
      writeFileSync(join(outDir, '404.html'), hide(lost))
    },
  }
}

function sitemap(): Plugin {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const paths = ['/', '/projetos', '/sobre', '/sites']
      const dates = pageDates([])
      const urls = paths.map((path) => {
        const lastmod = dates[path] ? `<lastmod>${dates[path]}</lastmod>` : ''
        return `  <url><loc>${SITE}${path}</loc>${lastmod}</url>`
      })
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

export default defineConfig({
  plugins: [vue(), vueDevTools(), sitemap(), preloadFonts(), sharePages()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
