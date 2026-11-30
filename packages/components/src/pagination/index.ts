import type { App } from 'vue'
import { Pagination } from './Pagination'

export { Pagination }
export type { PaginationProps, PaginationEmits, PaginationSize, PaginationLayout } from './Pagination'

export function install(app: App) {
  app.component(Pagination.name!, Pagination)
}

export default { install }
