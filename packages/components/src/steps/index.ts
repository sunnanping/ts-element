import type { App } from 'vue'
import { Steps, Step } from './Steps'

export { Steps, Step }
export type {
  StepsProps,
  StepProps,
  StepsDirection,
  StepStatus,
} from './Steps'

export function install(app: App) {
  app.component(Steps.name!, Steps)
  app.component(Step.name!, Step)
}

export default { install }
