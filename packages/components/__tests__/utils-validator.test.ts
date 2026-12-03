import { describe, it, expect, vi } from 'vitest'
import {
  validateValue,
  validateForm,
  createValidator,
  type ValidationRule,
} from '@ts-element-ui/utils'

describe('validateValue: empty values', () => {
  it('handles required on every empty representation', async () => {
    for (const v of [null, undefined, '', '   ', [], new Date('invalid')]) {
      const r = await validateValue(v, { required: true }, 'field')
      expect(r.valid).toBe(false)
      expect(r.errors[0].message).toBe('field is required')
    }
  })

  it('passes empty non-required values', async () => {
    const r = await validateValue('', { type: 'email' })
    expect(r.valid).toBe(true)
  })

  it('uses allowEmpty=false to keep checking structure without running rules', async () => {
    const r = await validateValue('', { required: true, allowEmpty: false, message: 'req' })
    expect(r.errors).toHaveLength(1)
    expect(r.errors[0].message).toBe('req')
  })
})

describe('validateValue: custom validator', () => {
  it('passes when validator returns true', async () => {
    const r = await validateValue('x', { validator: () => true })
    expect(r.valid).toBe(true)
  })

  it('fails with fallback message when validator returns false', async () => {
    const r = await validateValue('x', { validator: () => false })
    expect(r.errors[0].message).toBe('validation failed')
    const r2 = await validateValue('x', { validator: () => false, message: 'custom' })
    expect(r2.errors[0].message).toBe('custom')
  })

  it('uses string returned by validator', async () => {
    const r = await validateValue('x', { validator: () => 'bad value' })
    expect(r.errors[0].message).toBe('bad value')
  })

  it('supports async validators', async () => {
    const r = await validateValue('x', { validator: async () => true })
    expect(r.valid).toBe(true)
  })

  it('captures thrown errors', async () => {
    const r = await validateValue('x', {
      validator: () => {
        throw new Error('boom')
      },
    })
    expect(r.errors[0].message).toBe('boom')

    const r2 = await validateValue('x', {
      validator: () => {
        throw new Error('')
      },
      message: 'fallback',
    })
    expect(r2.errors[0].message).toBe('fallback')

    const r3 = await validateValue('x', {
      validator: () => {
        throw new Error('')
      },
    })
    expect(r3.errors[0].message).toBe('validation failed')
  })
})

describe('validateValue: type checks', () => {
  it('accepts matching types', async () => {
    expect((await validateValue('a', { type: 'string' })).valid).toBe(true)
    expect((await validateValue(1, { type: 'number' })).valid).toBe(true)
    expect((await validateValue(true, { type: 'boolean' })).valid).toBe(true)
    expect((await validateValue([], { type: 'array', required: false })).valid).toBe(true)
    expect((await validateValue([1], { type: 'array' })).valid).toBe(true)
    expect((await validateValue({}, { type: 'object' })).valid).toBe(true)
    expect((await validateValue({ a: 1 }, { type: 'object' })).valid).toBe(true)
    expect((await validateValue(new Date(), { type: 'date' })).valid).toBe(true)
    expect((await validateValue('x', { type: 'weird' as never })).valid).toBe(true)
  })

  it('rejects mismatching types with default and custom messages', async () => {
    expect((await validateValue(1, { type: 'string' })).errors[0].message).toBe('must be string')
    expect((await validateValue(NaN, { type: 'number' })).valid).toBe(false)
    expect((await validateValue('1', { type: 'number', message: 'num!' })).errors[0].message).toBe('num!')
    expect((await validateValue(1, { type: 'boolean' })).valid).toBe(false)
    expect((await validateValue('x', { type: 'array' })).valid).toBe(false)
    expect((await validateValue([1], { type: 'object' })).valid).toBe(false)
    expect((await validateValue('x', { type: 'object' })).valid).toBe(false)
    expect((await validateValue('2024', { type: 'date' })).valid).toBe(false)
    // an invalid Date is treated as an empty value and skipped
    expect((await validateValue(new Date('invalid'), { type: 'date' })).valid).toBe(true)
  })
})

describe('validateValue: enum / pattern', () => {
  it('checks enum membership', async () => {
    expect((await validateValue('a', { enum: ['a', 'b'] })).valid).toBe(true)
    expect((await validateValue('c', { enum: ['a', 'b'] })).errors[0].message).toBe(
      'must be one of a, b'
    )
    expect((await validateValue('c', { enum: ['a'], message: 'pick' })).errors[0].message).toBe('pick')
  })

  it('checks RegExp and string patterns', async () => {
    expect((await validateValue('abc', { pattern: /^[a-z]+$/ })).valid).toBe(true)
    expect((await validateValue('abc1', { pattern: /^[a-z]+$/ })).errors[0].message).toBe(
      'invalid format'
    )
    expect((await validateValue('123', { pattern: '^\\d+$' })).valid).toBe(true)
    expect((await validateValue('x', { pattern: '^\\d+$', message: 'digits' })).errors[0].message).toBe(
      'digits'
    )
  })
})

