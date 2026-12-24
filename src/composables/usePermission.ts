import { computed } from 'vue'
import { useUserStore } from '@/stores/user'

export function usePermission() {
  const userStore = useUserStore()

  const permissions = computed<string[]>(() => userStore.permissions)

  function has(permission?: string): boolean {
    if (!permission) return true
    return permissions.value.includes(permission)
  }

  function hasAny(list: string[]): boolean {
    return list.some((permission) => has(permission))
  }

  return { permissions, has, hasAny }
}
