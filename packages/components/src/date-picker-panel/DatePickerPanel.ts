import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, computed, h, ref, watch } from 'vue'
import {
  createDate,
  formatDate,
  daysInMonth,
  dayOfWeek,
  addDate,
  isSame,
  startOf,
} from '@ts-element-ui/utils'

export type DatePickerPanelMode = 'month' | 'year' | 'week' | 'date' | 'daterange'

export const datePickerPanelProps = {
  /** 当前选中值 */
  modelValue: {
    type: [Date, String] as PropType<Date | string>,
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
}

export type DatePickerPanelProps = ExtractPropTypes<typeof datePickerPanelProps>

export const datePickerPanelEmits = {
  'update:modelValue': (value: Date | string) => true,
  change: (value: Date) => true,
}

export type DatePickerPanelEmits = typeof datePickerPanelEmits

const WEEK_DAYS_SUN = ['日', '一', '二', '三', '四', '五', '六']
const WEEK_DAYS_MON = ['一', '二', '三', '四', '五', '六', '日']

/**
 * TSElement DatePickerPanel 组件
 * DatePicker 的内嵌面板（月历/日历视图，不包含 input）
 */
export const DatePickerPanel = defineComponent({
  name: 'TsDatePickerPanel',
  props: datePickerPanelProps,
  emits: datePickerPanelEmits,
  setup(props, { emit }) {
    const today = new Date()
    const initial = props.modelValue
      ? typeof props.modelValue === 'string'
        ? createDate(props.modelValue)
        : props.modelValue
      : new Date()

    const viewDate = ref(new Date(initial.getFullYear(), initial.getMonth(), 1))
    const selectedDate = ref(new Date(initial.getFullYear(), initial.getMonth(), initial.getDate()))

    watch(
      () => props.modelValue,
      (v) => {
        if (!v) return
        const d = typeof v === 'string' ? createDate(v) : v
        viewDate.value = new Date(d.getFullYear(), d.getMonth(), 1)
        selectedDate.value = new Date(d.getFullYear(), d.getMonth(), d.getDate())
      }
    )

    const weekHeaders = computed(() =>
      props.firstDayOfWeek === 0 ? WEEK_DAYS_SUN : WEEK_DAYS_MON
    )

    const calendarCells = computed(() => {
      const year = viewDate.value.getFullYear()
      const month = viewDate.value.getMonth()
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

    const prevMonth = () => {
      viewDate.value = addDate(viewDate.value, -1, 'month')
    }
    const nextMonth = () => {
      viewDate.value = addDate(viewDate.value, 1, 'month')
    }

    const selectDate = (d: Date) => {
      if (props.disabledDate && props.disabledDate(d)) return
      selectedDate.value = d
      const formatted = formatDate(d, 'YYYY-MM-DD')
      emit('update:modelValue', formatted)
      emit('change', d)
    }

    const goToday = () => selectDate(new Date())

    return () => {
      // 头部导航
      const header = h(
        'div',
        {
          class: 'ts-dp-panel__header',
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            borderBottom: '1px solid #ebeef5',
          },
        },
        [
          h('button', {
            class: 'ts-dp-panel__prev',
            onClick: prevMonth,
            style: {
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: '16px',
            },
          }, '‹'),
          h(
            'span',
            {
              class: 'ts-dp-panel__title',
              style: { fontWeight: 600, fontSize: '14px' },
            },
            `${viewDate.value.getFullYear()} 年 ${viewDate.value.getMonth() + 1} 月`
          ),
          h('button', {
            class: 'ts-dp-panel__next',
            onClick: nextMonth,
            style: {
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: '16px',
            },
          }, '›'),
        ]
      )

      // 星期头
      const weekHeaderRow = h(
        'div',
        {
          class: 'ts-dp-panel__weekdays',
          style: {
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '0',
            padding: '4px 0',
          },
        },
        weekHeaders.value.map((w) =>
          h(
            'span',
            {
              class: 'ts-dp-panel__weekday',
              style: {
                textAlign: 'center',
                fontSize: '12px',
                color: '#909399',
                padding: '4px 0',
              },
            },
            w
          )
        )
      )

      // 日期格子
      const dayGrid = h(
        'div',
        {
          class: 'ts-dp-panel__grid',
          style: {
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '0',
          },
        },
        calendarCells.value.map((d) => {
          const isCurrentMonth = d.getMonth() === viewDate.value.getMonth()
          const isToday = isSame(d, today, 'day')
          const isSelected = isSame(d, selectedDate.value, 'day')
          const isDisabled = props.disabledDate ? props.disabledDate(d) : false

          return h(
            'div',
            {
              class: [
                'ts-dp-panel__cell',
                {
                  'is-other-month': !isCurrentMonth,
                  'is-today': isToday,
                  'is-selected': isSelected,
                  'is-disabled': isDisabled,
                },
              ],
              style: {
                textAlign: 'center',
                padding: '6px 0',
                fontSize: '13px',
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                color: !isCurrentMonth ? '#c0c4cc' : isSelected ? '#409eff' : '#606266',
                background: isSelected ? '#ecf5ff' : 'transparent',
                borderRadius: '4px',
                fontWeight: isToday ? 600 : 400,
              },
              onClick: () => selectDate(d),
            },
            d.getDate().toString()
          )
        })
      )

      // 底部
      const footer = h(
        'div',
        {
          class: 'ts-dp-panel__footer',
          style: {
            borderTop: '1px solid #ebeef5',
            padding: '6px 12px',
            textAlign: 'right',
          },
        },
        h(
          'button',
          {
            class: 'ts-dp-panel__today-btn',
            onClick: goToday,
            style: {
              border: 'none',
              background: 'transparent',
              color: '#409eff',
              cursor: 'pointer',
              fontSize: '12px',
            },
          },
          '今天'
        )
      )

      return h('div', { class: 'ts-dp-panel', style: { width: '260px' } }, [
        header,
        weekHeaderRow,
        dayGrid,
        footer,
      ])
    }
  },
})

export function installDatePickerPanel(app: App) {
  app.component(DatePickerPanel.name!, DatePickerPanel)
}

export default DatePickerPanel
