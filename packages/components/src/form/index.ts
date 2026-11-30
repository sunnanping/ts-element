import type { App } from 'vue'
import { Form, FormItem } from './Form'

export { Form, FormItem }
export type { FormProps, FormItemContext, FormContext, FormValidateStatus, FormSize, FormLabelPosition } from './Form'

export function install(app: App) {
  app.component(Form.name!, Form)
  app.component(FormItem.name!, FormItem)
}

export default { install }
