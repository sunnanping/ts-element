import type { App } from 'vue'
import { Watermark, installWatermark } from './Watermark'

export { Watermark, installWatermark }
export type { WatermarkProps, WatermarkFont } from './Watermark'

export function install(app: App) {
  app.component(Watermark.name!, Watermark)
}

export default { install }
