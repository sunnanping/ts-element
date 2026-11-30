import type { App } from 'vue'
import { InfiniteScroll, installInfiniteScroll as _installInfiniteScroll } from './InfiniteScroll'

export { InfiniteScroll }
export { InfiniteScroll as TsInfiniteScroll }
export type { InfiniteScrollProps } from './InfiniteScroll'

export function installInfiniteScroll(app: App) {
  _installInfiniteScroll(app)
}

export function install(app: App) {
  _installInfiniteScroll(app)
}

export default { install }
