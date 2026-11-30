import type { App } from 'vue'
import { Tour, showTour, closeTour, installTour } from './Tour'

export { Tour, showTour, closeTour, installTour }
export type { TourProps, TourEmits, TourStep, TourPlacement, TourOptions, TourHandler } from './Tour'

export function install(app: App) {
  installTour(app)
}

export default { install }
