import { describe, expect, it } from 'vitest'
import { useToggle } from '../useToggle'

describe('useToggle', () => {
  it('默认初始值为 false', () => {
    const { state } = useToggle()
    expect(state.value).toBe(false)
  })

  it('支持自定义初始值', () => {
    const { state } = useToggle(true)
    expect(state.value).toBe(true)
  })

  it('open / close / toggle 能正确切换状态', () => {
    const { state, open, close, toggle } = useToggle()

    open()
    expect(state.value).toBe(true)

    close()
    expect(state.value).toBe(false)

    toggle()
    expect(state.value).toBe(true)

    toggle()
    expect(state.value).toBe(false)
  })
})
