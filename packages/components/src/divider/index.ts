import type { App } from 'vue'
import { Divider } from './Divider'

export { Divider }
export type { DividerProps, DividerDirection, DividerContentPosition } from './Divider'

export function install(app: App) {
  app.component(Divider.name!, Divider)
}

export default { install }
