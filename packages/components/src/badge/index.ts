import type { App } from 'vue'
import { Badge } from './Badge'

export { Badge }
export type { BadgeProps, BadgeType } from './Badge'

export function install(app: App) {
  app.component(Badge.name!, Badge)
}

export default { install }
