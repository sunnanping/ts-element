import type { App } from 'vue'
import { Checkbox, CheckboxGroup } from './Checkbox'

export { Checkbox, CheckboxGroup }
export type { CheckboxProps, CheckboxSize } from './Checkbox'

export function install(app: App) {
  app.component(Checkbox.name!, Checkbox)
  app.component(CheckboxGroup.name!, CheckboxGroup)
}

export default { install }
