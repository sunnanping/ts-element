import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed, ref, watch } from 'vue'
import { clamp, toNumber } from '@ts-element/utils'

export type InputNumberControlsPosition = 'default' | 'right'
export type InputNumberSize = 'large' | 'default' | 'small'

export const inputNumberProps = {
  modelValue: {
    type: Number as PropType<number | undefined>,
    default: undefined,
  },
  min: {
    type: Number,
    default: -Infinity,
  },
  max: {
    type: Number,
    default: Infinity,
  },
  step: {
    type: Number,
    default: 1,
  },
  stepStrictly: {
    type: Boolean,
    default: false,
  },
  precision: {
    type: Number,
    default: undefined,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  controls: {
    type: Boolean,
    default: true,
  },
  controlsPosition: {
    type: String as PropType<InputNumberControlsPosition>,
    default: 'default',
  },
  size: {
    type: String as PropType<InputNumberSize>,
    default: 'default',
  },
  placeholder: {
    type: String,
    default: '',
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  name: {
    type: String,
    default: '',
  },
  maxlength: {
    type: [Number, String] as PropType<number | string>,
    default: undefined,
  },
}

export type InputNumberProps = ExtractPropTypes<typeof inputNumberProps>

export const inputNumberEmits = {
  'update:modelValue': (value: number | undefined) => true,
  change: (value: number | undefined) => true,
  blur: (e: FocusEvent) => true,
  focus: (e: FocusEvent) => true,
  input: (value: number | undefined) => true,
}

export type InputNumberEmits = typeof inputNumberEmits

function getPrecision(num: number): number {
  if (Number.isInteger(num)) return 0
  const str = num.toString()
  const idx = str.indexOf('.')
  return idx === -1 ? 0 : str.length - idx - 1
}

function toPrecision(num: number, precision: number): number {
  return Math.round(num * Math.pow(10, precision)) / Math.pow(10, precision)
}

/**
 * TSElement InputNumber 组件
 */
export const InputNumber = defineComponent({
  name: 'TsInputNumber',
  props: inputNumberProps,
  emits: inputNumberEmits,
  setup(props, { emit }) {
    const inputValue = ref<string>(
      props.modelValue !== undefined && props.modelValue !== null
        ? String(props.modelValue)
        : ''
    )
    const isFocused = ref(false)

    const precisionValue = computed(() => {
      if (props.precision !== undefined) return props.precision
      return Math.max(getPrecision(props.step), getPrecision(props.min), getPrecision(props.max))
    })

    watch(
      () => props.modelValue,
      (val) => {
        if (isFocused.value) return
        inputValue.value = val !== undefined && val !== null ? String(val) : ''
      }
    )

    const parseValue = (): number | undefined => {
      const trimmed = inputValue.value.trim()
      if (trimmed === '' || trimmed === '-') return undefined
      const n = parseFloat(trimmed)
      if (isNaN(n)) return undefined
      let v = clamp(n, props.min, props.max)
      if (props.precision !== undefined) {
        v = toPrecision(v, props.precision)
      } else if (precisionValue.value > 0) {
        v = toPrecision(v, precisionValue.value)
      }
      return v
    }

    const emitChange = () => {
      const v = parseValue()
      emit('update:modelValue', v)
      emit('change', v)
    }

    const handleInput = (e: Event) => {
      inputValue.value = (e.target as HTMLInputElement).value
      emit('input', parseValue())
    }

    const handleBlur = (e: FocusEvent) => {
      isFocused.value = false
      emitChange()
      emit('blur', e)
    }

    const handleFocus = (e: FocusEvent) => {
      isFocused.value = true
      emit('focus', e)
    }

    const calculateStep = (step: number): number => {
      if (props.stepStrictly && props.modelValue !== undefined) {
        // 向 min 对齐
        const base = isFinite(props.min) ? props.min : 0
        const remainder = (props.modelValue - base) % step
        return remainder === 0 ? step : remainder > step / 2 ? step - remainder : -remainder
      }
      return step
    }

    const increase = () => {
      if (props.disabled) return
      const current = props.modelValue ?? 0
      const step = calculateStep(props.step)
      let next = current + step
      next = clamp(next, props.min, props.max)
      if (props.precision !== undefined) {
        next = toPrecision(next, props.precision)
      } else if (precisionValue.value > 0) {
        next = toPrecision(next, precisionValue.value)
      }
      inputValue.value = String(next)
      emit('update:modelValue', next)
      emit('change', next)
    }

    const decrease = () => {
      if (props.disabled) return
      const current = props.modelValue ?? 0
      const step = calculateStep(props.step)
      let next = current - step
      next = clamp(next, props.min, props.max)
      if (props.precision !== undefined) {
        next = toPrecision(next, props.precision)
      } else if (precisionValue.value > 0) {
        next = toPrecision(next, precisionValue.value)
      }
      inputValue.value = String(next)
      emit('update:modelValue', next)
      emit('change', next)
    }

    const minDisabled = computed(() => {
      if (props.disabled) return true
      if (props.modelValue === undefined) return false
      return props.modelValue <= props.min
    })

    const maxDisabled = computed(() => {
      if (props.disabled) return true
      if (props.modelValue === undefined) return false
      return props.modelValue >= props.max
    })

    return () => {
      const controlsRight = props.controls && props.controlsPosition === 'right'
      const controlsDefault = props.controls && props.controlsPosition === 'default'

      const sizeCls = `ts-input-number--${props.size}`

      return h(
        'div',
        {
          class: [
            'ts-input-number',
            sizeCls,
            {
              'is-disabled': props.disabled,
              'is-focused': isFocused.value,
              'ts-input-number--controls-right': controlsRight,
              'ts-input-number--controls': controlsDefault,
            },
          ],
        },
        [
          // Decrease button
          controlsDefault
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'ts-input-number__decrease',
                  disabled: minDisabled.value,
                  onclick: decrease,
                },
                [h('i', { class: 'ts-icon-Minus' })]
              )
            : null,
          // Input
          h('input', {
            class: 'ts-input-number__input',
            type: 'text',
            value: inputValue.value,
            disabled: props.disabled,
            readonly: props.readonly,
            name: props.name,
            placeholder: props.placeholder,
            maxlength: props.maxlength as any,
            onInput: handleInput,
            onBlur: handleBlur,
            onFocus: handleFocus,
          }),
          // Increase button
          controlsDefault
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'ts-input-number__increase',
                  disabled: maxDisabled.value,
                  onclick: increase,
                },
                [h('i', { class: 'ts-icon-Plus' })]
              )
            : null,
          // Controls right style
          controlsRight
            ? h(
                'span',
                { class: 'ts-input-number__btn-group' },
                [
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'ts-input-number__increase',
                      disabled: maxDisabled.value,
                      onclick: increase,
                    },
                    [h('i', { class: 'ts-icon-ArrowUp' })]
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'ts-input-number__decrease',
                      disabled: minDisabled.value,
                      onclick: decrease,
                    },
                    [h('i', { class: 'ts-icon-ArrowDown' })]
                  ),
                ]
              )
            : null,
        ]
      )
    }
  },
})

export function installInputNumber(app: App) {
  app.component(InputNumber.name!, InputNumber)
}

export default InputNumber
