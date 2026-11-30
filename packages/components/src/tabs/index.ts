import type { App } from 'vue'
import { Tabs, TabPane } from './Tabs'

export { Tabs, TabPane }
export type {
  TabsProps,
  TabsEmits,
  TabsType,
  TabPaneContext,
} from './Tabs'

export function install(app: App) {
  app.component(Tabs.name!, Tabs)
  app.component(TabPane.name!, TabPane)
}

export default { install }
