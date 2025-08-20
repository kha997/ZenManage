import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

console.log('=== VITE CONFIG LOADING ===');
console.log('Current working directory:', process.cwd());
console.log('__dirname:', __dirname);
console.log('Resolved src path:', path.resolve(__dirname, "./src"));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/logs': {
        target: 'http://localhost:4444',
        changeOrigin: true,
      }
    },
    allowedHosts: [
      'localhost',
      '.pythagora.ai'
    ],
    watch: {
      ignored: ['**/node_modules/**', '**/dist/**', '**/public/**', '**/log/**']
    }
  },
  build: {
    rollupOptions: {
      onwarn(warning, warn) {
        console.log('=== VITE BUILD WARNING ===');
        console.log('Warning:', warning);
        warn(warning);
      }
    }
  },
  optimizeDeps: {
    include: ['react', 'react-dom']
  }
})