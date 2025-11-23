import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import './assets/main.scss' // 引入重置样式
import router from './router'
import { createPinia } from 'pinia'
import 'nprogress/nprogress.css' // 进度条样式
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css' // 导入Element Plus样式
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import i18n from './utils/i18n'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
app.use(pinia)
app.use(router)
app.use(ElementPlus as any, {
  locale: zhCn,
  size: 'default',
  zIndex: 3000
})
app.use(i18n)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 移除这里的路由守卫，因为已经在 router/index.ts 中定义了更完整的守卫逻辑
// 路由守卫应该只在一处定义，避免冲突

app.mount('#app')