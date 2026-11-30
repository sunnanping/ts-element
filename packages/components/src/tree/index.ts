import type { App } from 'vue'
import { Tree, TreeItem } from './Tree'

export { Tree, TreeItem }
export type {
  TreeProps,
  TreeNodeData,
  TreePropsConfig,
  TreeEmits,
  TreeContext,
} from './Tree'

export function install(app: App) {
  app.component(Tree.name!, Tree)
  app.component(TreeItem.name!, TreeItem)
}

export default { install }
