import type { App } from 'vue'
import { Tooltip } from './Tooltip'

export { Tooltip }
export type { TooltipProps, TooltipPlacement, TooltipTrigger } from './Tooltip'

export function install(app: App) {
  app.component(Tooltip.name!, Tooltip)
}

export default { install }
