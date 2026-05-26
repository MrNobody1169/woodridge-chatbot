import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Uncomment for script tag embedding (Option B in build guide)
    // lib: {
    //   entry: 'src/main.jsx',
    //   name: 'WoodridgeChat',
    //   fileName: 'woodridge-chat',
    //   formats: ['iife']
    // },
    // rollupOptions: {
    //   external: [],
    //   output: {
    //     entryFileNames: '[name].iife.js'
    //   }
    // }
  }
})
