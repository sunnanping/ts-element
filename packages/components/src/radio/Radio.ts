import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted, onBeforeUnmount, inject, provide } from 'vue'

export type RadioSize = 'large' | 'default' | 'small'

interface RadioGroupContext {
  disabled: boolean
  fill: string
  textColor: string
}

const RadioGroupKey = Symbol('TsRadioGroup')

export const radioProps = {
  modelValue: {
    type: [String, Number, Boolean],
    default: '',
  },
  label: {
    type: [String, Number, Boolean] as PropType<string | number | boolean>,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  border: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<RadioSize>,
    default: 'default',
  },
  name: {
    type: String,
    default: '',
  },
  value: {
    type: [String, Number, Boolean] as PropType<string | number | boolean>,
    default: '',
  },
}

export type RadioProps = ExtractPropTypes<typeof radioProps>

export const radioEmits = {
  'update:modelValue': (value: string | number | boolean) => true,
  change: (value: string | number | boolean) => true,
}

/**
 * TSElement Radio 组件
 */
export const Radio = defineComponent({
  name: 'TsRadio',
  props: radioProps,
  emits: radioEmits,
  setup(props, { emit, slots }) {
    const group = inject<RadioGroupContext | null>(RadioGroupKey, null)
    const isDisabled = computed(() => props.disabled || !!group?.disabled)
    const isChecked = computed(() => props.modelValue === props.label || props.modelValue === props.value)

    const handleChange = () => {
      if (isDisabled.value) return
      const val = props.label || props.value
      emit('update:modelValue', val)
      emit('change', val)
    }

    return () =>
      h(
        'label',
        {
          class: [
            'ts-radio',
            {
              'ts-radio--checked': isChecked.value,
              'ts-radio--disabled': isDisabled.value,
              'ts-radio--border': props.border,
              [`ts-radio--${props.size}`]: props.size !== 'default',
            },
          ],
        },
        [
          h('span', { class: 'ts-radio__input' }, [
            h('span', {
              class: 'ts-radio__inner',
              style: isChecked.value && group?.fill ? { backgroundColor: group.fill, borderColor: group.fill } : undefined,
            }),
            h('input', {
              class: 'ts-radio__original',
              type: 'radio',
              checked: isChecked.value,
              disabled: isDisabled.value,
              value: props.label || props.value,
              name: props.name,
              onChange: handleChange,
            }),
          ]),
          h(
            'span',
            {
              class: 'ts-radio__label',
              style: isChecked.value && group?.textColor ? { color: group.textColor } : undefined,
            },
            slots.default?.()
          ),
        ]
      )
  },
})

/**
 * TSElement RadioGroup 组件
 */
export const RadioGroup = defineComponent({
  name: 'TsRadioGroup',
  props: {
    modelValue: {
      type: [String, Number, Boolean],
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    size: {
      type: String as PropType<RadioSize>,
      default: 'default',
    },
    fill: {
      type: String,
      default: '',
    },
    textColor: {
      type: String,
      default: '',
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { slots }) {
    provide<RadioGroupContext>(RadioGroupKey, {
      get disabled() { return props.disabled },
      get fill() { return props.fill },
      get textColor() { return props.textColor },
    })

    return () =>
      h('div', {
        class: [
          'ts-radio-group',
          {
            [`ts-radio-group--${props.size}`]: props.size !== 'default',
          },
        ],
      }, slots.default?.())
  },
})

export function installRadio(app: App) {
  app.component(Radio.name!, Radio)
  app.component(RadioGroup.name!, RadioGroup)
}
