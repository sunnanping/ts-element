import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, computed } from 'vue'

export type CheckboxSize = 'large' | 'default' | 'small'

export const checkboxProps = {
  modelValue: {
    type: [Boolean, Array] as PropType<boolean | unknown[]>,
    default: false,
  },
  label: {
    type: [String, Number, Boolean, Object] as PropType<string | number | boolean | Record<string, unknown>>,
    default: '',
  },
  trueValue: {
    type: [String, Number, Boolean],
    default: undefined,
  },
  falseValue: {
    type: [String, Number, Boolean],
    default: undefined,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  indeterminate: {
    type: Boolean,
    default: false,
  },
  checked: {
    type: Boolean,
    default: false,
  },
  border: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<CheckboxSize>,
    default: 'default',
  },
  name: {
    type: String,
    default: '',
  },
}

export type CheckboxProps = ExtractPropTypes<typeof checkboxProps>

export const checkboxEmits = {
  'update:modelValue': (value: boolean | unknown[]) => true,
  change: (value: boolean | unknown[]) => true,
}

/**
 * TSElement Checkbox 组件
 */
export const Checkbox = defineComponent({
  name: 'TsCheckbox',
  props: checkboxProps,
  emits: checkboxEmits,
  setup(props, { emit, slots }) {
    const isArrayModel = computed(() => Array.isArray(props.modelValue))

    const isChecked = computed(() => {
      if (props.indeterminate) return false
      if (isArrayModel.value) {
        return (props.modelValue as unknown[]).includes(props.label)
      }
      if (props.trueValue !== undefined) {
        return props.modelValue === props.trueValue
      }
      return props.modelValue === true
    })

    const handleChange = () => {
      if (props.disabled) return

      if (isArrayModel.value) {
        const arr = [...(props.modelValue as unknown[])]
        const index = arr.indexOf(props.label)
        if (index > -1) {
          arr.splice(index, 1)
        } else {
          arr.push(props.label)
        }
        emit('update:modelValue', arr)
        emit('change', arr)
      } else {
        let newVal: boolean | unknown
        if (props.trueValue !== undefined) {
          newVal = props.modelValue === props.trueValue ? props.falseValue : props.trueValue
        } else {
          newVal = !props.modelValue
        }
        emit('update:modelValue', newVal as boolean | unknown[])
        emit('change', newVal as boolean | unknown[])
      }
    }

    return () =>
      h(
        'label',
        {
          class: [
            'ts-checkbox',
            {
              'ts-checkbox--checked': isChecked.value,
              'ts-checkbox--disabled': props.disabled,
              'ts-checkbox--indeterminate': props.indeterminate,
              'ts-checkbox--border': props.border,
              [`ts-checkbox--${props.size}`]: props.size !== 'default',
            },
          ],
        },
        [
          h('span', { class: 'ts-checkbox__input' }, [
            h('span', { class: 'ts-checkbox__inner' }),
            h('input', {
              class: 'ts-checkbox__original',
              type: 'checkbox',
              checked: isChecked.value,
              disabled: props.disabled,
              name: props.name,
              onChange: handleChange,
            }),
          ]),
          h('span', { class: 'ts-checkbox__label' }, slots.default?.() || String(props.label)),
        ]
      )
  },
})

/**
 * TSElement CheckboxGroup 组件
 */
export const CheckboxGroup = defineComponent({
  name: 'TsCheckboxGroup',
  props: {
    modelValue: {
      type: Array as PropType<unknown[]>,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    size: {
      type: String as PropType<CheckboxSize>,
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
    min: {
      type: Number,
      default: 0,
    },
    max: {
      type: Number,
      default: undefined,
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit, slots }) {
    const handleChange = (val: unknown[]) => {
      emit('update:modelValue', val)
      emit('change', val)
    }

    return () =>
      h('div', {
        class: [
          'ts-checkbox-group',
          {
            [`ts-checkbox-group--${props.size}`]: props.size !== 'default',
          },
        ],
      }, slots.default?.())
  },
})

export function installCheckbox(app: App) {
  app.component(Checkbox.name!, Checkbox)
  app.component(CheckboxGroup.name!, CheckboxGroup)
}
