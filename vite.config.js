import { defineConfig } from 'vite'
import { existsSync } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'

const portable = new URL('../奶娃-广东机电校园漫游记.html', import.meta.url)
const worker = new URL('./tools/offline-worker.js', import.meta.url)

// Expose only the self-contained build. Do not grant Vite access to the parent folder.
const localBackup = {
  name: 'naiwa-local-backup',
  apply: 'serve',
  transformIndexHtml() {
    if (existsSync(portable)) return [{ tag: 'meta', attrs: { name: 'naiwa-backup', content: 'available' } }]
  },
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const script = req.url === '/naiwa-worker.js'
      if (req.method !== 'GET' || (!script && req.url !== '/naiwa-local-backup.html')) return next()
      try {
        res.setHeader('Cache-Control', 'no-store')
        if (script) {
          // Change the worker only when a new portable build is available.
          const { mtimeMs, size } = await stat(portable)
          res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
          res.end(`// portable ${mtimeMs} ${size}\n` + (await readFile(worker, 'utf8')))
        } else {
          const page = await readFile(portable)
          if (!page.includes('data:model/gltf-binary;base64,') || !page.includes('</html>')) {
            throw new Error('Portable game is incomplete')
          }
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('X-Naiwa-Backup', '1')
          res.end(page)
        }
      } catch (error) {
        next(error)
      }
    })
  },
}

export default defineConfig({
  plugins: [
    localBackup,
    {
      name: 'github-pages-files',
      apply: 'build',
      async generateBundle() {
        this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' })
        this.emitFile({
          type: 'asset',
          fileName: 'THREE-LICENSE.txt',
          source: await readFile('node_modules/three/LICENSE'),
        })
      },
    },
  ],
  base: './',
  server: { host: '127.0.0.1', port: 5176 },
  build: { chunkSizeWarningLimit: 750, assetsInlineLimit: 0, cssCodeSplit: false },
})
