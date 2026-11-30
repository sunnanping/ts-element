import type { App } from 'vue'
import { Button } from './Button'

export { Button }
export type { ButtonProps, ButtonType, ButtonSize, ButtonEmits } from './Button'

export function install(app: App) {
  app.component(Button.name!, Button)
}

export default { install }
