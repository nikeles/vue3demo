import { type Ref, ref } from 'vue'

export interface UseToggleReturn {
  state: Ref<boolean>
  open: () => void
  close: () => void
  toggle: () => void
}

export function useToggle(initial = false): UseToggleReturn {
  const state = ref(initial)

  function open(): void {
    state.value = true
  }

  function close(): void {
    state.value = false
  }

  function toggle(): void {
    state.value = !state.value
  }

  return { state, open, close, toggle }
}
