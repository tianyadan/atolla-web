import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite 默认 base '/'，兼容 Vercel 默认构建
export default defineConfig({
  plugins: [react()],
  // 固定预构建挂载入口，避免启动后才发现依赖而使已发出的模块地址失效。
  optimizeDeps: { include: ['react-dom/client'] },
})
