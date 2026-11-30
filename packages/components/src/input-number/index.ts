import type { App } from 'vue'
import { InputNumber } from './InputNumber'

export { InputNumber }
export type { InputNumberProps, InputNumberEmits, InputNumberSize, InputNumberControlsPosition } from './InputNumber'

export function install(app: App) {
  app.component(InputNumber.name!, InputNumber)
}

export default { install }
