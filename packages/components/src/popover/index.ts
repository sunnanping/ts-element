import type { App } from 'vue'
import { Popover } from './Popover'

export { Popover }
export type { PopoverProps, PopoverPlacement, PopoverTrigger, PopoverEmits } from './Popover'

export function install(app: App) {
  app.component(Popover.name!, Popover)
}

export default { install }
