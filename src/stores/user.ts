import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { getProfile, type LoginPayload, login as loginApi, type Profile } from '@/api/user'
import { asyncRoutes } from '@/router/routes'
import { clearToken, getToken, setToken } from '@/utils/auth'

/** 按权限码裁剪路由树 */
function filterRoutes(routes: RouteRecordRaw[], permissions: string[]): RouteRecordRaw[] {
  const result: RouteRecordRaw[] = []
  for (const route of routes) {
    if (route.meta?.permission && !permissions.includes(route.meta.permission)) continue
    const next = { ...route } as RouteRecordRaw
    if (route.children) next.children = filterRoutes(route.children, permissions)
    result.push(next)
  }
  return result
}

export interface MenuItem {
  path: string
  title: string
}

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken())
  const profile = ref<Profile | null>(null)
  const registeredRoutes = ref<RouteRecordRaw[]>([])
  const routesReady = ref(false)

  const permissions = computed<string[]>(() => profile.value?.permissions ?? [])

  const menus = computed<MenuItem[]>(() =>
    registeredRoutes.value.flatMap((parent) =>
      (parent.children ?? []).map((child) => ({
        path: `${parent.path === '/' ? '' : parent.path}/${child.path}`.replace(/\/+/g, '/'),
        title: child.meta?.title ?? child.path,
      })),
    ),
  )

  async function login(payload: LoginPayload): Promise<void> {
    const result = await loginApi(payload)
    token.value = result.token
    setToken(result.token)
  }

  async function loadProfile(): Promise<Profile> {
    const data = await getProfile()
    profile.value = data
    registeredRoutes.value = filterRoutes(asyncRoutes, data.permissions)
    return data
  }

  function logout(): void {
    token.value = ''
    profile.value = null
    registeredRoutes.value = []
    routesReady.value = false
    clearToken()
  }

  return {
    token,
    profile,
    permissions,
    menus,
    registeredRoutes,
    routesReady,
    login,
    loadProfile,
    logout,
  }
})
