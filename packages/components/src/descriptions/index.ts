import type { App } from 'vue'
import { Descriptions, DescriptionsItem } from './Descriptions'

export { Descriptions, DescriptionsItem }
export type {
  DescriptionsProps,
  DescriptionsItemProps,
  DescriptionsDirection,
  DescriptionsSize,
  DescriptionsContext,
} from './Descriptions'

export function install(app: App) {
  app.component(Descriptions.name!, Descriptions)
  app.component(DescriptionsItem.name!, DescriptionsItem)
}

export default { install }
