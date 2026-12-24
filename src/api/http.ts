import axios, {
  type AxiosAdapter,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { clearToken, getToken } from '@/utils/auth'
import { handleMock } from './mock'
import type { ApiResult } from './types'

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
  timeout: 15000,
})

if (import.meta.env.VITE_USE_MOCK === 'true') {
  const mockAdapter: AxiosAdapter = async (config) => {
    const result = await handleMock(config as InternalAxiosRequestConfig)
    return {
      data: result,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    } as AxiosResponse
  }
  service.defaults.adapter = mockAdapter
}

service.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

service.interceptors.response.use(
  (response) => {
    const body = response.data as ApiResult<unknown>
    if (body.code !== 0) return Promise.reject(new Error(body.message))
    // 下游直接拿到 data，不再关心 code/message 包装
    return body.data as unknown as AxiosResponse
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearToken()
      if (!window.location.pathname.startsWith('/login')) window.location.replace('/login')
    }
    return Promise.reject(error instanceof Error ? error : new Error('请求失败'))
  },
)

/** 业务代码唯一入口：返回值即 data */
export function request<T>(config: AxiosRequestConfig): Promise<T> {
  // 响应拦截器已把包体解成 data，这里的类型与 axios 的默认返回类型不一致
  return service.request(config) as unknown as Promise<T>
}
