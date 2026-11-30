import type { App } from 'vue'
import { Dropdown, DropdownMenu, DropdownItem } from './Dropdown'

export { Dropdown, DropdownMenu, DropdownItem }
export type {
  DropdownProps,
  DropdownEmits,
  DropdownTrigger,
  DropdownPlacement,
  DropdownCommand,
} from './Dropdown'

export function install(app: App) {
  app.component(Dropdown.name!, Dropdown)
  app.component(DropdownMenu.name!, DropdownMenu)
  app.component(DropdownItem.name!, DropdownItem)
}

export default { install }
