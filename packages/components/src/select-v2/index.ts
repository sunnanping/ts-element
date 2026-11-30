import type { App } from 'vue'
import { SelectV2 } from './SelectV2'

export { SelectV2 }
export type { SelectV2Props, SelectV2Emits } from './SelectV2'

export function install(app: App) {
  app.component(SelectV2.name!, SelectV2)
}

export default { install }
