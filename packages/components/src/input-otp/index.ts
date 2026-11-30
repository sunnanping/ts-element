import type { App } from 'vue'
import { InputOTP } from './InputOTP'

export { InputOTP }

export function install(app: App) {
  app.component(InputOTP.name!, InputOTP)
}

export default { install }
