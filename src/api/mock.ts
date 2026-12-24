import type { InternalAxiosRequestConfig } from 'axios'
import type {
  ApiResult,
  DashboardSummary,
  LoginPayload,
  LoginResult,
  PageQuery,
  PageResult,
  Profile,
  UserItem,
  UserRole,
} from './types'

const ROLES: UserRole[] = ['admin', 'editor', 'viewer']
const PERMISSIONS = ['dashboard:view', 'user:list', 'user:create', 'user:edit', 'user:delete']

const pad = (input: number) => String(input).padStart(2, '0')

let sequence = 43

const users: UserItem[] = Array.from({ length: 42 }, (_, index) => {
  const id = index + 1
  return {
    id,
    name: `运营账号 ${pad(id)}`,
    email: `user${id}@ops.dev`,
    role: ROLES[id % ROLES.length],
    status: id % 5 === 0 ? 'disabled' : 'active',
    createdAt: `2026-${pad((id % 12) + 1)}-${pad((id % 27) + 1)}`,
  }
})

const trend = Array.from({ length: 14 }, (_, index) => ({
  date: `12-${pad(index + 11)}`,
  value: 1200 + ((index * 137) % 640),
}))

const summary: DashboardSummary = {
  kpis: [
    { label: '今日访问', value: 18432, unit: '次' },
    { label: '下单转化', value: 0.128, unit: '%' },
    { label: '活跃用户', value: 3268, unit: '人' },
    { label: '异常告警', value: 7, unit: '条' },
  ],
  trend: trend.map((item) => ({ date: item.date, value: item.value })),
  share: [
    { name: '自然流量', value: 42 },
    { name: '投放', value: 28 },
    { name: '搜索', value: 18 },
    { name: '其他', value: 12 },
  ],
  rank: [
    { name: '华东', value: 4820 },
    { name: '华南', value: 3610 },
    { name: '华北', value: 2980 },
    { name: '西南', value: 1740 },
    { name: '东北', value: 960 },
  ],
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const parseBody = (data: unknown): Record<string, unknown> => {
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as Record<string, unknown>
    } catch {
      return {}
    }
  }
  return typeof data === 'object' ? (data as Record<string, unknown>) : {}
}

const ok = <T>(data: T): ApiResult<T> => ({ code: 0, message: 'ok', data })
const fail = (message: string, code = 40000): ApiResult<null> => ({ code, message, data: null })

/**
 * 本地 mock 服务：只在 VITE_USE_MOCK=true 时通过 axios adapter 接管请求。
 * 接入真实后端时把它关掉即可，业务代码不需要改。
 */
export async function handleMock(config: InternalAxiosRequestConfig): Promise<ApiResult<unknown>> {
  await delay(160 + Math.round(Math.random() * 160))

  const method = (config.method ?? 'get').toLowerCase()
  const base = import.meta.env.VITE_API_BASE ?? ''
  const rawUrl = config.url ?? ''
  const url = base ? rawUrl.replace(base, '') : rawUrl
  const body = parseBody(config.data)

  if (method === 'post' && url === '/auth/login') {
    const payload = body as unknown as LoginPayload
    if (payload.username && payload.password === '123456') {
      return ok<LoginResult>({ token: `mock-token-${Date.now()}` })
    }
    return fail('账号或密码错误，密码请用 123456')
  }

  if (method === 'get' && url === '/auth/profile') {
    const profile: Profile = {
      id: 1,
      name: '运营管理员',
      roles: ['admin'],
      permissions: PERMISSIONS,
    }
    return ok(profile)
  }

  if (method === 'get' && url === '/dashboard/summary') {
    return ok(summary)
  }

  if (method === 'get' && url === '/user/list') {
    const query = (config.params ?? {}) as PageQuery
    const page = Number(query.page) || 1
    const size = Number(query.size) || 10
    const keyword = (query.keyword ?? '').trim()
    const matched = keyword
      ? users.filter((item) => item.name.includes(keyword) || item.email.includes(keyword))
      : users
    const result: PageResult<UserItem> = {
      list: matched.slice((page - 1) * size, page * size),
      total: matched.length,
      page,
      size,
    }
    return ok(result)
  }

  if (method === 'post' && url === '/user') {
    const item: UserItem = {
      id: sequence++,
      name: String(body.name ?? '未命名账号'),
      email: String(body.email ?? ''),
      role: (body.role as UserRole) ?? 'viewer',
      status: (body.status as UserItem['status']) ?? 'active',
      createdAt: new Date().toISOString().slice(0, 10),
    }
    users.unshift(item)
    return ok(item)
  }

  const match = url.match(/^\/user\/(\d+)$/)
  if (match) {
    const id = Number(match[1])
    const target = users.find((item) => item.id === id)
    if (!target) return fail('账号不存在', 40400)

    if (method === 'put') {
      Object.assign(target, {
        name: body.name ?? target.name,
        email: body.email ?? target.email,
        role: body.role ?? target.role,
        status: body.status ?? target.status,
      })
      return ok(target)
    }

    if (method === 'delete') {
      const index = users.findIndex((item) => item.id === id)
      users.splice(index, 1)
      return ok(null)
    }
  }

  return fail(`接口未实现：${method.toUpperCase()} ${url}`, 40400)
}
