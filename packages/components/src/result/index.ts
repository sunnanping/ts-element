import type { App } from 'vue'
import { Result } from './Result'

export { Result }
export type { ResultProps, ResultIconType } from './Result'

export function install(app: App) {
  app.component(Result.name!, Result)
}

export default { install }
