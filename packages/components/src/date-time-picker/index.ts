import type { App } from 'vue'
import { DateTimePicker, installDateTimePicker } from './DateTimePicker'

export { DateTimePicker, installDateTimePicker }
export type { DateTimePickerProps, DateTimePickerEmits } from './DateTimePicker'

export function install(app: App) {
  installDateTimePicker(app)
}

export default { install }
