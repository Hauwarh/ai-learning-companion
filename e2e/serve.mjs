// Tiny static server for the built app, with the GitHub Pages base path and 404.html fallback.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const base = '/ai-learning-companion/'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json' }

export function serveDist(port) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://x')
      if (!url.pathname.startsWith(base)) {
        res.writeHead(404).end()
        return
      }
      let rel = normalize(decodeURIComponent(url.pathname.slice(base.length))).replace(/^(\.\.(\/|\\|$))+/, '')
      let file = join('dist', rel)
      const info = await stat(file).catch(() => null)
      if (!info || info.isDirectory()) file = join('dist', info ? 'index.html' : extname(rel) ? rel : '404.html')
      const body = await readFile(file).catch(() => readFile(join('dist', '404.html')))
      res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' })
      res.end(body)
    } catch {
      res.writeHead(500).end()
    }
  })
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)))
}
