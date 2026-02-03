import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => {
  const config = {
    plugins: [react()],
    server: {
      port: 3000,
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
    }
  }
  
  // Only use base path in production (for GitHub Pages)
  if (command === 'build') {
    config.base = '/course_selection_123090487/' // Replace with your GitHub repo name
  }
  
  return config
})
