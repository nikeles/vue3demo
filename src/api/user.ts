import { request } from './http'
import type { LoginPayload, LoginResult, PageQuery, PageResult, Profile, UserItem } from './types'

export type { LoginPayload, LoginResult, Profile, UserItem } from './types'

export function login(data: LoginPayload): Promise<LoginResult> {
  return request<LoginResult>({ url: '/auth/login', method: 'post', data })
}

export function getProfile(): Promise<Profile> {
  return request<Profile>({ url: '/auth/profile', method: 'get' })
}

export function getUserList(params: PageQuery): Promise<PageResult<UserItem>> {
  return request<PageResult<UserItem>>({ url: '/user/list', method: 'get', params })
}

export function createUser(data: Omit<UserItem, 'id' | 'createdAt'>): Promise<UserItem> {
  return request<UserItem>({ url: '/user', method: 'post', data })
}

export function updateUser(id: number, data: Partial<UserItem>): Promise<UserItem> {
  return request<UserItem>({ url: `/user/${id}`, method: 'put', data })
}

export function deleteUser(id: number): Promise<null> {
  return request<null>({ url: `/user/${id}`, method: 'delete' })
}
