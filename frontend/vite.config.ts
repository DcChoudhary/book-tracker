import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    host: true, // Listens on all addresses (0.0.0.0) inside Docker
    port: 5173,
    strictPort: true,
    watch: {
      usePolling: true, // Forces Vite to poll for file changes in Docker mounts
    },
  },
})
