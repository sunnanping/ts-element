import type { App } from 'vue'
import { Empty } from './Empty'

export { Empty }
export type { EmptyProps } from './Empty'

export function install(app: App) {
  app.component(Empty.name!, Empty)
}

export default { install }
