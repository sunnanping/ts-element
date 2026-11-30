import type { App } from 'vue'
import { Space } from './Space'

export { Space }
export type { SpaceProps, SpaceDirection, SpaceSize, SpaceAlignment } from './Space'

export function install(app: App) {
  app.component(Space.name!, Space)
}

export default { install }
