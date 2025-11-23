import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { viteMockServe } from 'vite-plugin-mock'
import path from 'path'

export default defineConfig(({ command }) => {
  const config = {
    plugins: [
      vue(),
      AutoImport({
        resolvers: [ElementPlusResolver()],
      }),
      Components({
        resolvers: [ElementPlusResolver()],
      }),
      viteMockServe({
        mockPath: 'mock',
        enable: true, // 开发环境开启 Mock，联调时可设为 false
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src')
      }
    },
    server: {
      // 当使用 Mock 时，不需要代理到真实的后端服务
      proxy: {} as Record<string, string | {
        target: string;
        changeOrigin: boolean;
      }>
    }
  }

  // 只在非开发环境（即生产环境或需要真实后端时）添加代理配置
  if (command !== 'serve') {
    config.server.proxy = {
      '/api': {
        target: 'http://127.0.0.1:8000', // 生产环境或需要真实后端时的目标地址
        changeOrigin: true,
      }
    }
  }

  return config
})