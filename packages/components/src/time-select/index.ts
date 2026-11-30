import type { App } from 'vue'
import { TimeSelect, installTimeSelect } from './TimeSelect'

export { TimeSelect, installTimeSelect }
export type { TimeSelectProps, TimeSelectEmits } from './TimeSelect'

export function install(app: App) {
  installTimeSelect(app)
}

export default { install }
