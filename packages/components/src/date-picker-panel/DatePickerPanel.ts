import type { App, PropType, ExtractPropTypes, VNode } from 'vue'
import { defineComponent, computed, h, ref, watch } from 'vue'
import {
  createDate,
  formatDate,
  daysInMonth,
  dayOfWeek,
  addDate,
  isSame,
  isValidDate,
} from '@ts-element-ui/utils'

export type DatePickerPanelMode = 'month' | 'year' | 'week' | 'date' | 'datetime' | 'daterange'
export type DatePickerPanelView = 'day' | 'month' | 'year'

export const datePickerPanelProps = {
  /** 当前选中值 */
  modelValue: {
    type: [Date, String] as PropType<Date | string | null>,
    default: () => formatDate(new Date(), 'YYYY-MM-DD'),
  },
  /** 选择面板模式 */
  mode: {
    type: String as PropType<DatePickerPanelMode>,
    default: 'date',
  },
  /** 禁用日期函数 */
  disabledDate: {
    type: Function as PropType<(date: Date) => boolean>,
    default: undefined,
  },
  /** 周起始日 0=Sun 1=Mon */
  firstDayOfWeek: {
    type: Number as PropType<0 | 1>,
    default: 0,
  },
  /** 当前视图 */
  view: {
    type: String as PropType<DatePickerPanelView>,
    default: 'day',
  },
  /** 受控的视图所在月份 */
  viewDate: {
    type: [Date, String] as PropType<Date | string | null>,
    default: null,
  },
  /** 范围选择模式 */
  range: {
    type: Boolean,
    default: false,
  },
  /** 范围值（range 模式下生效） */
  rangeValue: {
    type: Array as unknown as PropType<[Date | null, Date | null]>,
    default: () => [null, null] as [Date | null, Date | null],
  },
  /** 范围选择时的 hover 预览日期 */
  hoverDate: {
    type: Date as PropType<Date | null>,
    default: null,
  },
  /** 是否展示底部「今天」 */
  showFooter: {
    type: Boolean,
    default: true,
  },
}

export type DatePickerPanelProps = ExtractPropTypes<typeof datePickerPanelProps>

export const datePickerPanelEmits = {
  'update:modelValue': (value: Date | string) => true,
  change: (value: Date) => true,
  pick: (value: Date) => true,
  hover: (value: Date | null) => true,
  'view-change': (value: Date) => true,
}

export type DatePickerPanelEmits = typeof datePickerPanelEmits

const WEEK_DAYS_SUN = ['日', '一', '二', '三', '四', '五', '六']
const WEEK_DAYS_MON = ['一', '二', '三', '四', '五', '六', '日']

function parseDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null
  const date = typeof value === 'string' ? createDate(value) : value
  return isValidDate(date) ? date : null
}

function monthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function dayStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function formatByMode(date: Date, mode: DatePickerPanelMode): string {
  if (mode === 'month') return formatDate(date, 'YYYY-MM')
  if (mode === 'year') return formatDate(date, 'YYYY')
  return formatDate(date, 'YYYY-MM-DD')
}

/**
 * TSElement DatePickerPanel 组件
 * DatePicker 的内嵌面板，支持日 / 月 / 年三视图与范围选择
 */
