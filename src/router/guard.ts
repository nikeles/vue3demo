import type { Router } from 'vue-router'
import { useUserStore } from '@/stores/user'

export function setupRouterGuard(router: Router): void {
  router.beforeEach(async (to) => {
    const userStore = useUserStore()

    if (to.name === 'login') {
      return userStore.token ? { path: '/' } : true
    }

    if (!userStore.token) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    if (!userStore.routesReady) {
      await userStore.loadProfile()
      userStore.registeredRoutes.forEach((route) => {
        router.addRoute(route)
      })
      userStore.routesReady = true
      return { path: to.path, query: to.query, hash: to.hash, replace: true }
    }

    if (to.meta.permission && !userStore.permissions.includes(to.meta.permission)) {
      return { name: 'not-found' }
    }

    return true
  })

  router.afterEach((to) => {
    const appTitle = import.meta.env.VITE_APP_TITLE
    document.title = to.meta.title ? `${to.meta.title} · ${appTitle}` : appTitle
  })
}
