/** 后端统一响应体 */
export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export interface PageQuery {
  page: number
  size: number
  keyword?: string
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  size: number
}

export type UserRole = 'admin' | 'editor' | 'viewer'
export type UserStatus = 'active' | 'disabled'

export interface UserItem {
  id: number
  name: string
  email: string
  role: UserRole
  status: UserStatus
  createdAt: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResult {
  token: string
}

export interface Profile {
  id: number
  name: string
  roles: string[]
  permissions: string[]
}

export interface DashboardSummary {
  kpis: { label: string; value: number; unit: string }[]
  trend: { date: string; value: number }[]
  share: { name: string; value: number }[]
  rank: { name: string; value: number }[]
}
