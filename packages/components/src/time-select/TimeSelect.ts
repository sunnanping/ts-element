import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted } from 'vue'
import { isClient } from '@ts-element-ui/utils'

export const timeSelectProps = {
  /** 绑定值，格式 HH:mm */
  modelValue: {
    type: String as PropType<string | null>,
    default: null,
  },
  /** 起始时间 HH:mm */
  start: {
    type: String,
    default: '09:00',
  },
  /** 步进 HH:mm */
  step: {
    type: String,
    default: '00:30',
  },
  /** 结束时间 HH:mm */
  end: {
    type: String,
    default: '18:00',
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
    default: '请选择时间',
  },
  /** 是否可编辑输入 */
  editable: {
    type: Boolean,
    default: true,
  },
}

export type TimeSelectProps = ExtractPropTypes<typeof timeSelectProps>

export const timeSelectEmits = {
  'update:modelValue': (value: string | null) => true,
  change: (value: string | null) => true,
}

export type TimeSelectEmits = typeof timeSelectEmits

/** 将 HH:mm 转为分钟数 */
function timeToMinutes(t: string): number {
  const parts = t.split(':').map((p) => parseInt(p, 10))
  if (parts.length < 2 || parts.some((n) => isNaN(n))) return 0
  return parts[0] * 60 + parts[1]
}

/** 将分钟数转为 HH:mm */
function minutesToTime(m: number): string {
  const h = Math.floor(m / 60)
  const mm = m % 60
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

/**
 * 根据 start / step / end 生成时间选项列表
 */
function generateTimeOptions(start: string, step: string, end: string): string[] {
  const startMin = timeToMinutes(start)
  const stepMin = Math.max(1, timeToMinutes(step))
  const endMin = timeToMinutes(end)
  if (endMin < startMin) return []
  const options: string[] = []
  for (let m = startMin; m <= endMin; m += stepMin) {
    options.push(minutesToTime(m))
  }
  // 确保 end 包含（若最后一项不等于 end 且步长不均匀）
  if (options.length > 0 && options[options.length - 1] !== minutesToTime(endMin)) {
    options.push(minutesToTime(endMin))
  }
  return options
}

/**
 * TSElement TimeSelect 时间选择组件
 * 根据 start/step/end 生成时间选项列表，简化版弹出层选择
 */
export const TimeSelect = defineComponent({
  name: 'TsTimeSelect',
  props: timeSelectProps,
  emits: timeSelectEmits,
  setup(props, { emit }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const wrapperRef = ref<HTMLElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)
    const inputRef = ref<HTMLInputElement | null>(null)
    const currentValue = ref<string | null>(props.modelValue)
    const inputValue = ref<string>(props.modelValue ?? '')

    watch(
      () => props.modelValue,
      (val) => {
        currentValue.value = val ?? null
        inputValue.value = val ?? ''
      },
      { immediate: true }
    )

    const options = computed(() => generateTimeOptions(props.start, props.step, props.end))

    const displayText = computed(() => currentValue.value ?? '')

    const parseInputTime = (text: string): string | null => {
      const match = text.trim().match(/^(\d{1,2}):(\d{1,2})$/)
      if (!match) return null
      const hour = Number(match[1])
      const minute = Number(match[2])
      if (hour > 23 || minute > 59) return null
      return minutesToTime(hour * 60 + minute)
    }

    const commitInput = () => {
      const parsed = parseInputTime(inputValue.value)
      const matched = parsed && options.value.includes(parsed) ? parsed : null
      if (!matched) {
        inputValue.value = currentValue.value ?? ''
        return
      }
      if (matched !== currentValue.value) {
        currentValue.value = matched
        emit('update:modelValue', matched)
        emit('change', matched)
      }
      inputValue.value = matched
      visible.value = false
    }

    const handleInput = (e: Event) => {
      inputValue.value = (e.target as HTMLInputElement).value
    }

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        commitInput()
      }
    }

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
      currentValue.value = null
      inputValue.value = ''
      emit('update:modelValue', null)
      emit('change', null)
    }

    const handleSelect = (opt: string) => {
      currentValue.value = opt
      inputValue.value = opt
      emit('update:modelValue', opt)
      emit('change', opt)
      visible.value = false
    }

    return () => {
      const classes = [
        'ts-time-select',
        {
          'ts-time-select--disabled': props.disabled,
          'ts-time-select--focus': visible.value,
          'ts-time-select--clearable': props.clearable && !!displayText.value,
        },
      ]

      let popperContent: any = null

      if (visible.value) {
        const optionNodes = options.value.map((opt) =>
          h(
            'div',
            {
              key: opt,
              class: [
                'ts-time-select__option',
                { 'is-active': currentValue.value === opt },
              ],
              onClick: () => handleSelect(opt),
            },
            opt
          )
        )

        popperContent = h(
          'div',
          {
            ref: popperRef,
            class: 'ts-time-select__popper',
          },
          h(
            'div',
            { class: 'ts-time-select__list' },
            optionNodes
          )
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
              class: 'ts-time-select__wrapper',
              onClick: togglePopper,
            },
            [
              h('span', {
                class: 'ts-time-select__selected',
                style: {
                  color: displayText.value ? '' : 'var(--ts-text-color-placeholder)',
                  display: props.editable ? 'none' : '',
                },
              }, displayText.value || props.placeholder),
              h('input', {
                ref: inputRef,
                class: 'ts-time-select__input',
                value: inputValue.value,
                placeholder: props.placeholder,
                readonly: !props.editable,
                disabled: props.disabled,
                style: { display: props.editable ? '' : 'none' },
                onInput: props.editable ? handleInput : undefined,
                onBlur: props.editable ? commitInput : undefined,
                onKeydown: props.editable ? handleKeydown : undefined,
              }),
              props.clearable && displayText.value
                ? h('i', {
                    class: 'ts-time-select__clear ts-icon-Close',
                    onClick: handleClear,
                  })
                : null,
              h('i', {
                class: ['ts-time-select__arrow', visible.value ? 'is-reverse' : '', 'ts-icon-ArrowDown'],
              }),
            ]
          ),
          popperContent,
        ]
      )
    }
  },
})

export function installTimeSelect(app: App) {
  app.component(TimeSelect.name!, TimeSelect)
}

export default TimeSelect
