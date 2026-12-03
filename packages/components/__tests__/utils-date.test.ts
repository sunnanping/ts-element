import { describe, it, expect } from 'vitest'
import {
  createDate,
  isValidDate,
  formatDate,
  addDate,
  setDate,
  getDate,
  startOf,
  endOf,
  diffDate,
  isBetween,
  isSame,
  daysInMonth,
  isLeapYear,
  dayOfWeek,
  relativeTime,
} from '@ts-element-ui/utils'

describe('date: createDate / isValidDate', () => {
  it('returns now for empty input', () => {
    expect(createDate()).toBeInstanceOf(Date)
    expect(createDate(null)).toBeInstanceOf(Date)
  })

  it('clones Date instances', () => {
    const d = new Date(2020, 0, 2)
    const cloned = createDate(d)
    expect(cloned.getTime()).toBe(d.getTime())
    expect(cloned).not.toBe(d)
  })

  it('accepts timestamps', () => {
    const ms = new Date(2021, 5, 6).getTime()
    expect(createDate(ms).getTime()).toBe(ms)
  })

  it('accepts parseable strings', () => {
    expect(createDate('2020-01-02T03:04:05').getFullYear()).toBe(2020)
  })

  it('accepts loose YYYY-MM-DD strings that Date.parse rejects', () => {
    const d = createDate('2024-13-45')
    expect(d.getFullYear()).toBe(2025)
    expect(isValidDate('2024-13-45')).toBe(true)
  })

  it('falls back to now for garbage strings', () => {
    expect(createDate('not-a-date')).toBeInstanceOf(Date)
  })

  it('isValidDate handles invalid values', () => {
    expect(isValidDate(undefined)).toBe(false)
    expect(isValidDate(new Date('invalid'))).toBe(false)
    expect(isValidDate(new Date())).toBe(true)
    expect(isValidDate(Infinity)).toBe(false)
  })
})

describe('date: formatDate', () => {
  const d = new Date(2023, 4, 6, 7, 8, 9, 12)

  it('formats the default pattern', () => {
    expect(formatDate(d)).toBe('2023-05-06')
  })

  it('supports every token', () => {
    const pattern = 'YYYY|YY|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|SSS|A|a'
    expect(formatDate(d, pattern)).toBe(
      '2023|23|05|5|06|6|07|7|07|7|08|8|09|9|012|AM|am'
    )
  })

  it('formats PM hours', () => {
    expect(formatDate(new Date(2023, 0, 1, 15, 0, 0), 'A|a|hh|h')).toBe('PM|pm|03|3')
  })

  it('returns empty string for invalid date objects', () => {
    expect(formatDate(Infinity)).toBe('')
  })
})

describe('date: addDate', () => {
  const base = new Date(2024, 0, 15, 10, 20, 30, 400)

  it('adds every unit', () => {
    expect(addDate(base, 1, 'year').getFullYear()).toBe(2025)
    expect(addDate(base, 1, 'month').getMonth()).toBe(1)
    expect(addDate(base, 1, 'day').getDate()).toBe(16)
    expect(addDate(base, 1, 'hour').getHours()).toBe(11)
    expect(addDate(base, 1, 'minute').getMinutes()).toBe(21)
    expect(addDate(base, 1, 'second').getSeconds()).toBe(31)
    expect(addDate(base, 1, 'millisecond').getMilliseconds()).toBe(401)
    expect(addDate(base, 0, 'unknown' as never).getTime()).toBe(base.getTime())
  })
})

describe('date: setDate', () => {
  const base = new Date(2024, 0, 15, 10, 20, 30, 400)

  it('sets every unit', () => {
    expect(setDate(base, 2020, 'year').getFullYear()).toBe(2020)
    expect(setDate(base, 3, 'month').getMonth()).toBe(2)
    expect(setDate(base, 5, 'day').getDate()).toBe(5)
    expect(setDate(base, 5, 'hour').getHours()).toBe(5)
    expect(setDate(base, 5, 'minute').getMinutes()).toBe(5)
    expect(setDate(base, 5, 'second').getSeconds()).toBe(5)
    expect(setDate(base, 500, 'millisecond').getMilliseconds()).toBe(500)
    expect(setDate(base, 0, 'unknown' as never).getTime()).toBe(base.getTime())
  })
})

