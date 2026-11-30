import type { App } from 'vue'
import { ResizeObserver, installResizeObserver as _installResizeObserver } from './ResizeObserver'

export { ResizeObserver }
export { ResizeObserver as TsResizeObserver }
export type { ResizeObserverProps } from './ResizeObserver'

export function installResizeObserver(app: App) {
  _installResizeObserver(app)
}

export function install(app: App) {
  _installResizeObserver(app)
}

export default { install }
