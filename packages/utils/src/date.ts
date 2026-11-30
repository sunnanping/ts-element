/**
 * 自研日期工具 - 替代 dayjs
 * 封装原生 Date + Intl.DateTimeFormat
 * 覆盖 DatePicker 的所有日期计算场景
 */

export type DateLike = Date | string | number | null | undefined
export type DateUnit = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second' | 'millisecond'

const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * 安全地创建日期对象
 */
export function createDate(value?: DateLike): Date {
  if (!value) return new Date()
  if (value instanceof Date) return new Date(value.getTime())
  if (typeof value === 'number') return new Date(value)
  
  // 处理字符串，兼容多种格式
  const str = String(value).trim()
  const timestamp = Date.parse(str)
  if (!isNaN(timestamp)) return new Date(timestamp)
  
  // 支持 "YYYY-MM-DD" 等格式
  const match = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/)
  if (match) {
    const [, y, m, d] = match
    return new Date(+y, +m - 1, +d)
  }
  
  return new Date()
}

/**
 * 判断是否有效日期
 */
export function isValidDate(value: DateLike): boolean {
  if (!value) return false
  if (value instanceof Date) return !isNaN(value.getTime())
  const d = createDate(value)
  return !isNaN(d.getTime())
}

/**
 * 格式化日期
 */
export function formatDate(date: DateLike, pattern = 'YYYY-MM-DD'): string {
  const d = createDate(date)
  if (!isValidDate(d)) return ''

  const map: Record<string, string | number> = {
    YYYY: d.getFullYear(),
    YY: String(d.getFullYear()).slice(-2),
    MM: padZero(d.getMonth() + 1),
    M: d.getMonth() + 1,
    DD: padZero(d.getDate()),
    D: d.getDate(),
    HH: padZero(d.getHours()),
    H: d.getHours(),
    hh: padZero(((d.getHours() + 11) % 12) + 1),
    h: ((d.getHours() + 11) % 12) + 1,
    mm: padZero(d.getMinutes()),
    m: d.getMinutes(),
    ss: padZero(d.getSeconds()),
    s: d.getSeconds(),
    SSS: padZero(d.getMilliseconds(), 3),
    A: d.getHours() < 12 ? 'AM' : 'PM',
    a: d.getHours() < 12 ? 'am' : 'pm',
  }

  return pattern.replace(/YYYY|YY|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|SSS|A|a/g, (match) => map[match] as string)
}

function padZero(num: number, width = 2): string {
  return String(num).padStart(width, '0')
}

/**
 * 日期加减
 */
export function addDate(date: DateLike, value: number, unit: DateUnit): Date {
  const d = createDate(date)
  const newDate = new Date(d.getTime())

  switch (unit) {
    case 'year':
      newDate.setFullYear(d.getFullYear() + value)
      break
    case 'month':
      newDate.setMonth(d.getMonth() + value)
      break
    case 'day':
      newDate.setDate(d.getDate() + value)
      break
    case 'hour':
      newDate.setHours(d.getHours() + value)
      break
    case 'minute':
      newDate.setMinutes(d.getMinutes() + value)
      break
    case 'second':
      newDate.setSeconds(d.getSeconds() + value)
      break
    case 'millisecond':
      newDate.setMilliseconds(d.getMilliseconds() + value)
      break
  }

  return newDate
}

/**
 * 设置日期字段
 */
export function setDate(date: DateLike, value: number, unit: DateUnit): Date {
  const d = createDate(date)
  const newDate = new Date(d.getTime())

  switch (unit) {
    case 'year':
      newDate.setFullYear(value)
      break
    case 'month':
      newDate.setMonth(value - 1)
      break
    case 'day':
      newDate.setDate(value)
      break
    case 'hour':
      newDate.setHours(value)
      break
    case 'minute':
      newDate.setMinutes(value)
      break
    case 'second':
      newDate.setSeconds(value)
      break
    case 'millisecond':
      newDate.setMilliseconds(value)
      break
  }

  return newDate
}

/**
 * 获取日期字段值
 */
export function getDate(date: DateLike, unit: DateUnit): number {
  const d = createDate(date)

  switch (unit) {
    case 'year':
      return d.getFullYear()
    case 'month':
      return d.getMonth() + 1
    case 'day':
      return d.getDate()
    case 'hour':
      return d.getHours()
    case 'minute':
      return d.getMinutes()
    case 'second':
      return d.getSeconds()
    case 'millisecond':
      return d.getMilliseconds()
    default:
      return 0
  }
}

