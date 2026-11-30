import type { App } from 'vue'
import { Carousel, CarouselItem, installCarousel } from './Carousel'

export { Carousel, CarouselItem, installCarousel }
export type { CarouselProps, CarouselEmits, CarouselArrow, CarouselIndicatorPosition } from './Carousel'

export function install(app: App) {
  installCarousel(app)
}

export default { install }
