import './styles/tailwind.css'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { setupDirectives } from './directives'
import router from './router'
import { useAppStore } from './stores/app'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(VueQueryPlugin)
app.use(router)
// store 默认是“第一次被用到时才创建”，这里主动创建一次，
// 让上次选择的主题在登录页刷新后也能立即生效
useAppStore(pinia)
setupDirectives(app)

app.mount('#app')
