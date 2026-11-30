import type { App } from 'vue'
import { Image } from './Image'

export { Image }
export type { ImageProps, ImageFit, ImageEmits } from './Image'

export function install(app: App) {
  app.component(Image.name!, Image)
}

export default { install }
