import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted } from 'vue'
import { createDate, formatDate, isValidDate, isClient } from '@ts-element/utils'

export const dateTimePickerProps = {
  /** 绑定值 */
  modelValue: {
    type: [String, Number, Date] as PropType<string | number | Date | null>,
    default: null,
  },
  /** 占位符 */
  placeholder: {
    type: String,
    default: '请选择日期时间',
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
  /** 显示格式（占位） */
  format: {
    type: String,
    default: 'YYYY-MM-DD HH:mm:ss',
  },
  /** 提交值的格式（空则返回 Date） */
  valueFormat: {
    type: String,
    default: '',
  },
}

export type DateTimePickerProps = ExtractPropTypes<typeof dateTimePickerProps>

export const dateTimePickerEmits = {
  'update:modelValue': (value: unknown) => true,
  change: (value: unknown) => true,
}

export type DateTimePickerEmits = typeof dateTimePickerEmits

/** 将 Date → 原生 datetime-local input 能接受的字符串 (YYYY-MM-DDTHH:mm:ss) */
function dateToInputValue(d: Date | null): string {
  if (!d || !isValidDate(d)) return ''
  return formatDate(d, 'YYYY-MM-DDTHH:mm:ss')
}

/** 原生 input value → Date */
function inputValueToDate(val: string): Date | null {
  if (!val) return null
  const normalized = val.replace('T', ' ')
  const d = createDate(normalized)
  return isValidDate(d) ? d : null
}

/**
 * TSElement DateTimePicker 日期时间选择器
 * 简化实现：原生 input[type=datetime-local] 包装
 */
export const DateTimePicker = defineComponent({
  name: 'TsDateTimePicker',
  props: dateTimePickerProps,
  emits: dateTimePickerEmits,
  setup(props, { emit }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const wrapperRef = ref<HTMLElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)

    const currentDate = ref<Date | null>(null)

    watch(
      () => props.modelValue,
      (val) => {
        currentDate.value = val ? createDate(val as any) : null
      },
      { immediate: true }
    )

    const displayText = computed(() => {
      if (!currentDate.value) return ''
      const fmt = props.valueFormat || props.format
      return formatDate(currentDate.value, fmt)
    })

    const handleClickOutside = (e: MouseEvent) => {
      if (
        wrapperRef.value &&
        !wrapperRef.value.contains(e.target as Node) &&
        popperRef.value &&
        !popperRef.value.contains(e.target as Node)
      ) {
        visible.value = false
      }
    }

    onMounted(() => {
      if (typeof document !== 'undefined') {
        document.addEventListener('click', handleClickOutside)
      }
    })

    const togglePopper = () => {
      if (props.disabled) return
      visible.value = !visible.value
    }

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      if (props.disabled) return
      currentDate.value = null
      emit('update:modelValue', null)
      emit('change', null)
    }

    return () => {
      const classes = [
        'ts-date-time-picker',
        {
          'ts-date-time-picker--disabled': props.disabled,
          'ts-date-time-picker--focus': visible.value,
          'ts-date-time-picker--clearable': props.clearable && !!displayText.value,
        },
      ]

      let popperContent: any = null

      if (visible.value) {
        popperContent = h(
          'div',
          {
            ref: popperRef,
            class: 'ts-date-time-picker__popper',
          },
          h('input', {
            type: 'datetime-local',
            class: 'ts-date-time-picker__native',
            value: dateToInputValue(currentDate.value),
            onInput: (e: Event) => {
              const d = inputValueToDate((e.target as HTMLInputElement).value)
              currentDate.value = d
              // 提交值
              if (props.valueFormat) {
                emit('update:modelValue', d ? formatDate(d, props.valueFormat) : null)
                emit('change', d ? formatDate(d, props.valueFormat) : null)
              } else {
                emit('update:modelValue', d)
                emit('change', d)
              }
              visible.value = false
            },
          })
        )
      }

      return h(
        'div',
        {
          ref: wrapperRef,
          class: classes,
        },
        [
          h(
            'div',
            {
              class: 'ts-date-time-picker__wrapper',
              onClick: togglePopper,
            },
            [
              h('span', {
                class: 'ts-date-time-picker__selected',
                style: { color: displayText.value ? '' : 'var(--ts-text-color-placeholder)' },
              }, displayText.value || props.placeholder),
              props.clearable && displayText.value
                ? h('i', {
                    class: 'ts-date-time-picker__clear ts-icon-Close',
                    onClick: handleClear,
                  })
                : null,
              h('i', {
                class: ['ts-date-time-picker__arrow', visible.value ? 'is-reverse' : '', 'ts-icon-ArrowDown'],
              }),
            ]
          ),
          popperContent,
        ]
      )
    }
  },
})

export function installDateTimePicker(app: App) {
  app.component(DateTimePicker.name!, DateTimePicker)
}

export default DateTimePicker
