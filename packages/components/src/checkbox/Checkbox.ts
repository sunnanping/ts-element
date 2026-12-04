import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, computed, inject, provide } from 'vue'

export type CheckboxSize = 'large' | 'default' | 'small'

interface CheckboxGroupContext {
  disabled: boolean
  min: number
  max: number | undefined
  fill: string
  textColor: string
}

const CheckboxGroupKey = Symbol('TsCheckboxGroup')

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
    const group = inject<CheckboxGroupContext | null>(CheckboxGroupKey, null)
    const isDisabled = computed(() => props.disabled || !!group?.disabled)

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
      if (isDisabled.value) return

      if (isArrayModel.value) {
        const arr = [...(props.modelValue as unknown[])]
        const index = arr.indexOf(props.label)
        if (index > -1) {
          // 组级 min 约束：已达下限时不允许取消勾选
          if (group && group.min > 0 && arr.length <= group.min) return
          arr.splice(index, 1)
        } else {
          // 组级 max 约束：已达上限时不允许继续勾选
          if (group && group.max !== undefined && arr.length >= group.max) return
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

    const checkedStyle = computed(() => {
      if (!isChecked.value || !group?.fill) return undefined
      return { backgroundColor: group.fill, borderColor: group.fill }
    })

    return () =>
      h(
        'label',
        {
          class: [
            'ts-checkbox',
            {
              'ts-checkbox--checked': isChecked.value,
              'ts-checkbox--disabled': isDisabled.value,
              'ts-checkbox--indeterminate': props.indeterminate,
              'ts-checkbox--border': props.border,
              [`ts-checkbox--${props.size}`]: props.size !== 'default',
            },
          ],
        },
        [
          h('span', { class: 'ts-checkbox__input' }, [
            h('span', { class: 'ts-checkbox__inner', style: checkedStyle.value }),
            h('input', {
              class: 'ts-checkbox__original',
              type: 'checkbox',
              checked: isChecked.value,
              disabled: isDisabled.value,
              name: props.name,
              onChange: handleChange,
            }),
          ]),
          h(
            'span',
            {
              class: 'ts-checkbox__label',
              style: isChecked.value && group?.textColor ? { color: group.textColor } : undefined,
            },
            slots.default ? slots.default() : String(props.label)
          ),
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
  setup(props, { slots }) {
    provide<CheckboxGroupContext>(CheckboxGroupKey, {
      get disabled() { return props.disabled },
      get min() { return props.min },
      get max() { return props.max },
      get fill() { return props.fill },
      get textColor() { return props.textColor },
    })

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
