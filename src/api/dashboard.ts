import { request } from './http'
import type { DashboardSummary } from './types'

export type { DashboardSummary } from './types'

export function getDashboardSummary(): Promise<DashboardSummary> {
  return request<DashboardSummary>({ url: '/dashboard/summary', method: 'get' })
}
