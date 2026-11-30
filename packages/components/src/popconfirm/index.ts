import type { App } from 'vue'
import { Popconfirm } from './Popconfirm'

export { Popconfirm }
export type { PopconfirmProps, PopconfirmPlacement, PopconfirmButtonType, PopconfirmEmits } from './Popconfirm'

export function install(app: App) {
  app.component(Popconfirm.name!, Popconfirm)
}

export default { install }
