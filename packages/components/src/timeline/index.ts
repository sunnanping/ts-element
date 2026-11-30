import type { App } from 'vue'
import { Timeline, TimelineItem } from './Timeline'

export { Timeline, TimelineItem }
export type {
  TimelineProps,
  TimelineItemProps,
  TimelineDirection,
  TimelineMode,
  TimelineItemType,
  TimelineContext,
} from './Timeline'

export function install(app: App) {
  app.component(Timeline.name!, Timeline)
  app.component(TimelineItem.name!, TimelineItem)
}

export default { install }
