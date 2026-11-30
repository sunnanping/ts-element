/**
 * 自研校验引擎 - 替代 async-validator
 * 支持 Element Plus 所有内置校验规则
 * 设计目标：轻量、类型安全、支持异步校验
 */

export type ValidatorType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'array'
  | 'object'
  | 'date'

export interface ValidationRule {
  /** 类型 */
  type?: ValidatorType
  /** 是否必填 */
  required?: boolean
  /** 最小长度 / 最小值 */
  min?: number
  /** 最大长度 / 最大值 */
  max?: number
  /** 长度（精确匹配） */
  len?: number
  /** 正则匹配 */
  pattern?: RegExp | string
  /** 枚举值 */
  enum?: unknown[]
  /** 邮箱 */
  email?: boolean
  /** URL */
  url?: boolean
  /** 手机号（CN） */
  phone?: boolean
  /** 身份证号（CN） */
  idCard?: boolean
  /** 错误提示 */
  message?: string
  /** 触发时机 */
  trigger?: 'blur' | 'change' | ['blur', 'change']
  /** 自定义校验函数 */
  validator?: (rule: ValidationRule, value: unknown) => boolean | string | Promise<boolean | string>
  /** 是否允许空值通过（空值不校验其他规则） */
  allowEmpty?: boolean
  /** 子项校验（数组/对象） */
  fields?: Record<string, ValidationRule | ValidationRule[]>
  /** 子项校验规则（数组元素） */
  defaultField?: ValidationRule
}

export interface ValidationError {
  field: string
  message: string
  value: unknown
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const URL_REGEX = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/
const PHONE_REGEX = /^1[3-9]\d{9}$/
const ID_CARD_REGEX = /(^\d{15}$)|(^\d{17}(\d|X|x)$)/

/**
 * 校验单个值
 */
export async function validateValue(
  value: unknown,
  rules: ValidationRule | ValidationRule[],
  field = ''
): Promise<ValidationResult> {
  const ruleList = Array.isArray(rules) ? rules : [rules]
  const errors: ValidationError[] = []

  for (const rule of ruleList) {
    // 空值处理
    if (isEmptyValue(value)) {
      if (rule.required) {
        errors.push({
          field,
          value,
          message: rule.message ?? `${field} is required`,
        })
      }
      // allowEmpty = true 时跳过其他校验
      if (rule.allowEmpty !== false) continue
    } else {
      const error = await runRule(value, rule)
      if (error) {
        errors.push({ field, value, message: error })
      }
    }
  }

  return { valid: errors.length === 0, errors }
}

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  if (value instanceof Date) return isNaN(value.getTime())
  return false
}

async function runRule(value: unknown, rule: ValidationRule): Promise<string | null> {
  // 自定义校验函数优先
  if (rule.validator) {
    try {
      const result = await rule.validator(rule, value)
      if (result === false) return rule.message ?? 'validation failed'
      if (typeof result === 'string') return result
      return null
    } catch (e) {
      return (e as Error).message || rule.message || 'validation failed'
    }
  }

  // 类型检查
  if (rule.type && !checkType(value, rule.type)) {
    return rule.message ?? `must be ${rule.type}`
  }

  // 枚举检查
  if (rule.enum && !rule.enum.includes(value)) {
    return rule.message ?? `must be one of ${rule.enum.join(', ')}`
  }

  // 正则检查
  if (rule.pattern) {
    const regex = rule.pattern instanceof RegExp
      ? rule.pattern
      : new RegExp(rule.pattern)
    if (!regex.test(String(value))) {
      return rule.message ?? 'invalid format'
    }
  }

  // 长度/范围检查
  if (rule.min !== undefined || rule.max !== undefined || rule.len !== undefined) {
    const checkError = checkRange(value, rule)
    if (checkError) return rule.message ?? checkError
  }

  // 格式检查
  if (rule.email && !EMAIL_REGEX.test(String(value))) {
    return rule.message ?? 'invalid email'
  }
  if (rule.url && !URL_REGEX.test(String(value))) {
    return rule.message ?? 'invalid url'
  }
  if (rule.phone && !PHONE_REGEX.test(String(value))) {
    return rule.message ?? 'invalid phone number'
  }
  if (rule.idCard && !ID_CARD_REGEX.test(String(value))) {
    return rule.message ?? 'invalid id card'
  }

  return null
}

function checkType(value: unknown, type: ValidatorType): boolean {
  switch (type) {
    case 'string':
      return typeof value === 'string'
    case 'number':
      return typeof value === 'number' && !isNaN(value)
    case 'boolean':
      return typeof value === 'boolean'
    case 'array':
      return Array.isArray(value)
    case 'object':
      return typeof value === 'object' && value !== null && !Array.isArray(value)
    case 'date':
      return value instanceof Date && !isNaN(value.getTime())
    default:
      return true
  }
}

function getLength(value: unknown): number {
  if (typeof value === 'string' || Array.isArray(value)) {
    return value.length
  }
  if (typeof value === 'number') return value
  return 0
}

function checkRange(value: unknown, rule: ValidationRule): string | null {
  const len = getLength(value)

  if (rule.len !== undefined && len !== rule.len) {
    return `length must be ${rule.len}`
  }

  if (rule.min !== undefined && len < rule.min) {
    return rule.type === 'number'
      ? `must be >= ${rule.min}`
      : `length must be >= ${rule.min}`
  }

  if (rule.max !== undefined && len > rule.max) {
    return rule.type === 'number'
      ? `must be <= ${rule.max}`
      : `length must be <= ${rule.max}`
  }

  return null
}

/**
 * 校验整个表单对象
 */
export async function validateForm(
  form: Record<string, unknown>,
  rules: Record<string, ValidationRule | ValidationRule[]>
): Promise<ValidationResult> {
  const allErrors: ValidationError[] = []

  for (const field in rules) {
    const value = form[field]
    const result = await validateValue(value, rules[field], field)
    allErrors.push(...result.errors)
  }

  return { valid: allErrors.length === 0, errors: allErrors }
}

/**
 * 创建一个校验器实例（支持动态规则更新）
 */
export function createValidator() {
  const rules: Record<string, ValidationRule | ValidationRule[]> = {}

  return {
    setRules(field: string, rule: ValidationRule | ValidationRule[]) {
      rules[field] = rule
    },
    async validate(form: Record<string, unknown>) {
      return validateForm(form, rules)
    },
    async validateField(field: string, value: unknown) {
      if (!rules[field]) return { valid: true, errors: [] }
      return validateValue(value, rules[field], field)
    },
    clearRules() {
      Object.keys(rules).forEach(k => delete rules[k])
    },
  }
}
