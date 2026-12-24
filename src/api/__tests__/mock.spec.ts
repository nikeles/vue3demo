import type { InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'
import { handleMock } from '../mock'

function makeConfig(overrides: Partial<InternalAxiosRequestConfig>): InternalAxiosRequestConfig {
  return {
    method: 'get',
    url: '/',
    headers: {},
    ...overrides,
  } as InternalAxiosRequestConfig
}

describe('mock 登录接口', () => {
  it('密码正确返回 token', async () => {
    const result = await handleMock(
      makeConfig({
        method: 'post',
        url: '/auth/login',
        data: JSON.stringify({ username: 'admin', password: '123456' }),
      }),
    )
    expect(result.code).toBe(0)
    expect((result.data as { token: string }).token).toContain('mock-token')
  })

  it('密码错误返回业务错误码', async () => {
    const result = await handleMock(
      makeConfig({
        method: 'post',
        url: '/auth/login',
        data: JSON.stringify({ username: 'admin', password: 'wrong' }),
      }),
    )
    expect(result.code).not.toBe(0)
    expect(result.message).toContain('密码')
  })
})

describe('mock 用户列表接口', () => {
  it('按分页返回数据', async () => {
    const result = await handleMock(
      makeConfig({ url: '/user/list', params: { page: 2, size: 10 } }),
    )
    const page = result.data as { list: unknown[]; total: number; page: number }
    expect(result.code).toBe(0)
    expect(page.total).toBeGreaterThan(0)
    expect(page.list.length).toBeLessThanOrEqual(10)
    expect(page.page).toBe(2)
  })

  it('未实现的接口返回 40400', async () => {
    const result = await handleMock(makeConfig({ url: '/unknown/endpoint' }))
    expect(result.code).toBe(40400)
  })
})
