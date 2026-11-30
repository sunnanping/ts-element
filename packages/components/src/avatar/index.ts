import type { App } from 'vue'
import { Avatar } from './Avatar'

export { Avatar }
export type { AvatarProps, AvatarShape, AvatarSize } from './Avatar'

export function install(app: App) {
  app.component(Avatar.name!, Avatar)
}

export default { install }
