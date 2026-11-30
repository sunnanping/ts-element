import type { App } from 'vue'
import { Calendar, installCalendar } from './Calendar'

export { Calendar, installCalendar }
export type { CalendarProps, CalendarEmits, CalendarFirstDay } from './Calendar'

export function install(app: App) {
  installCalendar(app)
}

export default { install }
