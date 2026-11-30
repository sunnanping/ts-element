import type { App } from 'vue'
import vLoading from './loading'
import vInfiniteScroll from './infinite-scroll'

export { vLoading, vInfiniteScroll }

/**
 * 统一注册所有指令
 */
export function installDirectives(app: App) {
  app.directive('loading', vLoading)
  app.directive('infinite-scroll', vInfiniteScroll)
}

export default { installDirectives }
