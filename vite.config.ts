import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react-swc'

/** Emits sw.js with every built file listed, so the whole game works offline. */
const serviceWorker = (): Plugin => ({
  name: 'service-worker',
  apply: 'build',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const publicFiles = readdirSync('public').filter((file) => file !== '404.html')
    const files = ['./', ...Object.keys(bundle).filter((file) => file !== 'index.html'), ...publicFiles]
    const template = readFileSync('src/sw.js', 'utf8')
    const hash = createHash('sha256').update(template).update(files.join())
    for (const file of publicFiles) hash.update(readFileSync(`public/${file}`))
    hash.update(readFileSync('index.html'))
    this.emitFile({
      type: 'asset',
      fileName: 'sw.js',
      source: template
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace("'__FILES__'", JSON.stringify(files))
    })
  }
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), serviceWorker()],
  base: '/countthosenumbers/',
  build: {
    rollupOptions: {
      output: {
        // Vite 8 (rolldown) requires manualChunks to be a function.
        // Three.js is left out: it is only loaded on demand by the 3D style.
        manualChunks: (id: string) =>
          /\/node_modules\/(react|react-dom)\//.test(id) ? 'vendor' : undefined
      }
    },
    chunkSizeWarningLimit: 1100
  }
})
