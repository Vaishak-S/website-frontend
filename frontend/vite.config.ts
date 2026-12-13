import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => ({
  // the project's images/logo folder is the single source for every logo on the site
  resolve: { alias: { '@logo': fileURLToPath(new URL('../images/logo', import.meta.url)) } },
  plugins: [react(), tailwindcss(), ...(mode === 'static' ? [viteSingleFile()] : [])],
  define: { 'import.meta.env.VITE_STATIC': JSON.stringify(mode === 'static' ? '1' : '') },
  base: mode === 'static' ? './' : '/',
  build: mode === 'static' ? { outDir: 'dist-static', target: 'es2022' } : { target: 'es2022' },
  server: {
    fs: { allow: ['..'] },
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
}))
