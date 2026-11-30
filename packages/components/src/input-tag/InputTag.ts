import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed } from 'vue'

export const inputTagProps = {
  /** 标签值数组 */
  modelValue: {
    type: Array as PropType<string[]>,
    default: () => [],
  },
  /** 占位符 */
  placeholder: {
    type: String,
    default: '请输入后回车添加',
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 是否可清空 */
  clearable: {
    type: Boolean,
    default: false,
  },
  /** 最大标签数量，0 表示不限制 */
  max: {
    type: Number,
    default: 0,
  },
  /** 触发添加的按键 */
  triggerKeys: {
    type: Array as PropType<string[]>,
    default: () => ['Enter'],
  },
  /** 是否允许重复标签 */
  allowDuplicates: {
    type: Boolean,
    default: false,
  },
  /** 标签前后空格是否 trim */
  trim: {
    type: Boolean,
    default: true,
  },
  /** 失焦时自动添加 */
  addOnBlur: {
    type: Boolean,
    default: false,
  },
}

export type InputTagProps = ExtractPropTypes<typeof inputTagProps>

export const inputTagEmits = {
  'update:modelValue': (value: string[]) => true,
  change: (value: string[]) => true,
  add: (tag: string) => true,
  remove: (tag: string) => true,
  clear: () => true,
  blur: () => true,
  focus: () => true,
  exceed: () => true,
}
export type InputTagEmits = typeof inputTagEmits

/**
 * TSElement InputTag - 标签输入框
 * 用户手动输入标签，回车添加
 */
export const InputTag = defineComponent({
  name: 'TsInputTag',
  props: inputTagProps,
  emits: inputTagEmits,
  setup(props, { emit }) {
    const inputValue = ref('')
    const isFocused = ref(false)

    const innerValue = computed(() => {
      return Array.isArray(props.modelValue) ? props.modelValue : []
    })

    const classes = computed(() => [
      'ts-input-tag',
      {
        'is-focus': isFocused.value,
        'is-disabled': props.disabled,
        'is-clearable': props.clearable && innerValue.value.length > 0,
        'is-max': props.max > 0 && innerValue.value.length >= props.max,
      },
    ])

    const addTag = () => {
      let val = inputValue.value
      if (props.trim) val = val.trim()
      if (!val) return

      if (props.max > 0 && innerValue.value.length >= props.max) {
        emit('exceed')
        return
      }

      if (!props.allowDuplicates && innerValue.value.includes(val)) {
        inputValue.value = ''
        return
      }

      const newArr = [...innerValue.value, val]
      emit('update:modelValue', newArr)
      emit('change', newArr)
      emit('add', val)
      inputValue.value = ''
    }

    const removeTag = (tag: string, index: number, e: MouseEvent) => {
      e.stopPropagation()
      if (props.disabled) return
      const newArr = [...innerValue.value]
      newArr.splice(index, 1)
      emit('update:modelValue', newArr)
      emit('change', newArr)
      emit('remove', tag)
    }

    const handleInput = (e: Event) => {
      const target = e.target as HTMLInputElement
      inputValue.value = target.value
    }

    const handleKeydown = (e: KeyboardEvent) => {
      if (props.disabled) return
      if (props.triggerKeys.includes(e.key)) {
        e.preventDefault()
        addTag()
      } else if (e.key === 'Backspace' && !inputValue.value && innerValue.value.length > 0) {
        const lastIndex = innerValue.value.length - 1
        const removed = innerValue.value[lastIndex]
        const newArr = innerValue.value.slice(0, -1)
        emit('update:modelValue', newArr)
        emit('change', newArr)
        emit('remove', removed)
      }
    }

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      if (props.disabled) return
      emit('update:modelValue', [])
      emit('change', [])
      emit('clear')
      inputValue.value = ''
    }

    const handleFocus = () => {
      isFocused.value = true
      emit('focus')
    }

    const handleBlur = () => {
      isFocused.value = false
      if (props.addOnBlur && inputValue.value.trim()) {
        addTag()
      }
      emit('blur')
    }

    return () => {
      const tags = innerValue.value
      const isFull = props.max > 0 && tags.length >= props.max

      return h('div', { class: classes.value }, [
        // Tags
        ...tags.map((tag, index) =>
          h(
            'span',
            { class: 'ts-input-tag__item' },
            [
              h('span', { class: 'ts-input-tag__label' }, tag),
              h('i', {
                class: 'ts-input-tag__close ts-icon-Close',
                onClick: (e: MouseEvent) => removeTag(tag, index, e),
                role: 'button',
                tabindex: 0,
              }),
            ]
          )
        ),
        // Input
        h('input', {
          class: 'ts-input-tag__input',
          value: inputValue.value,
          placeholder: tags.length === 0 ? props.placeholder : '',
          disabled: props.disabled || isFull,
          onInput: handleInput,
          onKeydown: handleKeydown,
          onFocus: handleFocus,
          onBlur: handleBlur,
        }),
        // Clear
        props.clearable && tags.length > 0
          ? h('i', {
              class: 'ts-input-tag__clear ts-icon-Close',
              onClick: handleClear,
              role: 'button',
              tabindex: 0,
            })
          : null,
      ])
    }
  },
})

export function installInputTag(app: App) {
  app.component(InputTag.name!, InputTag)
}

export default InputTag
