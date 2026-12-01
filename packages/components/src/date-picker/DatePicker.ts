import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted } from 'vue'
import { createDate, formatDate, isValidDate, isClient } from '@ts-element/utils'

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
    case 'daterange': return 'date' // range 内部自己拆成两个
    default: return 'date'
  }
}

function getFormat(type: DatePickerType): string {
  switch (type) {
    case 'date': return 'YYYY-MM-DD'
    case 'datetime': return 'YYYY-MM-DD HH:mm:ss'
    case 'month': return 'YYYY-MM'
    case 'year': return 'YYYY'
    case 'week': return 'YYYY-Www' // 简化：用 start of week 的 YYYY-MM-DD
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
  if (type === 'datetime') val = val.replace('T', ' ')
  const d = createDate(val)
  return isValidDate(d) ? d : null
}

/**
 * TSElement DatePicker（简化版）
 * 用原生 input[type=date] + createDate/formatDate 做基础替换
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

    // 当前选中值（解析后 Date / Date[]）
    const singleDate = ref<Date | null>(null)
    const rangeDates = ref<[Date | null, Date | null]>([null, null])

    watch(
      () => props.modelValue,
      (val) => {
        if (isRangeType(props.type)) {
          if (Array.isArray(val)) {
            rangeDates.value = [
              val[0] ? createDate(val[0] as any) : null,
              val[1] ? createDate(val[1] as any) : null,
            ]
          } else {
            rangeDates.value = [null, null]
          }
        } else {
          singleDate.value = val ? createDate(val as any) : null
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
      } else {
        if (!singleDate.value) return ''
        return formatDate(singleDate.value, fmt)
      }
    })

    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
        if (popperRef.value && !popperRef.value.contains(e.target as Node)) {
          visible.value = false
          emit('visibleChange', false)
        }
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    const togglePopper = () => {
      if (props.disabled) return
      visible.value = !visible.value
      emit('visibleChange', visible.value)
    }

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      if (props.disabled) return
      if (isRangeType(props.type)) {
        rangeDates.value = [null, null]
        emit('update:modelValue', [null, null])
        emit('change', [null, null])
      } else {
        singleDate.value = null
        emit('update:modelValue', null)
        emit('change', null)
      }
    }

    const handleShortcut = (shortcut: DatePickerShortcut) => {
      const val = typeof shortcut.value === 'function' ? shortcut.value() : shortcut.value
      if (Array.isArray(val)) {
        const [s, e] = val as Date[]
        rangeDates.value = [s || null, e || null]
        emit('update:modelValue', [s, e])
        emit('change', [s, e])
      } else {
        singleDate.value = val as Date
        emit('update:modelValue', val)
        emit('change', val)
      }
      visible.value = false
      emit('visibleChange', false)
    }

    return () => {
      const classes = [
        'ts-date-picker',
        `ts-date-picker--${props.size}`,
        {
          'ts-date-picker--disabled': props.disabled,
          'ts-date-picker--focus': visible.value,
          'ts-date-picker--clearable': props.clearable && !!displayText.value,
        },
      ]

      // ============ 非 range 模式 ============
      let popperContent: any = null

      if (visible.value) {
        const content: any[] = []

        // shortcuts
        if (props.shortcuts.length > 0) {
          content.push(
            h('div', { class: 'ts-date-picker__shortcuts' },
              props.shortcuts.map((s) =>
                h(
                  'span',
                  {
                    key: s.text,
                    class: 'ts-date-picker__shortcut',
                    onClick: () => handleShortcut(s),
                  },
                  s.text
                )
              )
            )
          )
        }

        if (isRangeType(props.type)) {
          // range 模式：两个原生 input
          content.push(
            h('div', { class: 'ts-date-picker__range' }, [
              h('div', { class: 'ts-date-picker__range-item' }, [
                h('span', { class: 'ts-date-picker__range-label' }, props.startPlaceholder),
                h('input', {
                  type: 'date',
                  class: 'ts-date-picker__native',
                  value: dateToInputValue('date', rangeDates.value[0]),
                  onInput: (e: Event) => {
                    const d = inputValueToDate('date', (e.target as HTMLInputElement).value)
                    rangeDates.value = [d, rangeDates.value[1]]
                    emit('update:modelValue', [d, rangeDates.value[1]])
                    emit('change', [d, rangeDates.value[1]])
                  },
                }),
              ]),
              h('span', { class: 'ts-date-picker__separator' }, '至'),
              h('div', { class: 'ts-date-picker__range-item' }, [
                h('span', { class: 'ts-date-picker__range-label' }, props.endPlaceholder),
                h('input', {
                  type: 'date',
                  class: 'ts-date-picker__native',
                  value: dateToInputValue('date', rangeDates.value[1]),
                  onInput: (e: Event) => {
                    const d = inputValueToDate('date', (e.target as HTMLInputElement).value)
                    rangeDates.value = [rangeDates.value[0], d]
                    emit('update:modelValue', [rangeDates.value[0], d])
                    emit('change', [rangeDates.value[0], d])
                  },
                }),
              ]),
            ])
          )
        } else {
          // 非 range：单 input
          content.push(
            h('input', {
              type: getInputType(props.type),
              class: 'ts-date-picker__native',
              value: dateToInputValue(props.type, singleDate.value),
              onInput: (e: Event) => {
                const d = inputValueToDate(props.type, (e.target as HTMLInputElement).value)
                singleDate.value = d
                emit('update:modelValue', d)
                emit('change', d)
                visible.value = false
                emit('visibleChange', false)
              },
            })
          )
        }

        popperContent = h(
          'div',
          {
            ref: popperRef,
            class: ['ts-date-picker__popper', props.popperClass],
          },
          content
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
              class: 'ts-date-picker__wrapper',
              onClick: togglePopper,
            },
            [
              h('span', {
                class: 'ts-date-picker__selected',
                style: { color: displayText.value ? '' : 'var(--ts-text-color-placeholder)' },
              }, displayText.value || (isRangeType(props.type) ? `${props.startPlaceholder} ~ ${props.endPlaceholder}` : props.placeholder)),
              props.clearable && displayText.value
                ? h('i', {
                    class: 'ts-date-picker__clear ts-icon-Close',
                    onClick: handleClear,
                  })
                : null,
              h('i', {
                class: ['ts-date-picker__arrow', visible.value ? 'is-reverse' : '', 'ts-icon-ArrowDown'],
              }),
            ]
          ),
          popperContent,
        ]
      )
    }
  },
})

export function installDatePicker(app: App) {
  app.component(DatePicker.name!, DatePicker)
}

export default DatePicker
