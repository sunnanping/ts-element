import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed, inject, provide, ref, reactive, watch, onBeforeUnmount } from 'vue'
import type { ValidationRule } from '@ts-element-ui/utils'

export type FormLabelPosition = 'left' | 'right' | 'top'
export type FormSize = 'large' | 'default' | 'small'
export type FormValidateStatus = 'success' | 'warning' | 'error' | 'validating' | ''

export const formProps = {
  model: {
    type: Object as PropType<Record<string, unknown>>,
    default: () => ({}),
  },
  rules: {
    type: Object as PropType<Record<string, ValidationRule | ValidationRule[]>>,
    default: () => ({}),
  },
  labelWidth: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  labelPosition: {
    type: String as PropType<FormLabelPosition>,
    default: 'right',
  },
  labelSuffix: {
    type: String,
    default: ':',
  },
  inline: {
    type: Boolean,
    default: false,
  },
  inlineMessage: {
    type: Boolean,
    default: false,
  },
  showMessage: {
    type: Boolean,
    default: true,
  },
  size: {
    type: String as PropType<FormSize>,
    default: 'default',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  requireAsteriskPosition: {
    type: String as PropType<'left' | 'right'>,
    default: 'left',
  },
}

export type FormProps = ExtractPropTypes<typeof formProps>

export interface FormContext {
  props: FormProps
  validate: () => Promise<boolean>
  validateField: (field?: string | string[]) => Promise<boolean>
  resetFields: () => void
  clearValidate: () => void
  fields: FormItemContext[]
  addField: (field: FormItemContext) => void
  removeField: (field: FormItemContext) => void
}

export interface FormItemContext {
  prop: string
  validate: () => Promise<boolean>
  resetField: () => void
  clearValidate: () => void
  validateStatus: FormValidateStatus
  validateMessage: string
}

const FormKey = Symbol('TsForm')

/** 读取父级 Form 的 disabled 状态（供表单控件复用） */
export const useFormDisabled = (): boolean => {
  const form = inject(FormKey, null as unknown as FormContext | null)
  return !!form?.props?.disabled
}

/** 触发所属 Form 的校验（供表单控件在值变更时按 validateEvent 调用） */
export const useFormValidate = (): (() => void) => {
  const form = inject(FormKey, null as unknown as FormContext | null)
  return () => {
    void form?.validate()
  }
}

/**
 * TSElement Form 组件
 */
export const Form = defineComponent({
  name: 'TsForm',
  props: formProps,
  emits: ['validate'],
  setup(props, { emit, slots }) {
    const fields = reactive<FormItemContext[]>([])

    const addField = (field: FormItemContext) => {
      if (!fields.includes(field)) {
        fields.push(field)
      }
    }

    const removeField = (field: FormItemContext) => {
      const index = fields.indexOf(field)
      if (index !== -1) {
        fields.splice(index, 1)
      }
    }

    const validate = async (): Promise<boolean> => {
      const results = await Promise.all(fields.map(f => f.validate()))
      const allValid = results.every(r => r)
      emit('validate', allValid)
      return allValid
    }

    const validateField = async (field?: string | string[]): Promise<boolean> => {
      const fieldsToValidate = field
        ? fields.filter(f => (Array.isArray(field) ? field.includes(f.prop) : f.prop === field))
        : fields
      const results = await Promise.all(fieldsToValidate.map(f => f.validate()))
      return results.every(r => r)
    }

    const resetFields = () => {
      fields.forEach(f => f.resetField())
    }

    const clearValidate = () => {
      fields.forEach(f => f.clearValidate())
    }

    const ctx: FormContext = {
      props,
      validate,
      validateField,
      resetFields,
      clearValidate,
      fields,
      addField,
      removeField,
    }

    provide(FormKey, ctx)

    return () =>
      h(
        'form',
        {
          class: [
            'ts-form',
            {
              'ts-form--inline': props.inline,
              'ts-form--disabled': props.disabled,
              [`ts-form--${props.labelPosition}`]: props.labelPosition !== 'right',
              [`ts-form--${props.size}`]: props.size !== 'default',
            },
          ],
        },
        slots.default?.()
      )
  },
})

/**
 * TSElement FormItem 组件
 */
export const FormItem = defineComponent({
  name: 'TsFormItem',
  props: {
    prop: {
      type: String,
      default: '',
    },
    label: {
      type: String,
      default: '',
    },
    labelWidth: {
      type: [String, Number],
      default: '',
    },
    required: {
      type: Boolean,
      default: false,
    },
    rules: {
      type: [Object, Array] as PropType<ValidationRule | ValidationRule[]>,
      default: undefined,
    },
    error: {
      type: String,
      default: '',
    },
    showMessage: {
      type: Boolean,
      default: true,
    },
    inlineMessage: {
      type: Boolean,
      default: undefined,
    },
    size: {
      type: String as PropType<FormSize>,
      default: '',
    },
    for: {
      type: String,
      default: '',
    },
    class: {
      type: String,
      default: '',
    },
    style: {
      type: [String, Object] as PropType<string | CSSProperties>,
      default: '',
    },
  },
  setup(props, { slots }) {
    const formCtx = inject<FormContext | undefined>(FormKey, undefined)
    const itemDisabled = computed(() => !!formCtx?.props?.disabled)
    const validateStatus = ref<FormValidateStatus>('')
    const validateMessage = ref('')

    const getRules = (): ValidationRule[] => {
      const rules = props.rules ?? formCtx?.props.rules?.[props.prop]
      if (!rules) return []
      return Array.isArray(rules) ? rules : [rules]
    }

    const modelValue = computed(() => {
      if (!formCtx || !props.prop) return undefined
      return formCtx.props.model[props.prop]
    })

    const validate = async (): Promise<boolean> => {
      const rules = getRules()
      if (rules.length === 0) return true

      validateStatus.value = 'validating'
      const { validateValue } = await import('@ts-element-ui/utils')
      const result = await validateValue(modelValue.value, rules)

      if (result.valid) {
        validateStatus.value = 'success'
        validateMessage.value = ''
        return true
      } else {
        validateStatus.value = 'error'
        validateMessage.value = result.errors[0]!.message
        return false
      }
    }

    const resetField = () => {
      validateStatus.value = ''
      validateMessage.value = ''
      if (formCtx && props.prop) {
        formCtx.props.model[props.prop] = undefined
      }
    }

    const clearValidate = () => {
      validateStatus.value = ''
      validateMessage.value = ''
    }

    const itemCtx: FormItemContext = {
      prop: props.prop,
      validate,
      resetField,
      clearValidate,
      get validateStatus() { return validateStatus.value },
      get validateMessage() { return validateMessage.value },
    }

    if (formCtx && props.prop) {
      formCtx.addField(itemCtx)
    }
    onBeforeUnmount(() => {
      formCtx?.removeField(itemCtx)
    })

    watch(
      () => props.error,
      (val) => {
        if (val) {
          validateStatus.value = 'error'
          validateMessage.value = val
        }
      }
    )

    const labelWidth = computed(() => {
      const width = props.labelWidth || formCtx?.props.labelWidth
      if (!width) return undefined
      return typeof width === 'number' ? `${width}px` : width
    })

    const showAsterisk = computed(() => {
      return props.required || getRules().some(r => r.required)
    })

    const labelPosition = computed(() => formCtx?.props.labelPosition ?? 'right')
    const inlineMessage = computed(() => props.inlineMessage ?? formCtx?.props.inlineMessage ?? false)
    const showMessage = computed(() => props.showMessage && formCtx?.props.showMessage !== false)

    return () => {
      const labelNode =
        props.label || slots.label
          ? h(
              'label',
              {
                for: props.for || props.prop,
                class: [
                  'ts-form-item__label',
                  `ts-form-item__label--${labelPosition.value}`,
                  {
                    'ts-form-item__label--required-left': showAsterisk.value && formCtx?.props.requireAsteriskPosition === 'left',
                    'ts-form-item__label--required-right': showAsterisk.value && formCtx?.props.requireAsteriskPosition === 'right',
                  },
                ],
                style: labelWidth.value ? { width: labelWidth.value } : undefined,
              },
              slots.label ? slots.label() : `${props.label}${formCtx ? formCtx.props.labelSuffix : ''}`
            )
          : null

      const contentChildren = [
        slots.default?.({
          validate,
          resetField,
          clearValidate,
        }),
        showMessage.value && validateMessage.value
          ? h(
              'div',
              {
                class: [
                  'ts-form-item__error',
                  {
                    'ts-form-item__error--inline': inlineMessage.value,
                  },
                ],
              },
              validateMessage.value
            )
          : null,
      ]

      return h(
        'div',
        {
          class: [
            'ts-form-item',
            {
              'ts-form-item--error': validateStatus.value === 'error',
              'ts-form-item--success': validateStatus.value === 'success',
              'ts-form-item--validating': validateStatus.value === 'validating',
              'ts-form-item--disabled': itemDisabled.value,
              [`ts-form-item--${props.size}`]: props.size,
            },
            props.class,
          ],
          style: props.style as CSSProperties | undefined,
        },
        [
          labelNode,
          h(
            'div',
            {
              class: 'ts-form-item__content',
              style: itemDisabled.value ? { pointerEvents: 'none', opacity: '0.6' } : undefined,
            },
            contentChildren
          ),
        ]
      )
    }
  },
})

/**
 * 安装表单
 */
export function installForm(app: App) {
  app.component(Form.name!, Form)
  app.component(FormItem.name!, FormItem)
}

export { validateForm } from '@ts-element-ui/utils'
