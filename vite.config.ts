import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, __dirname, ''), ...process.env }
  const mock = env.VITE_USE_MOCK_API === 'true'
  const target = env.VITE_API_TARGET || (mock ? 'http://127.0.0.1:4010' : 'http://127.0.0.1:8081')
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5174,
      strictPort: true,
      proxy: {
        '/api': { target, changeOrigin: true },
        ...(mock ? { '/__mock': { target, changeOrigin: true } } : {}),
      },
    },
  }
})
