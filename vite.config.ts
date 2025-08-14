import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true, // 监听所有地址，便于外网隧道访问
    open: true,
    allowedHosts: [
      '597b0d544aa3.ngrok-free.app'
    ],
    hmr: {
      host: '597b0d544aa3.ngrok-free.app',
      protocol: 'wss'
    }
    // host: '127.0.0.1',
    // open: true
  },
  define: {
    global: 'globalThis',
  }
}) 