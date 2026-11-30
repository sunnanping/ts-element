import type { App } from 'vue'
import { Slider } from './Slider'

export { Slider }
export type { SliderProps, SliderEmits, SliderMarks, SliderMark } from './Slider'

export function install(app: App) {
  app.component(Slider.name!, Slider)
}

export default { install }
