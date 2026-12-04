import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed } from 'vue'
import { useFormValidate } from '../form/Form'

export const switchProps = {
  modelValue: {
    type: [Boolean, String, Number],
    default: false,
  },
  activeValue: {
    type: [Boolean, String, Number],
    default: true,
  },
  inactiveValue: {
    type: [Boolean, String, Number],
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  width: {
    type: [String, Number],
    default: 40,
  },
  activeText: {
    type: String,
    default: '',
  },
  inactiveText: {
    type: String,
    default: '',
  },
  activeColor: {
    type: String,
    default: '',
  },
  inactiveColor: {
    type: String,
    default: '',
  },
  borderColor: {
    type: String,
    default: '',
  },
  name: {
    type: String,
    default: '',
  },
  inlinePrompt: {
    type: Boolean,
    default: false,
  },
  beforeChange: {
    type: Function as PropType<() => boolean | Promise<boolean>>,
    default: undefined,
  },
  validateEvent: {
    type: Boolean,
    default: true,
  },
}

export type SwitchProps = ExtractPropTypes<typeof switchProps>

export const Switch = defineComponent({
  name: 'TsSwitch',
  props: switchProps,
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const isActive = computed(() => props.modelValue === props.activeValue)
    const triggerFormValidate = useFormValidate()

    const handleClick = async () => {
      if (props.disabled || props.loading) return
      if (props.beforeChange) {
        try {
          const result = await props.beforeChange()
          if (!result) return
        } catch {
          return
        }
      }
      const newVal = isActive.value ? props.inactiveValue : props.activeValue
      emit('update:modelValue', newVal)
      emit('change', newVal)
      if (props.validateEvent) triggerFormValidate()
    }

    return () =>
      h(
        'div',
        {
          class: [
            'ts-switch',
            {
              'ts-switch--checked': isActive.value,
              'ts-switch--disabled': props.disabled,
              'ts-switch--loading': props.loading,
              'ts-switch--inline-prompt': props.inlinePrompt,
            },
          ],
          style: {
            width: typeof props.width === 'number' ? `${props.width}px` : props.width,
            backgroundColor: isActive.value
              ? props.activeColor
              : props.inactiveColor,
            borderColor: props.borderColor || undefined,
          },
          onClick: handleClick,
          role: 'switch',
          'aria-checked': isActive.value,
        },
        [
          h(
            'div',
            {
              class: 'ts-switch__action',
            },
            [
              props.loading
                ? h('i', { class: 'ts-icon-Loading' })
                : h(
                    'span',
                    {
                      class: 'ts-switch__label',
                      style: {
                        position: isActive.value ? 'absolute' : undefined,
                        opacity: props.inlinePrompt ? 1 : 0,
                      },
                    },
                    isActive.value ? props.activeText : props.inactiveText
                  ),
            ]
          ),
        ]
      )
  },
})

export function installSwitch(app: App) {
  app.component(Switch.name!, Switch)
}

export default Switch
