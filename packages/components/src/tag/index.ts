import type { App } from 'vue'
import { Tag } from './Tag'

export { Tag }
export type { TagProps, TagEmits, TagType, TagEffect, TagSize } from './Tag'

export function install(app: App) {
  app.component(Tag.name!, Tag)
}

export default { install }
