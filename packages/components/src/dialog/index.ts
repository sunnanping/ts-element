import type { App } from 'vue'
import { Dialog } from './Dialog'

export { Dialog }
export type { DialogProps, DialogEmits, DialogSize } from './Dialog'

export function install(app: App) {
  app.component(Dialog.name!, Dialog)
}

export default { install }
