import type { App } from 'vue'
import { Input } from './Input'

export { Input }
export type { InputProps, InputType, InputSize, InputEmits } from './Input'

export function install(app: App) {
  app.component(Input.name!, Input)
}

export default { install }
