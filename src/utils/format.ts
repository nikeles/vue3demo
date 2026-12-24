/** 千分位数字，用于看板 KPI */
export function formatNumber(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return '-'
  return value.toLocaleString('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
}

/** ISO 日期 -> YYYY-MM-DD，非日期输入原样返回 */
export function formatDate(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  const pad = (input: number) => String(input).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** 0.128 -> 12.8% */
export function formatPercent(value: number, fractionDigits = 1): string {
  if (!Number.isFinite(value)) return '-'
  return `${(value * 100).toFixed(fractionDigits)}%`
}
