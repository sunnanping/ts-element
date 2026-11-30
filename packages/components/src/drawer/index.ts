import type { App } from 'vue'
import { Drawer } from './Drawer'

export { Drawer }
export type { DrawerProps, DrawerEmits, DrawerDirection, DrawerSize } from './Drawer'

export function install(app: App) {
  app.component(Drawer.name!, Drawer)
}

export default { install }
