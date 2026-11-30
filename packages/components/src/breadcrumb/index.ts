import type { App } from 'vue'
import { Breadcrumb, BreadcrumbItem } from './Breadcrumb'

export { Breadcrumb, BreadcrumbItem }

export function install(app: App) {
  app.component(Breadcrumb.name!, Breadcrumb)
  app.component(BreadcrumbItem.name!, BreadcrumbItem)
}

export default { install }
