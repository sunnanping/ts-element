import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, computed, h, ref, watch, nextTick } from 'vue'
import { useFormValidate } from '../form/Form'

export type InputSize = 'large' | 'default' | 'small'
export type InputType = 'text' | 'password' | 'textarea' | 'number' | 'email' | 'url' | 'tel' | 'search' | 'date'

export const inputProps = {
  modelValue: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  type: {
    type: String as PropType<InputType>,
    default: 'text',
  },
  size: {
    type: String as PropType<InputSize>,
    default: 'default',
  },
  placeholder: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  clearable: {
    type: Boolean,
    default: false,
  },
  showPassword: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  maxlength: {
    type: Number,
    default: undefined,
  },
  minlength: {
    type: Number,
    default: undefined,
  },
  autofocus: {
    type: Boolean,
    default: false,
  },
  autocomplete: {
    type: String,
    default: 'off',
  },
  name: {
    type: String,
    default: '',
  },
  form: {
    type: String,
    default: '',
  },
  max: {
    type: [String, Number],
    default: undefined,
  },
  min: {
    type: [String, Number],
    default: undefined,
  },
  step: {
    type: [String, Number],
    default: undefined,
  },
  prefixIcon: {
    type: [String, Object],
    default: '',
  },
  suffixIcon: {
    type: [String, Object],
    default: '',
  },
  prefix: {
    type: [String, Object],
    default: '',
  },
  suffix: {
    type: [String, Object],
    default: '',
  },
  prepend: {
    type: [String, Object],
    default: '',
  },
  append: {
    type: [String, Object],
    default: '',
  },
  inputStyle: {
    type: Object as PropType<CSSProperties>,
    default: () => ({}),
  },
  autosize: {
    type: [Boolean, Object] as PropType<boolean | { minRows?: number; maxRows?: number }>,
    default: false,
  },
  resize: {
    type: String as PropType<'none' | 'both' | 'horizontal' | 'vertical'>,
    default: 'none',
  },
  validateEvent: {
    type: Boolean,
    default: true,
  },
  tabindex: {
    type: [String, Number],
    default: undefined,
  },
}

export type InputProps = ExtractPropTypes<typeof inputProps>

export const inputEmits = {
  'update:modelValue': (value: string | number) => true,
  focus: (event: FocusEvent) => true,
  blur: (event: FocusEvent) => true,
  input: (value: string | number, event: Event) => true,
  change: (value: string | number) => true,
  clear: () => true,
  keydown: (event: KeyboardEvent) => true,
}

export type InputEmits = typeof inputEmits

/**
 * TSElement Input 组件
 */
