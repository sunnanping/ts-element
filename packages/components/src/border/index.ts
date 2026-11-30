import type { App } from 'vue'
import { Border, installBorder as _installBorder } from './Border'

export { Border }
export { Border as TsBorder }
export type { BorderProps, BorderEmits, BorderDirection, BorderLineStyle } from './Border'

export function installBorder(app: App) {
  _installBorder(app)
}

export function install(app: App) {
  _installBorder(app)
}

export default { install }
