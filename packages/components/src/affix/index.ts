import type { App } from 'vue'
import { Affix, installAffix } from './Affix'

export { Affix, installAffix }
export type { AffixProps, AffixEmits } from './Affix'

export function install(app: App) {
  app.component(Affix.name!, Affix)
}

export default { install }
