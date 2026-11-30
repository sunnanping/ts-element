import type { App } from 'vue'
import { Card } from './Card'

export { Card }
export type { CardProps, CardShadow } from './Card'

export function install(app: App) {
  app.component(Card.name!, Card)
}

export default { install }