/**
 * 开始时间计算
 */
export function startOf(date: DateLike, unit: DateUnit): Date {
  const d = createDate(date)
  const newDate = new Date(d.getTime())

  switch (unit) {
    case 'year':
      newDate.setMonth(0, 1)
      newDate.setHours(0, 0, 0, 0)
      break
    case 'month':
      newDate.setDate(1)
      newDate.setHours(0, 0, 0, 0)
      break
    case 'day':
      newDate.setHours(0, 0, 0, 0)
      break
    case 'hour':
      newDate.setMinutes(0, 0, 0)
      break
    case 'minute':
      newDate.setSeconds(0, 0)
      break
    case 'second':
      newDate.setMilliseconds(0)
      break
  }

  return newDate
}

/**
 * 结束时间计算
 */
export function endOf(date: DateLike, unit: DateUnit): Date {
  const d = createDate(date)
  const newDate = new Date(d.getTime())

  switch (unit) {
    case 'year':
      newDate.setMonth(11, 31)
      newDate.setHours(23, 59, 59, 999)
      break
    case 'month':
      newDate.setMonth(d.getMonth() + 1, 0) // 下个月的第 0 天 = 本月最后一天
      newDate.setHours(23, 59, 59, 999)
      break
    case 'day':
      newDate.setHours(23, 59, 59, 999)
      break
    case 'hour':
      newDate.setMinutes(59, 59, 999)
      break
    case 'minute':
      newDate.setSeconds(59, 999)
      break
    case 'second':
      newDate.setMilliseconds(999)
      break
  }

  return newDate
}

/**
 * 日期差异（毫秒）
 */
export function diffDate(a: DateLike, b: DateLike, unit: DateUnit = 'millisecond'): number {
  const da = createDate(a)
  const db = createDate(b)
  const ms = da.getTime() - db.getTime()

  switch (unit) {
    case 'year':
      return (da.getFullYear() - db.getFullYear())
    case 'month':
      return (da.getFullYear() - db.getFullYear()) * 12 + (da.getMonth() - db.getMonth())
    case 'day':
      return Math.trunc(ms / MS_PER_DAY)
    case 'hour':
      return Math.trunc(ms / (60 * 60 * 1000))
    case 'minute':
      return Math.trunc(ms / (60 * 1000))
    case 'second':
      return Math.trunc(ms / 1000)
    default:
      return ms
  }
}

/**
 * 判断是否在范围内
 */
export function isBetween(date: DateLike, start: DateLike, end: DateLike): boolean {
  const d = createDate(date).getTime()
  const s = createDate(start).getTime()
  const e = createDate(end).getTime()
  return d >= Math.min(s, e) && d <= Math.max(s, e)
}

/**
 * 判断两个日期是否相同（到指定精度）
 */
export function isSame(a: DateLike, b: DateLike, unit: DateUnit = 'millisecond'): boolean {
  if (unit === 'millisecond') {
    return createDate(a).getTime() === createDate(b).getTime()
  }
  return startOf(a, unit).getTime() === startOf(b, unit).getTime()
}

/**
 * 获取某月天数
 */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

/**
 * 判断是否闰年
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

/**
 * 获取星期几（0=周日, 6=周六）
 */
export function dayOfWeek(date: DateLike): number {
  return createDate(date).getDay()
}

/**
 * 相对时间（如"3 天前"）
 */
export function relativeTime(date: DateLike, reference: DateLike = new Date()): string {
  const diff = diffDate(reference, date, 'second')
  const absDiff = Math.abs(diff)
  const isFuture = diff < 0

  const suffix = isFuture ? '后' : '前'

  if (absDiff < 60) return `${absDiff} 秒${suffix}`
  if (absDiff < 3600) return `${Math.trunc(absDiff / 60)} 分钟${suffix}`
  if (absDiff < 86400) return `${Math.trunc(absDiff / 3600)} 小时${suffix}`
  if (absDiff < 2592000) return `${Math.trunc(absDiff / 86400)} 天${suffix}`
  if (absDiff < 31536000) return `${Math.trunc(absDiff / 2592000)} 个月${suffix}`
  return `${Math.trunc(absDiff / 31536000)} 年${suffix}`
}
