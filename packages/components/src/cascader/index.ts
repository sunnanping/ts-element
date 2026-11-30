import type { App } from 'vue'
import { Cascader } from './Cascader'

export { Cascader }
export type { CascaderProps, CascaderEmits, CascaderOption, CascaderPropsConfig, CascaderSize } from './Cascader'

export function install(app: App) {
  app.component(Cascader.name!, Cascader)
}

export default { install }
