import type { App } from 'vue'
import { Statistic, installStatistic } from './Statistic'

export { Statistic, installStatistic }
export type { StatisticProps } from './Statistic'

export function install(app: App) {
  installStatistic(app)
}

export default { install }
