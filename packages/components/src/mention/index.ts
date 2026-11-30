import type { App } from 'vue'
import { Mention } from './Mention'

export { Mention }
export type { MentionProps } from './Mention'

export function install(app: App) {
  app.component(Mention.name!, Mention)
}

export default { install }
