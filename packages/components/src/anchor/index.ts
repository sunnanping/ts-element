import type { App } from 'vue'
import { Anchor, AnchorLink, installAnchor } from './Anchor'

export { Anchor, AnchorLink, installAnchor }
export type { AnchorProps, AnchorEmits, AnchorContext } from './Anchor'
export type { AnchorLinkProps } from './Anchor'

export function install(app: App) {
  app.component(Anchor.name!, Anchor)
  app.component(AnchorLink.name!, AnchorLink)
}

export default { install }