export const DatePickerPanel = defineComponent({
  name: 'TsDatePickerPanel',
  props: datePickerPanelProps,
  emits: datePickerPanelEmits,
  setup(props, { emit }) {
    const today = new Date()
    const initial =
      parseDate(props.modelValue) || parseDate(props.viewDate) || new Date()

    const innerViewDate = ref(monthStart(initial))
    const selectedDate = ref<Date | null>(parseDate(props.modelValue))
    const currentView = ref<DatePickerPanelView>(props.view)

    watch(
      () => props.modelValue,
      (value) => {
        const date = parseDate(value)
        if (!date) return
        innerViewDate.value = monthStart(date)
        selectedDate.value = dayStart(date)
      }
    )

    watch(
      () => props.viewDate,
      (value) => {
        const date = parseDate(value)
        if (date) innerViewDate.value = monthStart(date)
      }
    )

    watch(
      () => props.view,
      (value) => {
        currentView.value = value
      }
    )

    const weekHeaders = computed(() =>
      props.firstDayOfWeek === 0 ? WEEK_DAYS_SUN : WEEK_DAYS_MON
    )

    const calendarCells = computed(() => {
      const year = innerViewDate.value.getFullYear()
      const month = innerViewDate.value.getMonth()
      const firstDay = new Date(year, month, 1)
      const firstWeekday = dayOfWeek(firstDay)
      const offset =
        props.firstDayOfWeek === 0 ? firstWeekday : (firstWeekday + 6) % 7
      const totalDays = daysInMonth(year, month + 1)

      const startDate = addDate(firstDay, -offset, 'day')
      const cells: Date[] = []
      for (let i = 0; i < 42; i++) {
        cells.push(addDate(startDate, i, 'day'))
      }
      return cells
    })

    const rangeStart = computed(() => {
      const value = props.rangeValue && props.rangeValue[0]
      return value ? dayStart(value) : null
    })

    const rangeEnd = computed(() => {
      const value = props.rangeValue && props.rangeValue[1]
      return value ? dayStart(value) : null
    })

    const hoverDay = computed(() => {
      const date = parseDate(props.hoverDate)
      return date ? dayStart(date) : null
    })

    const previewRangeEnd = computed(() => {
      if (!props.range || !rangeStart.value || rangeEnd.value) return null
      return hoverDay.value
    })

    const isHoverDate = (date: Date) =>
      props.range && !!hoverDay.value && isSame(date, hoverDay.value, 'day')

    const isInRangePreview = (date: Date) => {
      const end = previewRangeEnd.value
      if (!end || !rangeStart.value) return false
      const time = dayStart(date).getTime()
      const start = rangeStart.value.getTime()
      const endTime = end.getTime()
      return time > Math.min(start, endTime) && time < Math.max(start, endTime)
    }

    const shiftView = (amount: number, unit: 'month' | 'year') => {
      innerViewDate.value = monthStart(addDate(innerViewDate.value, amount, unit))
      emit('view-change', innerViewDate.value)
    }

    const selectDate = (date: Date) => {
      if (props.disabledDate && props.disabledDate(date)) return
      selectedDate.value = dayStart(date)
      if (props.range) {
        emit('pick', date)
        return
      }
      emit('update:modelValue', formatByMode(date, props.mode))
      emit('change', date)
    }

    const selectMonth = (month: number) => {
      const date = new Date(innerViewDate.value.getFullYear(), month, 1)
      if (props.disabledDate && props.disabledDate(date)) return
      innerViewDate.value = date
      emit('view-change', date)
      if (props.mode === 'month') {
        selectDate(date)
      }
      currentView.value = 'day'
    }

    const selectYear = (year: number) => {
      const date = new Date(year, 0, 1)
      if (props.disabledDate && props.disabledDate(date)) return
      innerViewDate.value = date
      emit('view-change', date)
      if (props.mode === 'year') {
        selectDate(date)
      }
      currentView.value = 'month'
    }

    const goToday = () => selectDate(new Date())

    const isRangeStart = (date: Date) =>
      props.range && rangeStart.value ? isSame(date, rangeStart.value, 'day') : false

    const isRangeEnd = (date: Date) =>
      props.range && rangeEnd.value ? isSame(date, rangeEnd.value, 'day') : false

    const isInRange = (date: Date) => {
      if (!props.range || !rangeStart.value || !rangeEnd.value) return false
      const time = dayStart(date).getTime()
      return time > rangeStart.value.getTime() && time < rangeEnd.value.getTime()
    }

    const renderNavButton = (className: string, text: string, onClick: () => void) =>
      h(
        'button',
        {
          type: 'button',
          class: ['ts-dp-panel__nav', className],
          onClick,
        },
        text
      )

    const renderHeader = () => {
      const year = innerViewDate.value.getFullYear()
      const month = innerViewDate.value.getMonth()
      const decadeStart = Math.floor(year / 10) * 10

      let title = `${year} 年 ${month + 1} 月`
      if (currentView.value === 'month') title = `${year} 年`
      if (currentView.value === 'year') title = `${decadeStart} 年 - ${decadeStart + 11} 年`

      const prevYear = () => shiftView(-1, 'year')
      const nextYear = () => shiftView(1, 'year')
      const prevMonth = () => shiftView(-1, 'month')
      const nextMonth = () => shiftView(1, 'month')
      const prevDecade = () => shiftView(-10, 'year')
      const nextDecade = () => shiftView(10, 'year')

      return h('div', { class: 'ts-dp-panel__header' }, [
        renderNavButton(
          'ts-dp-panel__prev-year',
          '«',
          currentView.value === 'day' ? prevYear : prevDecade
        ),
        renderNavButton(
          'ts-dp-panel__prev',
          '‹',
          currentView.value === 'day' ? prevMonth : prevYear
        ),
        h(
          'span',
          {
            class: ['ts-dp-panel__title', { 'is-clickable': currentView.value !== 'year' }],
            onClick: () => {
              if (currentView.value === 'day') currentView.value = 'month'
              else if (currentView.value === 'month') currentView.value = 'year'
            },
          },
          title
        ),
        renderNavButton(
          'ts-dp-panel__next',
          '›',
          currentView.value === 'day' ? nextMonth : nextYear
        ),
        renderNavButton(
          'ts-dp-panel__next-year',
          '»',
          currentView.value === 'day' ? nextYear : nextDecade
        ),
      ])
    }

    const renderWeekdays = () =>
      h(
        'div',
        { class: 'ts-dp-panel__weekdays' },
        weekHeaders.value.map((weekday) =>
          h('span', { class: 'ts-dp-panel__weekday' }, weekday)
        )
      )

    const renderDayGrid = () =>
      h(
        'div',
        {
          class: 'ts-dp-panel__grid',
          onMouseleave: () => emit('hover', null),
        },
        calendarCells.value.map((date) => {
          const isCurrentMonth = date.getMonth() === innerViewDate.value.getMonth()
          const isToday = isSame(date, today, 'day')
          const isSelected = selectedDate.value
            ? isSame(date, selectedDate.value, 'day')
            : false
          const isDisabled = props.disabledDate ? props.disabledDate(date) : false
          const rangeStartCell = isRangeStart(date)
          const rangeEndCell = isRangeEnd(date)
          const hoverCell = isHoverDate(date)

          return h(
            'div',
            {
              class: [
                'ts-dp-panel__cell',
                {
                  'is-other-month': !isCurrentMonth,
                  'is-today': isToday,
                  'is-selected': props.range ? rangeStartCell || rangeEndCell : isSelected,
                  'is-disabled': isDisabled,
                  'is-range-start': rangeStartCell,
                  'is-range-end': rangeEndCell,
                  'is-in-range': isInRange(date) || isInRangePreview(date),
                  'is-hover-range': hoverCell,
                  'ts-dp-panel__cell--hover': hoverCell,
                },
              ],
              onClick: () => selectDate(date),
              onMouseenter: () => {
                if (!isDisabled) emit('hover', date)
              },
            },
            date.getDate().toString()
          )
        })
      )

    const renderMonthGrid = () => {
      const year = innerViewDate.value.getFullYear()
      return h(
        'div',
        { class: 'ts-dp-panel__grid ts-dp-panel__grid--month' },
        Array.from({ length: 12 }, (_, month) => {
          const date = new Date(year, month, 1)
          const isDisabled = props.disabledDate ? props.disabledDate(date) : false
          return h(
            'div',
            {
              class: [
                'ts-dp-panel__cell',
                'ts-dp-panel__cell--month',
                {
                  'is-current': month === innerViewDate.value.getMonth(),
                  'is-disabled': isDisabled,
                },
              ],
              onClick: () => selectMonth(month),
            },
            `${month + 1} 月`
          )
        })
      )
    }

    const renderYearGrid = () => {
      const decadeStart = Math.floor(innerViewDate.value.getFullYear() / 10) * 10
      return h(
        'div',
        { class: 'ts-dp-panel__grid ts-dp-panel__grid--year' },
        Array.from({ length: 12 }, (_, index) => {
          const year = decadeStart + index
          const date = new Date(year, 0, 1)
          const isDisabled = props.disabledDate ? props.disabledDate(date) : false
          return h(
            'div',
            {
              class: [
                'ts-dp-panel__cell',
                'ts-dp-panel__cell--year',
                {
                  'is-current': year === innerViewDate.value.getFullYear(),
                  'is-disabled': isDisabled,
                },
              ],
              onClick: () => selectYear(year),
            },
            `${year}`
          )
        })
      )
    }

    const renderFooter = () =>
      h('div', { class: 'ts-dp-panel__footer' }, [
        h(
          'button',
          {
            type: 'button',
            class: 'ts-dp-panel__today-btn',
            onClick: goToday,
          },
          '今天'
        ),
      ])

    return () => {
      const body: VNode[] = []
      if (currentView.value === 'day') {
        body.push(renderWeekdays(), renderDayGrid())
      } else if (currentView.value === 'month') {
        body.push(renderMonthGrid())
      } else {
        body.push(renderYearGrid())
      }

      return h(
        'div',
        { class: ['ts-dp-panel', `ts-dp-panel--${currentView.value}`] },
        [renderHeader(), ...body, props.showFooter ? renderFooter() : null]
      )
    }
  },
})

export function installDatePickerPanel(app: App) {
  app.component(DatePickerPanel.name!, DatePickerPanel)
}

export default DatePickerPanel