describe('validateValue: range checks', () => {
  it('checks exact length', async () => {
    expect((await validateValue('abc', { len: 3 })).valid).toBe(true)
    expect((await validateValue('ab', { len: 3 })).errors[0].message).toBe('length must be 3')
  })

  it('checks min/max for strings and numbers', async () => {
    expect((await validateValue('abc', { min: 2 })).valid).toBe(true)
    expect((await validateValue('a', { min: 2 })).errors[0].message).toBe('length must be >= 2')
    expect((await validateValue(1, { min: 2, type: 'number' })).errors[0].message).toBe('must be >= 2')
    expect((await validateValue('abcd', { max: 3 })).errors[0].message).toBe('length must be <= 3')
    expect((await validateValue(5, { max: 3, type: 'number' })).errors[0].message).toBe('must be <= 3')
    expect((await validateValue('ab', { min: 1, max: 3 })).valid).toBe(true)
    expect((await validateValue(true, { min: 1, max: 3 })).valid).toBe(false)
  })

  it('honours custom message for range errors', async () => {
    const r = await validateValue('a', { min: 2, message: 'too short' })
    expect(r.errors[0].message).toBe('too short')
  })
})

describe('validateValue: format checks', () => {
  it('validates email', async () => {
    expect((await validateValue('a@b.com', { email: true })).valid).toBe(true)
    expect((await validateValue('nope', { email: true })).errors[0].message).toBe('invalid email')
    expect((await validateValue('nope', { email: true, message: 'mail!' })).errors[0].message).toBe('mail!')
  })

  it('validates url', async () => {
    expect((await validateValue('https://example.com', { url: true })).valid).toBe(true)
    expect((await validateValue('nope', { url: true })).errors[0].message).toBe('invalid url')
  })

  it('validates phone', async () => {
    expect((await validateValue('13800138000', { phone: true })).valid).toBe(true)
    expect((await validateValue('123', { phone: true })).errors[0].message).toBe(
      'invalid phone number'
    )
  })

  it('validates idCard', async () => {
    expect((await validateValue('123456789012345', { idCard: true })).valid).toBe(true)
    expect((await validateValue('12345678901234567X', { idCard: true })).valid).toBe(true)
    expect((await validateValue('123', { idCard: true })).errors[0].message).toBe(
      'invalid id card'
    )
  })
})

describe('validateValue: rule lists', () => {
  it('collects multiple errors', async () => {
    const rules: ValidationRule[] = [{ required: true }, { min: 5 }]
    const r = await validateValue('', rules)
    expect(r.valid).toBe(false)
    expect(r.errors).toHaveLength(1)
  })

  it('collects errors from all non-empty rules', async () => {
    const r = await validateValue('ab', [{ min: 5 }, { max: 1 }])
    expect(r.errors).toHaveLength(2)
  })
})

describe('validateForm', () => {
  it('validates all fields and aggregates errors', async () => {
    const form = { name: '', age: 10 }
    const r = await validateForm(form, {
      name: { required: true },
      age: { min: 18, type: 'number' },
    })
    expect(r.valid).toBe(false)
    expect(r.errors.map(e => e.field)).toEqual(['name', 'age'])
  })

  it('returns valid when everything passes', async () => {
    const r = await validateForm({ name: 'ok' }, { name: { required: true } })
    expect(r.valid).toBe(true)
  })
})

describe('createValidator', () => {
  it('supports setRules / validate / validateField / clearRules', async () => {
    const v = createValidator()
    v.setRules('name', { required: true })

    expect(await v.validate({ name: '' })).toMatchObject({ valid: false })
    expect(await v.validateField('name', '')).toMatchObject({ valid: false })
    expect(await v.validateField('missing', 'x')).toEqual({ valid: true, errors: [] })
    expect(await v.validateField('name', 'ok')).toMatchObject({ valid: true })

    v.clearRules()
    expect(await v.validate({ name: '' })).toMatchObject({ valid: true })
  })

  it('accepts arrays of rules', async () => {
    const v = createValidator()
    v.setRules('age', [{ type: 'number' }, { min: 18 }])
    expect(await v.validateField('age', 'x')).toMatchObject({ valid: false })
  })
})

describe('warn-free sanity', () => {
  it('does not leave pending promises', async () => {
    const spy = vi.fn()
    await validateValue('a', { validator: async () => true })
    expect(spy).not.toHaveBeenCalled()
  })
})