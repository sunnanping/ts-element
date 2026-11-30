import type { App } from 'vue'
import { TimePicker } from './TimePicker'

export { TimePicker }
export type { TimePickerProps, TimePickerEmits } from './TimePicker'

export function install(app: App) {
  app.component(TimePicker.name!, TimePicker)
}

export default { install }
