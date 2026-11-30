import type { App } from 'vue'
import { Table } from './Table'

export { Table }
export type { TableProps, TableColumn, TableSize } from './Table'

export function install(app: App) {
  app.component(Table.name!, Table)
}

export default { install }
