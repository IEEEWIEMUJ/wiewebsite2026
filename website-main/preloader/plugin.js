import { readFileSync } from 'node:fs'
import { transformWithEsbuild } from 'vite'

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')
const minify = async (code, loader) => (await transformWithEsbuild(code, `preloader.${loader}`, { minify: true })).code.trim()

// Writes the preloader straight into index.html, so it shows before the site's own files arrive
export default function preloader() {
  return {
    name: 'preloader',
    transformIndexHtml: {
      order: 'post',
      async handler(html) {
        const css = await minify(read('./preloader.css'), 'css')
        const js = await minify(`{const LOGO=${read('./logo.json')};${read('./preloader.js')}}`, 'js')
        // The site's stylesheet moves below the preloader, which then doesn't have to wait for it
        let stylesheet = ''
        const page = html.replace(/\s*<link rel="stylesheet"[^>]*href="\/assets\/[^>]*>/, (link) => {
          stylesheet = link
          return ''
        })
        return page.replace('<!-- preloader -->', () =>
          `<style>${css}</style>\n${read('./preloader.html').trim()}\n<script>${js}</script>${stylesheet}`)
      },
    },
  }
}
