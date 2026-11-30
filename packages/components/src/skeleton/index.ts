import type { App } from 'vue'
import { Skeleton, SkeletonItem } from './Skeleton'

export { Skeleton, SkeletonItem }
export type { SkeletonProps, SkeletonItemProps, SkeletonItemVariant, SkeletonContext } from './Skeleton'

export function install(app: App) {
  app.component(Skeleton.name!, Skeleton)
  app.component(SkeletonItem.name!, SkeletonItem)
}

export default { install }
