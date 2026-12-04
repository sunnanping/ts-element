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
import { computePosition } from '@ts-element-ui/utils'

export const timePickerProps = {
  /** 绑定值（HH:mm:ss 或 Date） */
  modelValue: {
    type: [String, Date] as PropType<string | Date>,
    default: '',
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 是否可清空 */
  clearable: {
    type: Boolean,
    default: true,
  },
  /** 占位符 */
  placeholder: {
    type: String,
    default: '选择时间',
  },
  /** 时间格式 */
  format: {
    type: String,
    default: 'HH:mm:ss',
  },
  /** 值格式 */
  valueFormat: {
    type: String,
    default: 'HH:mm:ss',
  },
  /** 是否范围选择 */
  range: {
    type: Boolean,
    default: false,
  },
  /** 范围开始占位符 */
  startPlaceholder: {
    type: String,
    default: '开始时间',
  },
  /** 范围结束占位符 */
  endPlaceholder: {
    type: String,
    default: '结束时间',
  },
  /** 步长（秒） */
  step: {
    type: Number,
    default: 1,
  },
  /** 是否回退到原生 input[type=time] */
  native: {
    type: Boolean,
    default: false,
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
}

export type TimePickerProps = ExtractPropTypes<typeof timePickerProps>

export const timePickerEmits = {
  'update:modelValue': (val: string | string[] | Date | null) => true,
  change: (val: string | string[] | Date | null) => true,
}

export type TimePickerEmits = typeof timePickerEmits

interface TimeParts {
  hour: number
  minute: number
  second: number
}

const pad2 = (n: number): string => String(n).padStart(2, '0')

const clampInt = (n: number, min: number, max: number): number =>
  Math.min(Math.max(Math.trunc(n), min), max)

const formatTimeValue = (str: string, valueFormat: string): string => {
  // 简化实现：始终返回 HH:mm:ss 格式
  if (!str) return ''
  // 如果已是 HH:mm 格式，补全 :ss
  if (/^\d{2}:\d{2}$/.test(str)) {
    return `${str}:00`
  }
  return str
}

const parseTime = (val: string | Date | null | undefined): TimeParts | null => {
  if (!val) return null
  if (val instanceof Date) {
    return { hour: val.getHours(), minute: val.getMinutes(), second: val.getSeconds() }
  }
  const match = String(val).match(/(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/)
  if (!match) return null
  return {
    hour: clampInt(parseInt(match[1], 10), 0, 23),
    minute: clampInt(parseInt(match[2], 10), 0, 59),
    second: clampInt(parseInt(match[3] ?? '0', 10), 0, 59),
  }
}

const toTimeString = (parts: TimeParts): string =>
  `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`

/**
 * TSElement TimePicker 时间选择器
 * 默认自绘时/分/秒三列面板，可通过 native 回退原生 input[type=time]
 */
export const TimePicker = defineComponent({
  name: 'TsTimePicker',
  props: timePickerProps,
  emits: timePickerEmits,
  setup(props, { emit }) {
    const focused = ref(false)
    const visible = ref(false)
    const rootRef = ref<HTMLElement | null>(null)
    const triggerRef = ref<HTMLElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)

    const hasValue = ref(false)
    const parts = ref<TimeParts>({ hour: 0, minute: 0, second: 0 })
    const currentColumn = ref(0)

    const nativeMode = computed(() => props.native || props.range)
    const showSeconds = computed(() => /s/i.test(props.format))
    const columnCount = computed(() => (showSeconds.value ? 3 : 2))

    // 将 modelValue 转换为原生 input[type=time] 可接受的 HH:mm 或 HH:mm:ss 格式
    const toNativeTime = (val: string | Date | null | undefined): string => {
      if (!val) return ''
      if (val instanceof Date) {
        return `${pad2(val.getHours())}:${pad2(val.getMinutes())}:${pad2(val.getSeconds())}`
      }
      return formatTimeValue(String(val), props.valueFormat)
    }

    const toRangeArr = (val: unknown): string[] => {
      if (Array.isArray(val)) {
        return [toNativeTime(val[0]), toNativeTime(val[1])]
      }
      return ['', '']
    }

    const singleValue = computed(() => toNativeTime(props.modelValue as string | Date))
    const rangeValues = computed(() => toRangeArr(props.modelValue))

    const syncFromModel = (val: string | Date | null | undefined) => {
      const parsed = parseTime(val)
      hasValue.value = parsed !== null
      parts.value = parsed ?? { hour: 0, minute: 0, second: 0 }
    }

    watch(() => props.modelValue, syncFromModel, { immediate: true })

    const displayValue = computed(() => {
      if (!hasValue.value) return ''
      const p = parts.value
      return showSeconds.value
        ? `${pad2(p.hour)}:${pad2(p.minute)}:${pad2(p.second)}`
        : `${pad2(p.hour)}:${pad2(p.minute)}`
    })

    const emitTime = () => {
      hasValue.value = true
      const formatted = toTimeString(parts.value)
      emit('update:modelValue', formatted)
      emit('change', formatted)
    }

    const updatePosition = () => {
      const targetEl = popperRef.value
      const referenceEl = triggerRef.value
      if (!targetEl || !referenceEl) return
      try {
        const pos = computePosition({
          target: targetEl,
          reference: referenceEl,
          placement: 'bottom-start',
          offset: 4,
          autoFlip: true,
        })
        targetEl.style.top = `${pos.top}px`
        targetEl.style.left = `${pos.left}px`
      } catch {
        // 忽略定位错误
      }
    }

    watch(visible, (val) => {
      if (val) nextTick(updatePosition)
    })

    const togglePanel = () => {
      if (props.disabled) return
      visible.value = !visible.value
    }

    const selectPart = (column: number, value: number) => {
      currentColumn.value = column
      const next = { ...parts.value }
      if (column === 0) next.hour = value
      else if (column === 1) next.minute = value
      else next.second = value
      parts.value = next
      emitTime()
    }

    const stepColumn = (delta: number) => {
      const column = Math.min(currentColumn.value, columnCount.value - 1)
      const next = { ...parts.value }
      if (column === 0) {
        next.hour = (next.hour + delta + 24) % 24
      } else if (column === 1) {
        next.minute = (next.minute + delta + 60) % 60
      } else {
        next.second = (next.second + delta + 60) % 60
      }
      parts.value = next
      emitTime()
    }

    const handleKeydown = (e: KeyboardEvent) => {
      if (props.disabled) return
      if (!visible.value) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault()
          visible.value = true
        }
        return
      }
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault()
          stepColumn(1)
          break
        case 'ArrowDown':
          e.preventDefault()
          stepColumn(-1)
          break
        case 'ArrowLeft':
          e.preventDefault()
          currentColumn.value = Math.max(0, currentColumn.value - 1)
          break
        case 'ArrowRight':
          e.preventDefault()
          currentColumn.value = Math.min(columnCount.value - 1, currentColumn.value + 1)
          break
        case 'Escape':
          e.preventDefault()
          visible.value = false
          break
        default:
          break
      }
    }

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      hasValue.value = false
      parts.value = { hour: 0, minute: 0, second: 0 }
      visible.value = false
      if (props.range) {
        emit('update:modelValue', ['', ''])
        emit('change', ['', ''])
      } else {
        emit('update:modelValue', '')
        emit('change', '')
      }
    }

    const handleSingleChange = (e: Event) => {
      const target = e.target as HTMLInputElement
      const formatted = formatTimeValue(target.value, props.valueFormat)
      emit('update:modelValue', formatted)
      emit('change', formatted)
    }

    const handleRangeChange = (index: 0 | 1) => (e: Event) => {
      const target = e.target as HTMLInputElement
      const arr = [...rangeValues.value]
      arr[index] = formatTimeValue(target.value, props.valueFormat)
      const [start, end] = arr
      emit('update:modelValue', [start, end])
      emit('change', [start, end])
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
        visible.value = false
        focused.value = false
      }
    }

    onMounted(() => {
      if (typeof document !== 'undefined') {
        document.addEventListener('click', handleClickOutside)
      }
    })

    onBeforeUnmount(() => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('click', handleClickOutside)
      }
    })

    const classes = computed(() => [
      'ts-time-picker',
      {
        'ts-time-picker--disabled': props.disabled,
        'ts-time-picker--focused': focused.value,
        'ts-time-picker--range': props.range,
      },
      props.class,
    ])

    const renderClockIcon = (): VNode =>
      h(
        'svg',
        {
          class: 'ts-time-picker__clock-icon',
          viewBox: '0 0 24 24',
          'aria-hidden': 'true',
        },
        [
          h('circle', {
            cx: '12',
            cy: '12',
            r: '9',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '1.8',
          }),
          h('path', {
            d: 'M12 7v5l3.5 2',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '1.8',
            'stroke-linecap': 'round',
          }),
        ]
      )

    const renderItems = (column: number, max: number): VNode[] => {
      const selected = column === 0 ? parts.value.hour : column === 1 ? parts.value.minute : parts.value.second
      const nodes: VNode[] = []
      for (let i = 0; i <= max; i += 1) {
        nodes.push(
          h(
            'div',
            {
              key: i,
              class: ['ts-time-picker__item', { 'is-active': selected === i }],
              'data-value': i,
              onClick: () => selectPart(column, i),
            },
            pad2(i)
          )
        )
      }
      return nodes
    }

    const renderColumn = (column: number, max: number): VNode =>
      h(
        'div',
        {
          key: column,
          class: ['ts-time-picker__column', { 'is-active': currentColumn.value === column }],
          'data-column': column,
        },
        renderItems(column, max)
      )

    const renderPanel = (): VNode | null => {
      if (!visible.value) return null
      const columns: VNode[] = [renderColumn(0, 23), renderColumn(1, 59)]
      if (showSeconds.value) columns.push(renderColumn(2, 59))
      return h(
        'div',
        {
          ref: popperRef,
          class: 'ts-time-picker__popper',
        },
        h(
          'div',
          {
            class: 'ts-time-picker__panel',
            tabindex: 0,
            onKeydown: handleKeydown,
          },
          columns
        )
      )
    }

    const renderTrigger = (): VNode =>
      h(
        'div',
        {
          ref: triggerRef,
          class: 'ts-time-picker__trigger',
          onClick: togglePanel,
        },
        [
          h('input', {
            class: 'ts-time-picker__input',
            readonly: true,
            disabled: props.disabled,
            value: displayValue.value,
            placeholder: props.placeholder,
            onFocus: () => (focused.value = true),
            onBlur: () => (focused.value = false),
            onKeydown: handleKeydown,
          }),
          h('span', { class: 'ts-time-picker__clock' }, [renderClockIcon()]),
        ]
      )

    const renderNative = (): VNode => {
      const children: VNode[] = []

      if (!props.range) {
        children.push(
          h('input', {
            type: 'time',
            class: 'ts-time-picker__input',
            value: singleValue.value,
            disabled: props.disabled,
            step: props.step,
            onInput: handleSingleChange,
            onFocus: () => (focused.value = true),
            onBlur: () => (focused.value = false),
            placeholder: props.placeholder,
          })
        )
      } else {
        children.push(
          h('input', {
            type: 'time',
            class: 'ts-time-picker__input',
            value: rangeValues.value[0],
            disabled: props.disabled,
            step: props.step,
            onInput: handleRangeChange(0),
            onFocus: () => (focused.value = true),
            onBlur: () => (focused.value = false),
            placeholder: props.startPlaceholder,
          }),
          h('span', { class: 'ts-time-picker__separator' }, '-'),
          h('input', {
            type: 'time',
            class: 'ts-time-picker__input',
            value: rangeValues.value[1],
            disabled: props.disabled,
            step: props.step,
            onInput: handleRangeChange(1),
            onFocus: () => (focused.value = true),
            onBlur: () => (focused.value = false),
            placeholder: props.endPlaceholder,
          })
        )
      }

      const hasAny = props.range
        ? Boolean(rangeValues.value[0] || rangeValues.value[1])
        : Boolean(singleValue.value)
      if (props.clearable && hasAny) {
        children.push(
          h(
            'span',
            {
              class: 'ts-time-picker__clear',
              onClick: handleClear,
            },
            '×'
          )
        )
      }

      return h('div', { class: classes.value }, children)
    }

    return () => {
      if (nativeMode.value) return renderNative()

      const children: VNode[] = [renderTrigger()]
      if (props.clearable && hasValue.value) {
        children.push(
          h(
            'span',
            {
              class: 'ts-time-picker__clear',
              onClick: handleClear,
            },
            '×'
          )
        )
      }
      const panel = renderPanel()
      if (panel) children.push(panel)

      return h(
        'div',
        {
          ref: rootRef,
          class: classes.value,
        },
        children
      )
    }
  },
})

export function installTimePicker(app: App) {
  app.component(TimePicker.name!, TimePicker)
}

export default TimePicker