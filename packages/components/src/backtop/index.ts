import type { App } from 'vue'
import { Backtop, installBacktop } from './Backtop'

export { Backtop, installBacktop }
export type { BacktopProps, BacktopEmits } from './Backtop'

export function install(app: App) {
  installBacktop(app)
}

export default { install }
