import type { App } from 'vue'
import { Segmented, installSegmented } from './Segmented'

export { Segmented, installSegmented }
export type { SegmentedProps, SegmentedEmits, SegmentedSize, SegmentedOption } from './Segmented'

export function install(app: App) {
  app.component(Segmented.name!, Segmented)
}

export default { install }
