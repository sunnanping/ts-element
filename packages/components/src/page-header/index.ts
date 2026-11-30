import type { App } from 'vue'
import { PageHeader, installPageHeader } from './PageHeader'

export { PageHeader, installPageHeader }
export type {
  PageHeaderProps,
  PageHeaderEmits,
  PageHeaderTag,
  PageHeaderBreadcrumbItem,
} from './PageHeader'

export function install(app: App) {
  installPageHeader(app)
}

export default { install }
