import type { App } from 'vue'
import { Collapse, CollapseItem } from './Collapse'

export { Collapse, CollapseItem }
export type { CollapseProps, CollapseEmits, CollapseItemProps, CollapseContext } from './Collapse'

export function install(app: App) {
  app.component(Collapse.name!, Collapse)
  app.component(CollapseItem.name!, CollapseItem)
}

export default { install }
