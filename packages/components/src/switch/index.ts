import type { App } from 'vue'
import { Switch } from './Switch'

export { Switch }
export type { SwitchProps } from './Switch'

export function install(app: App) {
  app.component(Switch.name!, Switch)
}

export default { install }
