import type { App } from 'vue'
import { Menu, MenuItem, SubMenu, installMenu } from './Menu'

export { Menu, MenuItem, SubMenu, installMenu }
export type { MenuProps, MenuMode, MenuContext, MenuEmits } from './Menu'
export type { MenuItemProps } from './Menu'
export type { SubMenuProps } from './Menu'

export function install(app: App) {
  app.component(Menu.name!, Menu)
  app.component(MenuItem.name!, MenuItem)
  app.component(SubMenu.name!, SubMenu)
}

export default { install }
