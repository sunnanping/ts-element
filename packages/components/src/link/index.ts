import type { App } from 'vue'
import { Link } from './Link'

export { Link }
export type { LinkProps, LinkEmits, LinkType, LinkUnderline } from './Link'

export function install(app: App) {
  app.component(Link.name!, Link)
}

export default { install }
