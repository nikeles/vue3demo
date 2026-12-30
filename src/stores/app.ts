import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const THEME_KEY = 'ops-console-theme'

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false)
  // Pinia 状态只存在内存里，刷新就清空，所以初始值要从 localStorage 读回来
  const isDark = ref(localStorage.getItem(THEME_KEY) === 'dark')

  function toggleSidebar(): void {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function toggleTheme(): void {
    isDark.value = !isDark.value
  }

  // isDark 一变就同步两处：存进 localStorage（刷新后还记得）、给 <html> 加减 dark 类
  // immediate: 页面刚打开、store 刚创建时也执行一次，用来恢复上次的主题
  watch(
    isDark,
    (value) => {
      localStorage.setItem(THEME_KEY, value ? 'dark' : 'light')
      document.documentElement.classList.toggle('dark', value)
    },
    { immediate: true },
  )

  return { sidebarCollapsed, isDark, toggleSidebar, toggleTheme }
})
