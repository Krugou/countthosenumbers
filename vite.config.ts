import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

const manualChunkGroups: Record<string, string[]> = {
  vendor: ['react', 'react-dom'],
  three: ['three', '@react-three/fiber', '@react-three/drei'],
  firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
  ui: ['framer-motion', '@react-spring/three']
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/countthosenumbers/',
  build: {
    rollupOptions: {
      output: {
        // Vite 8 (rolldown) requires manualChunks to be a function.
        manualChunks(id: string) {
          for (const [chunk, pkgs] of Object.entries(manualChunkGroups)) {
            if (pkgs.some((pkg) => id.includes(`/node_modules/${pkg}/`))) return chunk
          }
          return undefined
        }
      }
    },
    chunkSizeWarningLimit: 1000
  }
})
