import type { App, PropType, ExtractPropTypes, VNode } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted, nextTick } from 'vue'
import { isClient } from '@ts-element/utils'

export interface SelectOption {
  label: string
  value: string | number | boolean
  disabled?: boolean
  children?: SelectOption[]
}

export type SelectSize = 'large' | 'default' | 'small'

export const selectProps = {
  modelValue: {
    type: [String, Number, Boolean, Array] as PropType<string | number | boolean | (string | number | boolean)[]>,
    default: undefined,
  },
  options: {
    type: Array as PropType<SelectOption[]>,
    default: () => [],
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  filterable: {
    type: Boolean,
    default: false,
  },
  remote: {
    type: Boolean,
    default: false,
  },
  remoteMethod: {
    type: Function as PropType<(query: string) => void>,
    default: undefined,
  },
  placeholder: {
    type: String,
    default: '请选择',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  clearable: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<SelectSize>,
    default: 'default',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  loadingText: {
    type: String,
    default: '加载中',
  },
  noMatchText: {
    type: String,
    default: '无匹配数据',
  },
  noDataText: {
    type: String,
    default: '无数据',
  },
  collapseTags: {
    type: Boolean,
    default: false,
  },
  collapseTagsTooltip: {
    type: Boolean,
    default: true,
  },
  multipleLimit: {
    type: Number,
    default: 0,
  },
  allowCreate: {
    type: Boolean,
    default: false,
  },
  defaultFirstOption: {
    type: Boolean,
    default: false,
  },
  placement: {
    type: String as PropType<'top' | 'bottom'>,
    default: 'bottom',
  },
  name: {
    type: String,
    default: '',
  },
  empty: {
    type: [String, Object, Function] as PropType<string | VNode | (() => VNode)>,
    default: '',
  },
  popperClass: {
    type: String,
    default: '',
  },
  popperWidth: {
    type: [String, Number],
    default: '',
  },
  maxCollapseTags: {
    type: Number,
    default: 1,
  },
}

export type SelectProps = ExtractPropTypes<typeof selectProps>

export const selectEmits = {
  'update:modelValue': (value: unknown) => true,
  change: (value: unknown) => true,
  visibleChange: (visible: boolean) => true,
  removeTag: (value: unknown) => true,
  clear: () => true,
  blur: () => true,
  focus: () => true,
  filter: (query: string) => true,
}
export type SelectEmits = typeof selectEmits

/**
 * TSElement Select 组件
 */
export const Select = defineComponent({
  name: 'TsSelect',
  props: selectProps,
  emits: selectEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const isFocused = ref(false)
    const query = ref('')
    const inputRef = ref<HTMLInputElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)
    const wrapperRef = ref<HTMLElement | null>(null)
    const selectedLabel = ref('')
    const activeIndex = ref(-1)

    const innerValue = computed(() => {
      if (props.multiple) {
        return Array.isArray(props.modelValue) ? props.modelValue : []
      }
      return props.modelValue
    })

    const filteredOptions = computed(() => {
      if (!props.filterable || props.remote || !query.value) {
        return props.options
      }
      const q = query.value.toLowerCase()
      return props.options.filter(opt =>
        String(opt.label).toLowerCase().includes(q) ||
        String(opt.value).toLowerCase().includes(q)
      )
    })

    const selectedOptions = computed<SelectOption[] | SelectOption | undefined>(() => {
      if (props.multiple) {
        return (innerValue.value as (string | number | boolean)[])
          .map(v => props.options.find(o => o.value === v))
          .filter(Boolean) as SelectOption[]
      }
      return props.options.find(o => o.value === props.modelValue)
    })

    const displayText = computed(() => {
      if (props.multiple) return ''
      if (selectedOptions.value) return (selectedOptions.value as SelectOption).label
      if (props.modelValue !== undefined && props.modelValue !== null) {
        return String(props.modelValue)
      }
      return ''
    })

    const classes = computed(() => [
      'ts-select',
      {
        [`ts-select--${props.size}`]: props.size !== 'default',
        'ts-select--focus': isFocused.value,
        'ts-select--disabled': props.disabled,
        'ts-select--multiple': props.multiple,
        'ts-select--clearable': props.clearable && innerValue.value !== (props.multiple ? [] : undefined),
      },
    ])

    const toggleDropdown = () => {
      if (props.disabled) return
      visible.value = !visible.value
      emit('visibleChange', visible.value)
      if (visible.value) {
        nextTick(() => inputRef.value?.focus())
      }
    }

    const closeDropdown = () => {
      visible.value = false
      query.value = ''
      emit('visibleChange', false)
    }

    const handleSelect = (option: SelectOption) => {
      if (option.disabled) return

      if (props.multiple) {
        const arr = [...(innerValue.value as unknown[])]
        const index = arr.indexOf(option.value)
        if (index > -1) {
          arr.splice(index, 1)
        } else {
          if (props.multipleLimit > 0 && arr.length >= props.multipleLimit) return
          arr.push(option.value)
        }
        emit('update:modelValue', arr)
        emit('change', arr)
      } else {
        emit('update:modelValue', option.value)
        emit('change', option.value)
        closeDropdown()
      }
    }

    const removeTag = (value: unknown, e: MouseEvent) => {
      e.stopPropagation()
      if (props.disabled) return
      const arr = [...(innerValue.value as unknown[])]
      const index = arr.indexOf(value)
      if (index > -1) {
        arr.splice(index, 1)
        emit('update:modelValue', arr)
        emit('change', arr)
        emit('removeTag', value)
      }
    }

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      if (props.disabled) return
      if (props.multiple) {
        emit('update:modelValue', [])
        emit('change', [])
      } else {
        emit('update:modelValue', undefined)
        emit('change', undefined)
      }
      emit('clear')
    }

    const handleQuery = (e: Event) => {
      const target = e.target as HTMLInputElement
      query.value = target.value
      if (props.remote) {
        props.remoteMethod?.(query.value)
      }
      emit('filter', query.value)
    }

    const handleFocus = () => {
      isFocused.value = true
      emit('focus')
    }

    const handleBlur = () => {
      isFocused.value = false
      // 延迟关闭，给 click 事件留时间
      setTimeout(() => {
        if (!wrapperRef.value?.contains(document.activeElement)) {
          closeDropdown()
          emit('blur')
        }
      }, 150)
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
        closeDropdown()
      }
    }

    const handleKeydown = (e: KeyboardEvent) => {
      if (props.disabled) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (!visible.value) {
          visible.value = true
          emit('visibleChange', true)
        }
        const opts = filteredOptions.value.filter(o => !o.disabled)
        if (opts.length === 0) return
        activeIndex.value = Math.min(activeIndex.value + 1, opts.length - 1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (!visible.value) {
          visible.value = true
          emit('visibleChange', true)
        }
        const opts = filteredOptions.value.filter(o => !o.disabled)
        if (opts.length === 0) return
        activeIndex.value = Math.max(activeIndex.value - 1, 0)
      } else if (e.key === 'Enter') {
        if (visible.value && activeIndex.value >= 0) {
          e.preventDefault()
          const opts = filteredOptions.value.filter(o => !o.disabled)
          const opt = opts[activeIndex.value]
          if (opt) handleSelect(opt)
        }
      } else if (e.key === 'Escape') {
        if (visible.value) {
          e.preventDefault()
          closeDropdown()
        }
      }
    }

    // 监听 visible 变化重置 activeIndex
    watch(visible, (v) => {
      if (v) activeIndex.value = 0
      else activeIndex.value = -1
    })

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    return () => {
      const optionsList = filteredOptions.value
      const isEmpty = optionsList.length === 0

      return h('div', { class: classes.value, ref: wrapperRef }, [
        // 触发器
        h(
          'div',
          {
            class: 'ts-select__wrapper',
            onClick: toggleDropdown,
            role: 'combobox',
            'aria-expanded': visible.value,
            'aria-haspopup': 'listbox',
            'aria-disabled': props.disabled,
            tabindex: props.disabled ? -1 : 0,
            onKeydown: handleKeydown,
          },
          [
            props.multiple
              ? h(
                  'div',
                  { class: 'ts-select__tags' },
                  (selectedOptions.value as SelectOption[]).map((opt, index) => {
                    const isCollapsed = props.collapseTags && index >= props.maxCollapseTags
                    if (isCollapsed) {
                      return h('span', { class: 'ts-select__collapse-tag' }, `+${(selectedOptions.value as SelectOption[]).length - props.maxCollapseTags}`)
                    }
                    return h(
                      'span',
                      { class: 'ts-select__tag' },
                      [
                        h('span', null, opt.label),
                        h('i', {
                          class: 'ts-select__tag-close ts-icon-Close',
                          onClick: (e: MouseEvent) => removeTag(opt.value, e),
                          role: 'button',
                          tabindex: 0,
                        }),
                      ]
                    )
                  })
                )
              : h('span', {
                  class: 'ts-select__selected',
                  style: { color: displayText.value ? '' : 'var(--ts-text-color-placeholder)' },
                }, displayText.value || props.placeholder),
            props.filterable
              ? h('input', {
                  ref: inputRef,
                  class: 'ts-select__input',
                  value: query.value,
                  placeholder: props.multiple && !(selectedOptions.value as SelectOption[]).length ? props.placeholder : '',
                  disabled: props.disabled,
                  onInput: handleQuery,
                  onFocus: handleFocus,
                  onBlur: handleBlur,
                })
              : null,
            // Clear
            props.clearable && displayText.value
              ? h('i', {
                  class: 'ts-select__clear ts-icon-Close',
                  onClick: handleClear,
                  role: 'button',
                  tabindex: 0,
                })
              : null,
            // Arrow
            h('i', {
              class: ['ts-select__arrow', visible.value ? 'is-reverse' : '', 'ts-icon-ArrowDown'],
            }),
          ]
        ),
        // Popper
        visible.value
          ? h(
              'div',
              {
                class: ['ts-select__popper', props.popperClass, `ts-select__popper--${props.placement}`],
                ref: popperRef,
                role: 'listbox',
              },
              [
                props.loading
                  ? h('div', { class: 'ts-select__loading' }, props.loadingText)
                  : isEmpty
                  ? h('div', { class: 'ts-select__empty' }, props.noDataText)
                  : h(
                      'ul',
                      { class: 'ts-select__list' },
                      optionsList.map(opt =>
                        h(
                          'li',
                          {
                            class: [
                              'ts-select__option',
                              {
                                'is-active': props.multiple
                                  ? (innerValue.value as unknown[]).includes(opt.value)
                                  : props.modelValue === opt.value,
                                'is-disabled': opt.disabled,
                              },
                            ],
                            role: 'option',
                            'aria-selected': props.multiple
                              ? (innerValue.value as unknown[]).includes(opt.value)
                              : props.modelValue === opt.value,
                            onClick: () => handleSelect(opt),
                          },
                          [
                            (props.multiple
                              ? (innerValue.value as unknown[]).includes(opt.value)
                              : props.modelValue === opt.value)
                              ? h('i', { class: 'ts-select__check ts-icon-Check' })
                              : null,
                            h('span', null, opt.label),
                          ]
                        )
                      )
                    ),
              ]
            )
          : null,
      ])
    }
  },
})

export function installSelect(app: App) {
  app.component(Select.name!, Select)
}

export default Select
