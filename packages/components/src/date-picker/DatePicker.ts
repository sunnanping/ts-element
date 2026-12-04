import type { App, PropType, ExtractPropTypes, VNode } from 'vue'
import {
  defineComponent,
  h,
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from 'vue'
import {
  createDate,
  formatDate,
  isValidDate,
  isClient,
  computePosition,
  addDate,
  startOf,
} from '@ts-element-ui/utils'
import { DatePickerPanel } from '../date-picker-panel/DatePickerPanel'
import type { DatePickerPanelView } from '../date-picker-panel/DatePickerPanel'

export type DatePickerType = 'date' | 'datetime' | 'daterange' | 'month' | 'year' | 'week'

export interface DatePickerShortcut {
  text: string
  value: Date | Date[] | (() => Date | Date[])
}

export const datePickerProps = {
  modelValue: {
    type: [String, Number, Date, Array] as PropType<string | number | Date | (string | number | Date)[] | null>,
    default: null,
  },
  type: {
    type: String as PropType<DatePickerType>,
    default: 'date',
  },
  placeholder: {
    type: String,
    default: '请选择日期',
  },
  startPlaceholder: {
    type: String,
    default: '开始日期',
  },
  endPlaceholder: {
    type: String,
    default: '结束日期',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  clearable: {
    type: Boolean,
    default: true,
  },
  valueFormat: {
    type: String,
    default: '',
  },
  shortcuts: {
    type: Array as PropType<DatePickerShortcut[]>,
    default: () => [],
  },
  popperClass: {
    type: String,
    default: '',
  },
  size: {
    type: String as PropType<'large' | 'default' | 'small'>,
    default: 'default',
  },
  /** 禁用日期 */
  disabledDate: {
    type: Function as PropType<(date: Date) => boolean>,
    default: undefined,
  },
  /** 回退到原生 input[type=date]（移动端场景） */
  native: {
    type: Boolean,
    default: false,
  },
}

export type DatePickerProps = ExtractPropTypes<typeof datePickerProps>

export const datePickerEmits = {
  'update:modelValue': (value: unknown) => true,
  change: (value: unknown) => true,
  visibleChange: (visible: boolean) => true,
}
export type DatePickerEmits = typeof datePickerEmits

function isRangeType(t: DatePickerType): boolean {
  return t === 'daterange'
}

function getInputType(type: DatePickerType): string {
  switch (type) {
    case 'date': return 'date'
    case 'datetime': return 'datetime-local'
    case 'month': return 'month'
    case 'year': return 'date'
    case 'week': return 'week'
    default: return 'date'
  }
}

function getFormat(type: DatePickerType): string {
  switch (type) {
    case 'date': return 'YYYY-MM-DD'
    case 'datetime': return 'YYYY-MM-DD HH:mm:ss'
    case 'month': return 'YYYY-MM'
    case 'year': return 'YYYY'
    case 'week': return 'YYYY-Www'
    default: return 'YYYY-MM-DD'
  }
}

/** 将 Date → 原生 input 能接受的字符串 */
function dateToInputValue(type: DatePickerType, d: Date | null): string {
  if (!d || !isValidDate(d)) return ''
  switch (type) {
    case 'date': return formatDate(d, 'YYYY-MM-DD')
    case 'datetime': return formatDate(d, 'YYYY-MM-DDTHH:mm:ss')
    case 'month': return formatDate(d, 'YYYY-MM')
    case 'year': return formatDate(d, 'YYYY')
    case 'week': return formatDate(d, 'YYYY-MM-DD')
    default: return formatDate(d, 'YYYY-MM-DD')
  }
}

/** 原生 input value → Date */
function inputValueToDate(type: DatePickerType, val: string): Date | null {
  if (!val) return null
  const normalized = type === 'datetime' ? val.replace('T', ' ') : val
  const date = createDate(normalized)
  return isValidDate(date) ? date : null
}

function parseValue(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null
  const date = createDate(value)
  return isValidDate(date) ? date : null
}

function panelViewOf(type: DatePickerType): DatePickerPanelView {
  if (type === 'month') return 'month'
  if (type === 'year') return 'year'
  return 'day'
}

/**
 * TSElement DatePicker
 * 自绘日期面板 + computePosition 定位，native 模式回退到原生日期控件
 */
export const DatePicker = defineComponent({
  name: 'TsDatePicker',
  props: datePickerProps,
  emits: datePickerEmits,
  setup(props, { emit }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const wrapperRef = ref<HTMLElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)

    const singleDate = ref<Date | null>(null)
    const rangeDates = ref<[Date | null, Date | null]>([null, null])
    const pendingRange = ref(false)
    const hoverDate = ref<Date | null>(null)
    const leftViewDate = ref<Date>(startOf(new Date(), 'month'))

    watch(
      () => props.modelValue,
      (val) => {
        if (isRangeType(props.type)) {
          if (Array.isArray(val)) {
            rangeDates.value = [
              parseValue(val[0] as string | number | Date | null | undefined),
              parseValue(val[1] as string | number | Date | null | undefined),
            ]
          } else {
            rangeDates.value = [null, null]
          }
          const anchor = rangeDates.value[0] || rangeDates.value[1]
          if (anchor) leftViewDate.value = startOf(anchor, 'month')
        } else {
          singleDate.value = Array.isArray(val)
            ? null
            : parseValue(val as string | number | Date | null)
          if (singleDate.value) leftViewDate.value = startOf(singleDate.value, 'month')
        }
      },
      { immediate: true }
    )

    const displayText = computed(() => {
      const fmt = props.valueFormat || getFormat(props.type)
      if (isRangeType(props.type)) {
        const [s, e] = rangeDates.value
        if (!s && !e) return ''
        const startStr = s ? formatDate(s, fmt) : props.startPlaceholder
        const endStr = e ? formatDate(e, fmt) : props.endPlaceholder
        return `${startStr} ~ ${endStr}`
      }
      if (!singleDate.value) return ''
      return formatDate(singleDate.value, fmt)
    })

    const inputPlaceholder = computed(() => {
      if (isRangeType(props.type)) {
        return `${props.startPlaceholder} ~ ${props.endPlaceholder}`
      }
      return props.placeholder
    })

    const rightViewDate = computed(() => addDate(leftViewDate.value, 1, 'month'))

    const panelRangeValue = computed<[Date | null, Date | null]>(() => {
      const [start, end] = rangeDates.value
      if (pendingRange.value && start && hoverDate.value) {
        return hoverDate.value.getTime() < start.getTime()
          ? [hoverDate.value, start]
          : [start, hoverDate.value]
      }
      return [start, end]
    })

    const setVisible = (value: boolean) => {
      if (props.disabled && value) return
      if (visible.value === value) return
      visible.value = value
      emit('visibleChange', value)
      if (!value) {
        if (isRangeType(props.type) && pendingRange.value) {
          const model = props.modelValue
          rangeDates.value = Array.isArray(model)
            ? [
                parseValue(model[0] as string | number | Date | null | undefined),
                parseValue(model[1] as string | number | Date | null | undefined),
              ]
            : [null, null]
        }
        pendingRange.value = false
        hoverDate.value = null
      }
    }

    const updatePosition = () => {
      if (!popperRef.value || !wrapperRef.value) return
      try {
        const position = computePosition({
          target: popperRef.value,
          reference: wrapperRef.value,
          placement: 'bottom-start',
          offset: 4,
          autoFlip: true,
        })
        popperRef.value.style.top = `${position.top}px`
        popperRef.value.style.left = `${position.left}px`
      } catch {
        // jsdom / 非浏览器环境下忽略定位失败
      }
    }

    watch(visible, (value) => {
      if (value) nextTick(updatePosition)
    })

    const handleClickOutside = (event: MouseEvent) => {
      if (!visible.value) return
      const target = event.target as Node
      if (wrapperRef.value && wrapperRef.value.contains(target)) return
      if (popperRef.value && popperRef.value.contains(target)) return
      setVisible(false)
    }

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && visible.value) setVisible(false)
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
      document.addEventListener('keydown', handleKeydown)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside)
      document.removeEventListener('keydown', handleKeydown)
    })

    const emitValue = (value: Date | [Date | null, Date | null] | null) => {
      emit('update:modelValue', value)
      emit('change', value)
    }

    const handleClear = (event: MouseEvent) => {
      event.stopPropagation()
      if (props.disabled) return
      if (isRangeType(props.type)) {
        rangeDates.value = [null, null]
        pendingRange.value = false
        hoverDate.value = null
        emitValue([null, null])
      } else {
        singleDate.value = null
        emitValue(null)
      }
    }

    const handleShortcut = (shortcut: DatePickerShortcut) => {
      const val = typeof shortcut.value === 'function' ? shortcut.value() : shortcut.value
      if (Array.isArray(val)) {
        const [s, e] = val as Date[]
        rangeDates.value = [s || null, e || null]
        emitValue([s, e])
      } else {
        singleDate.value = val as Date
        emitValue(val)
      }
      setVisible(false)
    }

    const handleSingleChange = (date: Date) => {
      singleDate.value = date
      leftViewDate.value = startOf(date, 'month')
      emitValue(date)
      setVisible(false)
    }

    const handleRangePick = (date: Date) => {
      if (!pendingRange.value) {
        rangeDates.value = [date, null]
        pendingRange.value = true
        hoverDate.value = date
        return
      }
      const start = rangeDates.value[0] || date
      const [rangeStart, rangeEnd] =
        start.getTime() > date.getTime() ? [date, start] : [start, date]
      rangeDates.value = [rangeStart, rangeEnd]
      pendingRange.value = false
      hoverDate.value = null
      emitValue([rangeStart, rangeEnd])
      setVisible(false)
    }

    const handleHover = (date: Date | null) => {
      if (isRangeType(props.type) && pendingRange.value) hoverDate.value = date
    }

    const handleLeftViewChange = (date: Date) => {
      leftViewDate.value = startOf(date, 'month')
    }

    const handleRightViewChange = (date: Date) => {
      leftViewDate.value = startOf(addDate(date, -1, 'month'), 'month')
    }

    const handleToday = () => {
      const now = new Date()
      if (isRangeType(props.type)) {
        rangeDates.value = [now, now]
        pendingRange.value = false
        hoverDate.value = null
        emitValue([now, now])
      } else {
        singleDate.value = now
        leftViewDate.value = startOf(now, 'month')
        emitValue(now)
      }
      setVisible(false)
    }

    const handleClearRange = () => {
      rangeDates.value = [null, null]
      pendingRange.value = false
      hoverDate.value = null
      emitValue([null, null])
    }

    const renderShortcuts = (): VNode | null => {
      if (props.shortcuts.length === 0) return null
      return h(
        'div',
        { class: 'ts-date-picker__shortcuts' },
        props.shortcuts.map((shortcut) =>
          h(
            'span',
            {
              key: shortcut.text,
              class: 'ts-date-picker__shortcut',
              onClick: () => handleShortcut(shortcut),
            },
            shortcut.text
          )
        )
      )
    }

    const renderNativeInput = (
      type: DatePickerType,
      value: Date | null,
      onInput: (date: Date | null) => void
    ) =>
      h('input', {
        type: getInputType(type),
        class: 'ts-date-picker__native',
        value: dateToInputValue(type, value),
        onInput: (event: Event) => {
          onInput(inputValueToDate(type, (event.target as HTMLInputElement).value))
        },
      })

    const renderNativeBody = (): VNode[] => {
      if (isRangeType(props.type)) {
        return [
          h('div', { class: 'ts-date-picker__range' }, [
            h('div', { class: 'ts-date-picker__range-item' }, [
              h('span', { class: 'ts-date-picker__range-label' }, props.startPlaceholder),
              renderNativeInput('date', rangeDates.value[0], (date) => {
                rangeDates.value = [date, rangeDates.value[1]]
                emitValue([date, rangeDates.value[1]])
              }),
            ]),
            h('span', { class: 'ts-date-picker__separator' }, '至'),
            h('div', { class: 'ts-date-picker__range-item' }, [
              h('span', { class: 'ts-date-picker__range-label' }, props.endPlaceholder),
              renderNativeInput('date', rangeDates.value[1], (date) => {
                rangeDates.value = [rangeDates.value[0], date]
                emitValue([rangeDates.value[0], date])
              }),
            ]),
          ]),
        ]
      }

      return [
        renderNativeInput(props.type, singleDate.value, (date) => {
          singleDate.value = date
          emitValue(date)
          setVisible(false)
        }),
      ]
    }

    const renderPanelBody = (): VNode[] => {
      if (isRangeType(props.type)) {
        return [
          h('div', { class: 'ts-date-picker__panels' }, [
            h(DatePickerPanel, {
              modelValue: null,
              mode: 'daterange',
              view: 'day',
              viewDate: leftViewDate.value,
              range: true,
              rangeValue: panelRangeValue.value,
              hoverDate: hoverDate.value,
              disabledDate: props.disabledDate,
              showFooter: false,
              onPick: handleRangePick,
              onHover: handleHover,
              onViewChange: handleLeftViewChange,
            }),
            h(DatePickerPanel, {
              modelValue: null,
              mode: 'daterange',
              view: 'day',
              viewDate: rightViewDate.value,
              range: true,
              rangeValue: panelRangeValue.value,
              hoverDate: hoverDate.value,
              disabledDate: props.disabledDate,
              showFooter: false,
              onPick: handleRangePick,
              onHover: handleHover,
              onViewChange: handleRightViewChange,
            }),
          ]),
        ]
      }

      return [
        h(DatePickerPanel, {
          modelValue: singleDate.value,
          mode: props.type,
          view: panelViewOf(props.type),
          viewDate: leftViewDate.value,
          disabledDate: props.disabledDate,
          showFooter: false,
          onChange: handleSingleChange,
        }),
      ]
    }

    const renderFooter = (): VNode =>
      h('div', { class: 'ts-date-picker__footer' }, [
        h(
          'button',
          {
            type: 'button',
            class: 'ts-date-picker__today',
            onClick: handleToday,
          },
          '今天'
        ),
        isRangeType(props.type)
          ? h(
              'button',
              {
                type: 'button',
                class: 'ts-date-picker__footer-clear',
                onClick: handleClearRange,
              },
              '清除'
            )
          : null,
      ])

    const renderCalendarIcon = (): VNode =>
      h('i', { class: 'ts-date-picker__icon' }, [
        h(
          'svg',
          {
            viewBox: '0 0 16 16',
            width: '1em',
            height: '1em',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '1.4',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'aria-hidden': 'true',
          },
          [
            h('rect', { x: '2', y: '3', width: '12', height: '11', rx: '1.5' }),
            h('path', { d: 'M2 6.5h12M5.5 1.5v3M10.5 1.5v3' }),
          ]
        ),
      ])

    return () => {
      const classes = [
        'ts-date-picker',
        `ts-date-picker--${props.size}`,
        {
          'ts-date-picker--disabled': props.disabled,
          'ts-date-picker--focus': visible.value,
        },
      ]

      let popperContent: VNode | null = null

      if (visible.value) {
        const body = props.native ? renderNativeBody() : renderPanelBody()
        popperContent = h(
          'div',
          {
            ref: popperRef,
            class: ['ts-date-picker__popper', props.popperClass],
          },
          [renderShortcuts(), ...body, renderFooter()]
        )
      }

      return h('div', { ref: wrapperRef, class: classes }, [
        h(
          'div',
          {
            class: 'ts-date-picker__wrapper',
            onClick: () => setVisible(true),
          },
          [
            h('input', {
              class: ['ts-date-picker__input', 'ts-date-picker__selected'],
              readonly: true,
              disabled: props.disabled,
              value: displayText.value,
              placeholder: inputPlaceholder.value,
              onFocus: () => setVisible(true),
            }),
            props.clearable && displayText.value
              ? h('i', {
                  class: 'ts-date-picker__clear ts-icon-Close',
                  onClick: handleClear,
                })
              : null,
            renderCalendarIcon(),
          ]
        ),
        popperContent,
      ])
    }
  },
})

export function installDatePicker(app: App) {
  app.component(DatePicker.name!, DatePicker)
}

export default DatePicker