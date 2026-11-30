import type { App } from 'vue'
import { TreeV2 } from './TreeV2'

export { TreeV2 }
export type { TreeV2Props, TreeV2Emits, TreeV2NodeRow } from './TreeV2'

export function install(app: App) {
  app.component(TreeV2.name!, TreeV2)
}

export default { install }
