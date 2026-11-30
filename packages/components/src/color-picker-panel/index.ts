import type { App } from 'vue'
import {
  ColorPickerPanel,
  PANEL_PRESET_COLORS,
  installColorPickerPanel as _installColorPickerPanel,
} from './ColorPickerPanel'

export { ColorPickerPanel, PANEL_PRESET_COLORS }
export { ColorPickerPanel as TsColorPickerPanel }
export type { ColorPickerPanelProps, ColorPickerPanelEmits } from './ColorPickerPanel'

export function installColorPickerPanel(app: App) {
  _installColorPickerPanel(app)
}

export function install(app: App) {
  _installColorPickerPanel(app)
}

export default { install }
