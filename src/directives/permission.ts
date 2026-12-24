import type { Directive } from 'vue'
import { useUserStore } from '@/stores/user'

/**
 * v-permission="'user:delete'"
 * v-permission="['user:edit', 'user:delete']"
 * 无权限时直接移除节点，避免按钮闪现。
 */
export const permission: Directive<HTMLElement, string | string[]> = {
  mounted(el, binding) {
    const userStore = useUserStore()
    const required = Array.isArray(binding.value) ? binding.value : [binding.value]
    if (!required.some((code) => userStore.permissions.includes(code))) {
      el.remove()
    }
  },
}
