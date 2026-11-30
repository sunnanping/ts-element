import type { App } from 'vue'
import { Progress } from './Progress'

export { Progress }
export type { ProgressProps, ProgressType, ProgressStatus } from './Progress'

export function install(app: App) {
  app.component(Progress.name!, Progress)
}

export default { install }
