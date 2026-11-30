import type { App } from 'vue'
import { TableV2 } from './TableV2'

export { TableV2 }
export type { TableV2Props } from './TableV2'

export function install(app: App) {
  app.component(TableV2.name!, TableV2)
}

export default { install }
