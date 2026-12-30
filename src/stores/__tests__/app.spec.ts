import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { useAppStore } from '../app'

describe('useAppStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('默认浅色主题、侧边栏展开', () => {
    const store = useAppStore()
    expect(store.isDark).toBe(false)
    expect(store.sidebarCollapsed).toBe(false)
  })

  it('toggleSidebar 能切换侧边栏折叠状态', () => {
    const store = useAppStore()
    store.toggleSidebar()
    expect(store.sidebarCollapsed).toBe(true)
    store.toggleSidebar()
    expect(store.sidebarCollapsed).toBe(false)
  })

  it('toggleTheme 切换主题，并同步到 localStorage 和 <html>', async () => {
    const store = useAppStore()
    store.toggleTheme()
    expect(store.isDark).toBe(true)
    // watch 默认异步触发，等一个 tick 再检查副作用
    await nextTick()
    expect(localStorage.getItem('ops-console-theme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('刷新后能从 localStorage 恢复主题', () => {
    localStorage.setItem('ops-console-theme', 'dark')
    const store = useAppStore()
    expect(store.isDark).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
