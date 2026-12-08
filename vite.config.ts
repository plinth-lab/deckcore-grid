import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'DeckCoreGrid',
      formats: ['es', 'umd'],
      fileName: (format) => (format === 'es' ? 'deckcore-grid.es.js' : 'deckcore-grid.umd.cjs'),
      cssFileName: 'deckcore-grid'
    },
    rollupOptions: {
      external: [
        'vue',
        'reka-ui',
        'lucide-vue-next',
        '@tanstack/vue-virtual',
        'codemirror',
        '@codemirror/state',
        '@codemirror/view',
        '@codemirror/language',
        '@codemirror/lang-sql'
      ],
      output: {
        globals: {
          vue: 'Vue',
          'reka-ui': 'RekaUI',
          'lucide-vue-next': 'LucideVueNext',
          '@tanstack/vue-virtual': 'TanStackVueVirtual'
        }
      }
    }
  }
})
