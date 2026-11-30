import type { App } from 'vue'
import { ColorPicker, PRESET_COLORS } from './ColorPicker'

export { ColorPicker, PRESET_COLORS }
export type { ColorPickerProps, ColorPickerEmits, ColorPickerSize, ColorFormat } from './ColorPicker'

export function install(app: App) {
  app.component(ColorPicker.name!, ColorPicker)
}

export default { install }
