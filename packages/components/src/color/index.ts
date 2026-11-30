import type { App } from 'vue'
import { Color, installColor as _installColor } from './Color'

export { Color }
export { Color as TsColor }
export type { ColorProps, ColorEmits } from './Color'

export function installColor(app: App) {
  _installColor(app)
}

export function install(app: App) {
  _installColor(app)
}

export default { install }
