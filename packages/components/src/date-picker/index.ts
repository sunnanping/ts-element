import type { App } from 'vue'
import { DatePicker } from './DatePicker'

export { DatePicker }
export type {
  DatePickerProps,
  DatePickerEmits,
  DatePickerType,
  DatePickerShortcut,
} from './DatePicker'

export function install(app: App) {
  app.component(DatePicker.name!, DatePicker)
}

export default { install }