export const Input = defineComponent({
  name: 'TsInput',
  props: inputProps,
  emits: inputEmits,
  setup(props, { emit, slots, attrs }) {
    const isFocused = ref(false)
    const innerValue = ref<string>(String(props.modelValue ?? ''))
    const passwordVisible = ref(false)
    const textareaRef = ref<HTMLTextAreaElement | null>(null)
    const triggerFormValidate = useFormValidate()

    /** textarea 自适应高度：根据内容高度在 minRows/maxRows 之间伸缩 */
    const adjustTextareaHeight = () => {
      const el = textareaRef.value
      if (!el || props.type !== 'textarea' || !props.autosize) return

      const { minRows, maxRows } = typeof props.autosize === 'object' ? props.autosize : {}
      const style = window.getComputedStyle(el)
      const lineHeight = parseFloat(style.lineHeight) || 22
      const box = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0)
        + (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0)

      el.style.height = 'auto'
      let height = el.scrollHeight
      if (minRows) height = Math.max(height, minRows * lineHeight + box)
      if (maxRows) {
        height = Math.min(height, maxRows * lineHeight + box)
        el.style.overflowY = el.scrollHeight > height ? 'auto' : 'hidden'
      }
      el.style.height = `${height}px`
    }

    watch(
      () => [props.modelValue, props.autosize] as const,
      () => nextTick(adjustTextareaHeight),
      { immediate: true }
    )

    watch(
      () => props.modelValue,
      (val) => {
        innerValue.value = String(val)
      }
    )

    const classes = computed(() => {
      const isTextarea = props.type === 'textarea'
      return [
        'ts-input',
        {
          [`ts-input--${props.size}`]: props.size !== 'default',
          'ts-input--focus': isFocused.value,
          'ts-input--disabled': props.disabled,
          'ts-input--readonly': props.readonly,
          'ts-input--clearable': props.clearable && innerValue.value,
          'ts-textarea': isTextarea,
        },
      ]
    })

    const showPassword = computed(() => props.showPassword && props.type === 'password')

    const onFocus = (e: FocusEvent) => {
      isFocused.value = true
      emit('focus', e)
    }

    const onBlur = (e: FocusEvent) => {
      isFocused.value = false
      emit('blur', e)
      emit('change', innerValue.value)
      if (props.validateEvent) triggerFormValidate()
    }

    const onInput = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement
      innerValue.value = target.value
      emit('input', innerValue.value, e)
      emit('update:modelValue', innerValue.value)
      if (props.type === 'textarea' && props.autosize) nextTick(adjustTextareaHeight)
    }

    const onClear = () => {
      innerValue.value = ''
      emit('update:modelValue', '')
      emit('clear')
    }

    const onKeydown = (e: KeyboardEvent) => {
      emit('keydown', e)
    }

    const togglePassword = () => {
      passwordVisible.value = !passwordVisible.value
    }

    const inputType = computed(() => {
      if (props.type === 'password' && showPassword.value) {
        return passwordVisible.value ? 'text' : 'password'
      }
      return props.type
    })

    return () => {
      const isTextarea = props.type === 'textarea'

      if (isTextarea) {
        return h('div', { class: classes.value }, [
          h('textarea', {
            ...attrs,
            ref: textareaRef,
            value: innerValue.value,
            class: 'ts-input__inner',
            style: {
              ...props.inputStyle,
              resize: props.resize,
            },
            placeholder: props.placeholder,
            disabled: props.disabled,
            readonly: props.readonly,
            maxlength: props.maxlength,
            minlength: props.minlength,
            autofocus: props.autofocus,
            autocomplete: props.autocomplete,
            name: props.name,
            form: props.form,
            tabindex: props.tabindex,
            onFocus,
            onBlur,
            onInput,
            onKeydown,
          }),
          props.maxlength !== undefined
            ? h('span', { class: 'ts-input__count' }, `${innerValue.value.length}/${props.maxlength}`)
            : null,
        ])
      }

      // 普通 Input
      const children: any[] = []

      // prepend
      if (props.prepend || slots.prepend) {
        children.push(
          h('div', { class: 'ts-input__prepend' }, slots.prepend ? slots.prepend() : props.prepend)
        )
      }

      // 前置图标
      if (props.prefixIcon || slots.prefix) {
        children.push(
          h('span', { class: 'ts-input__prefix' }, [
            slots.prefix ? slots.prefix() : h('i', { class: `ts-icon-${props.prefixIcon}` }),
          ])
        )
      }

      // prefix 插槽/属性
      if (props.prefix || slots.prefixInner) {
        children.push(
          h('span', { class: 'ts-input__prefix-inner' }, slots.prefixInner ? slots.prefixInner() : props.prefix)
        )
      }

      // 核心 input
      children.push(
        h('input', {
          ...attrs,
          value: innerValue.value,
          type: inputType.value,
          class: 'ts-input__inner',
          style: props.inputStyle,
          placeholder: props.placeholder,
          disabled: props.disabled,
          readonly: props.readonly,
          maxlength: props.maxlength,
          minlength: props.minlength,
          autofocus: props.autofocus,
          autocomplete: props.autocomplete,
          name: props.name,
          form: props.form,
          max: props.max,
          min: props.min,
          step: props.step,
          tabindex: props.tabindex,
          onFocus,
          onBlur,
          onInput,
          onKeydown,
        })
      )

      // suffix
      if (props.suffix || slots.suffix) {
        children.push(
          h('span', { class: 'ts-input__suffix' }, slots.suffix ? slots.suffix() : props.suffix)
        )
      }

      // show password
      if (showPassword.value) {
        children.push(
          h(
            'span',
            {
              class: 'ts-input__password',
              onClick: togglePassword,
              role: 'button',
              tabindex: 0,
            },
            [h('i', { class: `ts-icon-${passwordVisible.value ? 'View' : 'Hide'}` })]
          )
        )
      }

      // clearable
      if (props.clearable && innerValue.value && !props.disabled) {
        children.push(
          h(
            'span',
            {
              class: 'ts-input__clear',
              onClick: onClear,
              role: 'button',
              tabindex: 0,
            },
            [h('i', { class: 'ts-icon-Close' })]
          )
        )
      }

      // suffix icon
      if (props.suffixIcon && !showPassword.value) {
        children.push(
          h('span', { class: 'ts-input__suffix-icon' }, [
            h('i', { class: `ts-icon-${props.suffixIcon}` }),
          ])
        )
      }

      // append
      if (props.append || slots.append) {
        children.push(
          h('div', { class: 'ts-input__append' }, slots.append ? slots.append() : props.append)
        )
      }

      return h('div', { class: classes.value }, children)
    }
  },
})

export function installInput(app: App) {
  app.component(Input.name!, Input)
}

export default Input