describe('date: getDate', () => {
  const base = new Date(2024, 0, 15, 10, 20, 30, 400)

  it('reads every unit', () => {
    expect(getDate(base, 'year')).toBe(2024)
    expect(getDate(base, 'month')).toBe(1)
    expect(getDate(base, 'day')).toBe(15)
    expect(getDate(base, 'hour')).toBe(10)
    expect(getDate(base, 'minute')).toBe(20)
    expect(getDate(base, 'second')).toBe(30)
    expect(getDate(base, 'millisecond')).toBe(400)
    expect(getDate(base, 'unknown' as never)).toBe(0)
  })
})

describe('date: startOf / endOf', () => {
  const base = new Date(2024, 4, 15, 10, 20, 30, 400)

  it('startOf every unit', () => {
    expect(startOf(base, 'year').getMonth()).toBe(0)
    expect(startOf(base, 'month').getDate()).toBe(1)
    expect(startOf(base, 'day').getHours()).toBe(0)
    expect(startOf(base, 'hour').getMinutes()).toBe(0)
    expect(startOf(base, 'minute').getSeconds()).toBe(0)
    expect(startOf(base, 'second').getMilliseconds()).toBe(0)
    expect(startOf(base, 'unknown' as never).getTime()).toBe(base.getTime())
  })

  it('endOf every unit', () => {
    expect(endOf(base, 'year').getMonth()).toBe(11)
    expect(endOf(base, 'month').getDate()).toBe(31)
    expect(endOf(base, 'day').getHours()).toBe(23)
    expect(endOf(base, 'hour').getMinutes()).toBe(59)
    expect(endOf(base, 'minute').getSeconds()).toBe(59)
    expect(endOf(base, 'second').getMilliseconds()).toBe(999)
    expect(endOf(base, 'unknown' as never).getTime()).toBe(base.getTime())
  })
})

describe('date: diffDate', () => {
  const a = new Date(2024, 5, 15, 12, 0, 0)
  const b = new Date(2023, 2, 10, 6, 0, 0)

  it('computes differences in every unit', () => {
    expect(diffDate(a, b, 'year')).toBe(1)
    expect(diffDate(a, b, 'month')).toBe(15)
    expect(diffDate(a, b, 'day')).toBe(463)
    expect(diffDate(a, b, 'hour')).toBe(11118)
    expect(diffDate(a, b, 'minute')).toBe(667080)
    expect(diffDate(a, b, 'second')).toBe(40024800)
    expect(diffDate(a, b)).toBe(40024800000)
  })
})

describe('date: comparisons', () => {
  it('isBetween works with reversed bounds', () => {
    expect(isBetween('2024-01-05', '2024-01-01', '2024-01-10')).toBe(true)
    expect(isBetween('2024-01-05', '2024-01-10', '2024-01-01')).toBe(true)
    expect(isBetween('2024-01-15', '2024-01-01', '2024-01-10')).toBe(false)
  })

  it('isSame supports millisecond and coarser units', () => {
    expect(isSame('2024-01-01 10:00:00', '2024-01-01 10:00:00')).toBe(true)
    expect(isSame('2024-01-01 10:00:00', '2024-01-01 11:00:00')).toBe(false)
    expect(isSame('2024-01-01', '2024-01-31', 'month')).toBe(true)
    expect(isSame('2024-01-01', '2024-02-01', 'month')).toBe(false)
  })

  it('daysInMonth / isLeapYear / dayOfWeek', () => {
    expect(daysInMonth(2024, 2)).toBe(29)
    expect(isLeapYear(2024)).toBe(true)
    expect(isLeapYear(1900)).toBe(false)
    expect(isLeapYear(2000)).toBe(true)
    expect(dayOfWeek('2024-01-07')).toBe(0)
  })
})

describe('date: relativeTime', () => {
  const now = new Date(2024, 0, 1, 12, 0, 0)

  it('formats past and future distances', () => {
    expect(relativeTime(new Date(now.getTime() - 10 * 1000), now)).toBe('10 秒前')
    expect(relativeTime(new Date(now.getTime() - 5 * 60 * 1000), now)).toBe('5 分钟前')
    expect(relativeTime(new Date(now.getTime() - 3 * 3600 * 1000), now)).toBe('3 小时前')
    expect(relativeTime(new Date(now.getTime() - 2 * 86400 * 1000), now)).toBe('2 天前')
    expect(relativeTime(new Date(now.getTime() - 60 * 86400 * 1000), now)).toBe('2 个月前')
    expect(relativeTime(new Date(now.getTime() - 800 * 86400 * 1000), now)).toBe('2 年前')
  })

  it('formats future distances', () => {
    expect(relativeTime(new Date(now.getTime() + 10 * 1000), now)).toBe('10 秒后')
  })

  it('defaults reference to now', () => {
    expect(typeof relativeTime(new Date())).toBe('string')
  })
})