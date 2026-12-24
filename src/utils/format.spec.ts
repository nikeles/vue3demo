import { describe, expect, it } from 'vitest'
import { formatDate, formatNumber, formatPercent } from './format'

describe('formatNumber', () => {
  it('添加千分位', () => {
    expect(formatNumber(18432)).toBe('18,432')
  })

  it('保留指定小数位', () => {
    expect(formatNumber(3268, 2)).toBe('3,268.00')
  })

  it('非数字返回占位符', () => {
    expect(formatNumber(Number.NaN)).toBe('-')
  })
})

describe('formatDate', () => {
  it('输出 YYYY-MM-DD', () => {
    expect(formatDate('2026-01-05')).toBe('2026-01-05')
  })

  it('无效输入原样返回', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date')
  })
})

describe('formatPercent', () => {
  it('小数转百分比', () => {
    expect(formatPercent(0.128)).toBe('12.8%')
  })
})
