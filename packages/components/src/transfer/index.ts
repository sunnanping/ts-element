import type { App } from 'vue'
import { Transfer } from './Transfer'

export { Transfer }
export type { TransferProps, TransferEmits, TransferItem, TransferTargetOrder } from './Transfer'

export function install(app: App) {
  app.component(Transfer.name!, Transfer)
}

export default { install }
