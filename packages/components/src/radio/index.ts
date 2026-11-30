import type { App } from 'vue'
import { Radio, RadioGroup } from './Radio'

export { Radio, RadioGroup }
export type { RadioProps, RadioSize } from './Radio'

export function install(app: App) {
  app.component(Radio.name!, Radio)
  app.component(RadioGroup.name!, RadioGroup)
}

export default { install }
