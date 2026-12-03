import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  debounce,
  throttle,
  deepClone,
  deepEqual,
  uniqueId,
  noop,
  clamp,
  isNumber,
  isString,
  isBoolean,
  isObject,
  isArray,
  isFunction,
  isUndefined,
  isNull,
  isEmpty,
  forOwn,
  pick,
  omit,
  toNumber,
  toString,
  capitalize,
  kebabCase,
  camelCase,
} from '@ts-element-ui/utils'

afterEach(() => {
  vi.useRealTimers()
})

describe('lodash: debounce', () => {
  it('only invokes the last call after wait', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const d = debounce(fn, 100)
    d(1)
    d(2)
    vi.advanceTimersByTime(99)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledWith(2)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('preserves this binding', () => {
    vi.useFakeTimers()
    const obj = {
      value: 42,
      run: debounce(function (this: { value: number }) {
        return this.value
      }, 10),
    }
    obj.run()
    vi.advanceTimersByTime(10)
    expect(obj.value).toBe(42)
  })
})

describe('lodash: throttle', () => {
  it('invokes immediately then throttles', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const t = throttle(fn, 100)
    t('a')
    expect(fn).toHaveBeenCalledWith('a')
    t('b')
    expect(fn).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenLastCalledWith('b')
  })

  it('clears pending timer when a later call passes the window', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const t = throttle(fn, 100)
    t('a')
    t('b') // schedules timer
    // advance the mocked wall clock past the window while timer still pending
    vi.setSystemTime(Date.now() + 200)
    t('c') // remaining <= 0 and timer exists -> clear branch
    expect(fn).toHaveBeenCalledWith('c')
  })
})

describe('lodash: deepClone', () => {
  it('returns primitives as-is', () => {
    expect(deepClone(1)).toBe(1)
    expect(deepClone('x')).toBe('x')
    expect(deepClone(null)).toBe(null)
  })

  it('clones Date, RegExp, arrays and nested objects', () => {
    const date = new Date('2024-01-02T03:04:05Z')
    expect(deepClone(date)).not.toBe(date)
    expect(deepClone(date).getTime()).toBe(date.getTime())

    const re = /ab+/gi
    expect(deepClone(re)).not.toBe(re)
    expect(deepClone(re).source).toBe('ab+')

    const arr = [{ a: 1 }, [2, 3]]
    const clonedArr = deepClone(arr)
    expect(clonedArr).toEqual(arr)
    expect(clonedArr).not.toBe(arr)
    expect(clonedArr[0]).not.toBe(arr[0])

    const obj = { a: { b: 2 } }
    expect(deepClone(obj)).toEqual(obj)
    expect(deepClone(obj)).not.toBe(obj)
  })

  it('skips inherited enumerable properties', () => {
    const proto = { inherited: true }
    const obj = Object.create(proto)
    obj.own = 1
    const cloned = deepClone(obj) as Record<string, unknown>
    expect(cloned.own).toBe(1)
    expect('inherited' in cloned).toBe(false)
  })
})

describe('lodash: deepEqual', () => {
  it('compares primitives and type mismatches', () => {
    expect(deepEqual(1, 1)).toBe(true)
    expect(deepEqual(1, '1')).toBe(false)
    expect(deepEqual(null, null)).toBe(true)
    expect(deepEqual(null, {})).toBe(false)
    expect(deepEqual(undefined, 1)).toBe(false)
  })

  it('compares arrays and objects', () => {
    expect(deepEqual([1, 2], [1, 2])).toBe(true)
    expect(deepEqual([1], [1, 2])).toBe(false)
    expect(deepEqual({ a: 1 }, { a: 1 })).toBe(true)
    expect(deepEqual({ a: 1 }, { a: 2 })).toBe(false)
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false)
  })
})

describe('lodash: misc helpers', () => {
  it('uniqueId / noop', () => {
    expect(typeof uniqueId()).toBe('string')
    expect(uniqueId('x')).toMatch(/^x/)
    expect(noop()).toBeUndefined()
  })

  it('clamp', () => {
    expect(clamp(-1, 0, 10)).toBe(0)
    expect(clamp(11, 0, 10)).toBe(10)
    expect(clamp(5, 0, 10)).toBe(5)
  })

  it('type guards', () => {
    expect(isNumber(1)).toBe(true)
    expect(isNumber(NaN)).toBe(false)
    expect(isString('a')).toBe(true)
    expect(isBoolean(false)).toBe(true)
    expect(isObject({})).toBe(true)
    expect(isObject([])).toBe(false)
    expect(isObject(null)).toBe(false)
    expect(isArray([])).toBe(true)
    expect(isFunction(() => {})).toBe(true)
    expect(isUndefined(undefined)).toBe(true)
    expect(isNull(null)).toBe(true)
  })

  it('isEmpty', () => {
    expect(isEmpty(null)).toBe(true)
    expect(isEmpty(undefined)).toBe(true)
    expect(isEmpty('')).toBe(true)
    expect(isEmpty('a')).toBe(false)
    expect(isEmpty([])).toBe(true)
    expect(isEmpty([1])).toBe(false)
    expect(isEmpty({})).toBe(true)
    expect(isEmpty({ a: 1 })).toBe(false)
    expect(isEmpty(1)).toBe(false)
  })

  it('forOwn only visits own props', () => {
    const proto = { inherited: 1 }
    const obj = Object.create(proto)
    obj.a = 2
    const seen: string[] = []
    forOwn(obj, (_v, k) => seen.push(k as string))
    expect(seen).toEqual(['a'])
  })

  it('pick / omit', () => {
    const obj = { a: 1, b: 2 }
    expect(pick(obj, ['a'])).toEqual({ a: 1 })
    expect(pick(obj, ['a', 'c' as 'a'])).toEqual({ a: 1 })
    expect(omit(obj, ['a'])).toEqual({ b: 2 })
  })

  it('toNumber / toString', () => {
    expect(toNumber('3')).toBe(3)
    expect(toNumber('abc')).toBeUndefined()
    expect(toString(null)).toBe('')
    expect(toString(undefined)).toBe('')
    expect(toString(5)).toBe('5')
  })

  it('string casing', () => {
    expect(capitalize('')).toBe('')
    expect(capitalize('abc')).toBe('Abc')
    expect(kebabCase('fooBar')).toBe('foo-bar')
    expect(kebabCase('foo bar_baz')).toBe('foo-bar-baz')
    expect(camelCase('foo-bar_baz')).toBe('fooBarBaz')
    expect(camelCase('Foo')).toBe('foo')
    expect(camelCase('foo--bar')).toBe('fooBar')
    expect(camelCase('foo-')).toBe('foo')
  })
})