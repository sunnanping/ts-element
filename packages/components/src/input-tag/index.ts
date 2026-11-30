import type { App } from 'vue'
import { InputTag } from './InputTag'

export { InputTag }
export type { InputTagProps, InputTagEmits } from './InputTag'

export function install(app: App) {
  app.component(InputTag.name!, InputTag)
}

export default { install }
