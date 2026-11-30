import type { App } from 'vue'
import { Select } from './Select'

export { Select }
export type { SelectProps, SelectOption, SelectSize, SelectEmits } from './Select'

export function install(app: App) {
  app.component(Select.name!, Select)
}

export default { install }
