import type { App } from 'vue'
import { DatePickerPanel, installDatePickerPanel as _installDatePickerPanel } from './DatePickerPanel'

export { DatePickerPanel }
export { DatePickerPanel as TsDatePickerPanel }
export type { DatePickerPanelProps, DatePickerPanelEmits, DatePickerPanelMode } from './DatePickerPanel'

export function installDatePickerPanel(app: App) {
  _installDatePickerPanel(app)
}

export function install(app: App) {
  _installDatePickerPanel(app)
}

export default { install }
