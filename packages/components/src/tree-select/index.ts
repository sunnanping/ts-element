import type { App } from 'vue'
import { TreeSelect } from './TreeSelect'

export { TreeSelect }
export type {
  TreeSelectProps,
  TreeSelectEmits,
  TreeSelectNodeData,
  TreeSelectPropsConfig,
} from './TreeSelect'

export function install(app: App) {
  app.component(TreeSelect.name!, TreeSelect)
}

export default { install }
