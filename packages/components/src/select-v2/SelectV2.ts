import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, nextTick, onMounted } from 'vue'
import { createFixedVirtual, isClient } from '@ts-element/utils'
import { selectProps, selectEmits } from '../select/Select'
import type { SelectOption } from '../select/Select'

export type SelectV2Props = ExtractPropTypes<typeof selectV2Props>
export type SelectV2Emits = typeof selectEmits

export const selectV2Props = {
  ...selectProps,
  /** 下拉面板高度（px） */
  height: {
    type: Number,
    default: 274,
  },
  /** 每项高度（px） */
  itemHeight: {
    type: Number,
    default: 34,
  },
}

/**
 * TSElement SelectV2 - 虚拟化选择器
 * 与 Select API 兼容，内部用虚拟滚动渲染大列表
 */
export const SelectV2 = defineComponent({
  name: 'TsSelectV2',
  props: selectV2Props,
  emits: selectEmits,
  setup(props, { emit }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const query = ref('')
    const scrollOffset = ref(0)
    const wrapperRef = ref<HTMLElement | null>(null)
    const listRef = ref<HTMLElement | null>(null)

    const innerValue = computed(() => {
      if (props.multiple) {
        return Array.isArray(props.modelValue) ? props.modelValue : []
      }
      return props.modelValue
    })

    const filteredOptions = computed<SelectOption[]>(() => {
      if (!props.filterable || !query.value) {
        return props.options as SelectOption[]
      }
      const q = query.value.toLowerCase()
      return (props.options as SelectOption[]).filter(opt =>
        String(opt.label).toLowerCase().includes(q) ||
        String(opt.value).toLowerCase().includes(q)
      )
    })

    const selectedOptions = computed<SelectOption[] | SelectOption | undefined>(() => {
      if (props.multiple) {
        return (innerValue.value as (string | number | boolean)[])
          .map(v => (props.options as SelectOption[]).find(o => o.value === v))
          .filter(Boolean) as SelectOption[]
      }
      return (props.options as SelectOption[]).find(o => o.value === props.modelValue)
    })

    const displayText = computed(() => {
      if (props.multiple) return ''
      if (selectedOptions.value) return (selectedOptions.value as SelectOption).label
      if (props.modelValue !== undefined && props.modelValue !== null) {
        return String(props.modelValue)
      }
      return ''
    })

    const virtualResult = computed(() => {
      const count = filteredOptions.value.length
      return createFixedVirtual(
        count,
        props.itemHeight,
        props.height,
        scrollOffset.value
      )
    })

    const visibleItems = computed(() => {
      return virtualResult.value.items.map(item => ({
        ...item,
        option: filteredOptions.value[item.index],
      }))
    })

    const classes = computed(() => [
      'ts-select',
      'ts-select-v2',
      {
        'ts-select--focus': visible.value,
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
        nextTick(() => {
          scrollOffset.value = 0
        })
      }
    }

    const closeDropdown = () => {
      visible.value = false
      query.value = ''
      scrollOffset.value = 0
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
      emit('filter', query.value)
    }

    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement
      scrollOffset.value = target.scrollTop
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
        closeDropdown()
      }
    }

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
          },
          [
            props.multiple
              ? h(
                  'div',
                  { class: 'ts-select__tags' },
                  (selectedOptions.value as SelectOption[]).map((opt) => {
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
                  class: 'ts-select__input',
                  value: query.value,
                  placeholder: props.multiple && !(selectedOptions.value as SelectOption[])?.length ? props.placeholder : '',
                  disabled: props.disabled,
                  onInput: handleQuery,
                })
              : null,
            props.clearable && displayText.value
              ? h('i', {
                  class: 'ts-select__clear ts-icon-Close',
                  onClick: handleClear,
                  role: 'button',
                  tabindex: 0,
                })
              : null,
            h('i', {
              class: ['ts-select__arrow', visible.value ? 'is-reverse' : '', 'ts-icon-ArrowDown'],
            }),
          ]
        ),
        // Popper - 虚拟化
        visible.value
          ? h(
              'div',
              {
                class: ['ts-select__popper', 'ts-select-v2__popper'],
                role: 'listbox',
              },
              [
                props.loading
                  ? h('div', { class: 'ts-select__loading' }, props.loadingText)
                  : isEmpty
                  ? h('div', { class: 'ts-select__empty' }, props.noDataText)
                  : h(
                      'div',
                      {
                        ref: listRef,
                        class: 'ts-select-v2__scroller',
                        style: { height: `${props.height}px`, overflowY: 'auto' },
                        onScroll: handleScroll,
                      },
                      h(
                        'div',
                        {
                          class: 'ts-select-v2__phantom',
                          style: { height: `${virtualResult.value.totalHeight}px`, position: 'relative' },
                        },
                        visibleItems.value.map(vitem => {
                          const opt = vitem.option
                          return h(
                            'div',
                            {
                              key: vitem.index,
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
                              style: {
                                position: 'absolute',
                                top: `${vitem.offset}px`,
                                left: 0,
                                right: 0,
                                height: `${vitem.height}px`,
                                display: 'flex',
                                alignItems: 'center',
                              },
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
                        })
                      )
                    ),
              ]
            )
          : null,
      ])
    }
  },
})

export function installSelectV2(app: App) {
  app.component(SelectV2.name!, SelectV2)
}

export default SelectV2
