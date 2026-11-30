import type { App } from 'vue'
import { Rate } from './Rate'

export { Rate }
export type { RateProps, RateEmits, RateSize } from './Rate'

export function install(app: App) {
  app.component(Rate.name!, Rate)
}

export default { install }
