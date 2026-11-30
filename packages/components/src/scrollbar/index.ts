import type { App } from 'vue'
import { Scrollbar } from './Scrollbar'

export { Scrollbar }
export type { ScrollbarProps } from './Scrollbar'

export function install(app: App) {
  app.component(Scrollbar.name!, Scrollbar)
}

export default { install }
