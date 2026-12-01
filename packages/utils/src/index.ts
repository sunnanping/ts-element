/**
 * TSElement 自研工具库入口
 * 提供 lodash-es / dayjs / async-validator / @floating-ui / @ctrl/tinycolor / @tanstack 的替代实现
 */

// lodash-es 替代
export * from './lodash'

// 定位引擎 - @floating-ui/dom 替代
export { computePosition, createAutoUpdate, getScrollParent } from './position'
export type { PositionOptions, PositionResult, Placement } from './position'

// 日期工具 - dayjs 替代
export {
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
} from './date'
export type { DateLike, DateUnit } from './date'

// 校验引擎 - async-validator 替代
export { validateValue, validateForm, createValidator } from './validator'
export type {
  ValidationRule,
  ValidationError,
  ValidationResult,
  ValidatorType,
} from './validator'

// 颜色工具 - @ctrl/tinycolor 替代
export { Color, generateThemePalette } from './color'
export type { RGB, HSL, HSV } from './color'

// 虚拟滚动 - @tanstack/virtual-core 替代
export { createVirtual, createFixedVirtual } from './virtual'
export type { VirtualOptions, VirtualResult } from './virtual'

// SSR-safe 环境工具
export { isClient, isServer, onClient } from './env'

// DOM 工具
export * from './dom'
