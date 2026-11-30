import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed } from 'vue'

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

const pad2 = (n: number): string => String(n).padStart(2, '0')

const formatTimeValue = (str: string, valueFormat: string): string => {
  // 简化实现：始终返回 HH:mm:ss 格式
  if (!str) return ''
  // 如果已是 HH:mm 格式，补全 :ss
  if (/^\d{2}:\d{2}$/.test(str)) {
    return `${str}:00`
  }
  return str
}

/**
 * TSElement TimePicker 时间选择器
 * 简化版：基于原生 input[type=time] 实现
 */
export const TimePicker = defineComponent({
  name: 'TsTimePicker',
  props: timePickerProps,
  emits: timePickerEmits,
  setup(props, { emit }) {
    const focused = ref(false)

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

    const singleValue = computed(() => {
      if (props.range) return ''
      return toNativeTime(props.modelValue as string | Date)
    })

    const rangeValues = computed(() => {
      if (!props.range) return ['', '']
      return toRangeArr(props.modelValue)
    })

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

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      if (props.range) {
        emit('update:modelValue', ['', ''])
        emit('change', ['', ''])
      } else {
        emit('update:modelValue', '')
        emit('change', '')
      }
    }

    const classes = computed(() => [
      'ts-time-picker',
      {
        'ts-time-picker--disabled': props.disabled,
        'ts-time-picker--focused': focused.value,
        'ts-time-picker--range': props.range,
      },
      props.class,
    ])

    return () => {
      const children: any[] = []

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

        if (props.clearable && singleValue.value) {
          children.push(
            h('span', {
              class: 'ts-time-picker__clear',
              onClick: handleClear,
            }, '×')
          )
        }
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

        if (props.clearable && (rangeValues.value[0] || rangeValues.value[1])) {
          children.push(
            h('span', {
              class: 'ts-time-picker__clear',
              onClick: handleClear,
            }, '×')
          )
        }
      }

      return h(
        'div',
        {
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
