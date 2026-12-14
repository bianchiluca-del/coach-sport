import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Publié sur https://bianchiluca-del.github.io/coach-sport/
export default defineConfig({
  plugins: [react()],
  base: '/coach-sport/',
})
