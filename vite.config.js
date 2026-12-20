import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Use relative base so the built site works identically on:
// - https://<username>.github.io/
// - https://<username>.github.io/<repo>/
// - local preview
export default defineConfig({
  plugins: [react()],
  base: './',
})
