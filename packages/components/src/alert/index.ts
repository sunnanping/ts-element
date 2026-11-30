import type { App } from 'vue'
import { Alert } from './Alert'

export { Alert }
export type { AlertProps, AlertType, AlertEmits } from './Alert'

export function install(app: App) {
  app.component(Alert.name!, Alert)
}

export default { install }
