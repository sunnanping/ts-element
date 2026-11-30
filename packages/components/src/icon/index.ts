import type { App } from 'vue'
import { Icon, registerIcons, getIcon } from './Icon'

export { Icon, registerIcons, getIcon }
export type { IconProps } from './Icon'

export function install(app: App) {
  app.component(Icon.name!, Icon)
}

export default { install }
