import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, computed, ref, watch, h } from 'vue'
import {
  createDate,
  formatDate,
  daysInMonth,
  dayOfWeek,
  isBetween,
  isSame,
  startOf,
  addDate,
} from '@ts-element-ui/utils'

export type CalendarFirstDay = 0 | 1

export const calendarProps = {
  modelValue: {
    type: String as PropType<string>,
    default: () => formatDate(new Date(), 'YYYY-MM'),
  },
  range: {
    type: Array as unknown as PropType<[string, string] | null>,
    default: null,
  },
  firstDayOfWeek: {
    type: Number as PropType<CalendarFirstDay>,
    default: 0,
  },
  disabledDate: {
    type: Function as PropType<(date: Date) => boolean>,
    default: undefined,
  },
}

export type CalendarProps = ExtractPropTypes<typeof calendarProps>

export const calendarEmits = {
  'update:modelValue': (value: string) => true,
  select: (date: Date) => true,
}

export type CalendarEmits = typeof calendarEmits

const WEEK_DAYS_SUN = ['日', '一', '二', '三', '四', '五', '六']
const WEEK_DAYS_MON = ['一', '二', '三', '四', '五', '六', '日']

/**
 * TSElement Calendar 组件
 * 月历视图：6 行 × 7 列 grid
 */
export const Calendar = defineComponent({
  name: 'TsCalendar',
  props: calendarProps,
  emits: calendarEmits,
  setup(props, { emit }) {
    const viewMonth = ref(props.modelValue || formatDate(new Date(), 'YYYY-MM'))

    watch(
      () => props.modelValue,
      (v) => {
        if (v) viewMonth.value = v
      }
    )

    const weekHeaders = computed(() =>
      props.firstDayOfWeek === 0 ? WEEK_DAYS_SUN : WEEK_DAYS_MON
    )

    const calendarRows = computed(() => {
      const [year, month] = viewMonth.value.split('-').map(Number)
      const firstDay = new Date(year, month - 1, 1)
      const firstWeekday = dayOfWeek(firstDay) // 0=Sun, 6=Sat
      const offset =
        props.firstDayOfWeek === 0 ? firstWeekday : (firstWeekday + 6) % 7

      const totalDays = daysInMonth(year, month)

      // 起始日期：本月 1 号往前 offset 天
      const startDate = addDate(firstDay, -offset, 'day')

      const cells: Date[] = []
      for (let i = 0; i < 42; i++) {
        cells.push(addDate(startDate, i, 'day'))
      }

      const today = startOf(new Date(), 'day')
      const rows: { date: Date; isCurrentMonth: boolean; isToday: boolean; isInRange: boolean; isSelected: boolean; disabled: boolean }[][] = []

      const selectedMonthStart = new Date(year, month - 1, 1)
      const selectedMonthEnd = new Date(year, month, 0)

      for (let r = 0; r < 6; r++) {
        const row: typeof rows[number] = []
        for (let c = 0; c < 7; c++) {
          const d = cells[r * 7 + c]
          const isCurrentMonth = isBetween(d, selectedMonthStart, selectedMonthEnd)
          const isToday = isSame(d, today, 'day')

          let isInRange = false
          if (props.range) {
            const [s, e] = props.range
            isInRange = isBetween(d, s, e) || isSame(d, s, 'day') || isSame(d, e, 'day')
          }

          let disabled = false
          if (props.disabledDate && props.disabledDate(d)) {
            disabled = true
          }

          row.push({
            date: d,
            isCurrentMonth,
            isToday,
            isInRange,
            isSelected: false,
            disabled,
          })
        }
        rows.push(row)
      }

      return rows
    })

    const handleSelect = (row: { date: Date; disabled: boolean }) => {
      if (row.disabled) return
      emit('select', row.date)
      // 如果点击的是其他月份的日期，切换视图月份
      const ym = formatDate(row.date, 'YYYY-MM')
      if (ym !== viewMonth.value) {
        viewMonth.value = ym
        emit('update:modelValue', ym)
      }
    }

    const prevMonth = () => {
      const d = createDate(viewMonth.value + '-01')
      const newDate = addDate(d, -1, 'month')
      const ym = formatDate(newDate, 'YYYY-MM')
      viewMonth.value = ym
      emit('update:modelValue', ym)
    }

    const nextMonth = () => {
      const d = createDate(viewMonth.value + '-01')
      const newDate = addDate(d, 1, 'month')
      const ym = formatDate(newDate, 'YYYY-MM')
      viewMonth.value = ym
      emit('update:modelValue', ym)
    }

    return () => {
      return h('div', { class: 'ts-calendar' }, [
        h('div', { class: 'ts-calendar__header' }, [
          h('button', { class: 'ts-calendar__nav-btn', onClick: prevMonth }, ['‹']),
          h('span', { class: 'ts-calendar__title' }, [viewMonth.value]),
          h('button', { class: 'ts-calendar__nav-btn', onClick: nextMonth }, ['›']),
        ]),
        h('div', { class: 'ts-calendar__body' }, [
          h(
            'div',
            { class: 'ts-calendar__weekdays' },
            weekHeaders.value.map((w) => h('div', { class: 'ts-calendar__weekday' }, [w]))
          ),
          h(
            'div',
            { class: 'ts-calendar__grid' },
            calendarRows.value.flat().map((cell) => {
              const day = cell.date.getDate()
              return h(
                'div',
                {
                  class: [
                    'ts-calendar__cell',
                    {
                      'is-current-month': cell.isCurrentMonth,
                      'is-not-current-month': !cell.isCurrentMonth,
                      'is-today': cell.isToday,
                      'is-in-range': cell.isInRange,
                      'is-disabled': cell.disabled,
                    },
                  ],
                  onClick: () => handleSelect(cell),
                },
                [h('span', { class: 'ts-calendar__cell-text' }, [String(day)])]
              )
            })
          ),
        ]),
      ])
    }
  },
})

export function installCalendar(app: App) {
  app.component(Calendar.name!, Calendar)
}

export default Calendar
