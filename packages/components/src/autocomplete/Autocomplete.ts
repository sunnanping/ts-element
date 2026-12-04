import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, watch, onBeforeUnmount, nextTick } from 'vue'
import { isClient } from '@ts-element-ui/utils'

export interface AutocompleteSuggestion {
  value: string
  desc?: string
}

export type AutocompleteSuggestionItem = string | AutocompleteSuggestion

export const autocompleteProps = {
  /** 绑定值 */
  modelValue: {
    type: String,
    default: '',
  },
  /** 静态建议列表 */
  suggestions: {
    type: Array as PropType<AutocompleteSuggestionItem[]>,
    default: () => [],
  },
  /** 占位符 */
  placeholder: {
    type: String,
    default: '请输入',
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
  /** 异步获取建议函数 */
  fetchSuggestions: {
    type: Function as PropType<(queryString: string, cb: (arg: AutocompleteSuggestionItem[]) => void) => void | Promise<AutocompleteSuggestionItem[]>>,
    default: undefined,
  },
  /** 是否高亮第一项 */
  highlightFirstItem: {
    type: Boolean,
    default: true,
  },
  /** 弹出层自定义类名 */
  popperClass: {
    type: String,
    default: '',
  },
  /** 是否聚焦时触发 */
  triggerOnFocus: {
    type: Boolean,
    default: true,
  },
  /** 是否自动选中 */
  selectWhenUnmatched: {
    type: Boolean,
    default: false,
  },
  /** 是否加载中 */
  loading: {
    type: Boolean,
    default: false,
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
}

export type AutocompleteProps = ExtractPropTypes<typeof autocompleteProps>

export const autocompleteEmits = {
  'update:modelValue': (val: string) => true,
  input: (val: string) => true,
  select: (item: AutocompleteSuggestionItem) => true,
  change: (val: string) => true,
  focus: (e: FocusEvent) => true,
  blur: (e: FocusEvent) => true,
}

export type AutocompleteEmits = typeof autocompleteEmits

const normalizeSuggestion = (item: AutocompleteSuggestionItem): AutocompleteSuggestion => {
  if (typeof item === 'string') {
    return { value: item, desc: '' }
  }
  return item
}

/**
 * TSElement Autocomplete 自动补全组件
 */
export const Autocomplete = defineComponent({
  name: 'TsAutocomplete',
  props: autocompleteProps,
  emits: autocompleteEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const wrapperRef = ref<HTMLElement | null>(null)
    const inputRef = ref<HTMLInputElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)
    const visible = ref(false)
    const highlightedIndex = ref(-1)
    const loadingLocal = ref(false)

    const currentSuggestions = ref<AutocompleteSuggestion[]>([])
    const inputValue = ref(props.modelValue)

    watch(
      () => props.modelValue,
      (val) => {
        inputValue.value = val
      }
    )

    const isLoading = computed(() => props.loading || loadingLocal.value)

    const setHighlighted = (idx: number) => {
      highlightedIndex.value = idx
      if (popperRef.value) {
        const listEl = popperRef.value.querySelector('.ts-autocomplete__list')
        const activeEl = popperRef.value.querySelector('.ts-autocomplete__item.is-active')
        if (activeEl && listEl) {
          const containerRect = listEl.getBoundingClientRect()
          const activeRect = activeEl.getBoundingClientRect()
          if (activeRect.top < containerRect.top) {
            listEl.scrollTop -= containerRect.top - activeRect.top
          } else if (activeRect.bottom > containerRect.bottom) {
            listEl.scrollTop += activeRect.bottom - containerRect.bottom
          }
        }
      }
    }

    const loadSuggestions = async (query: string) => {
      if (props.fetchSuggestions) {
        loadingLocal.value = true
        try {
          const result = props.fetchSuggestions(query, (items) => {
            currentSuggestions.value = items.map(normalizeSuggestion)
            visible.value = currentSuggestions.value.length > 0
            if (props.highlightFirstItem) {
              setHighlighted(0)
            } else {
              highlightedIndex.value = -1
            }
          })
          if (result instanceof Promise) {
            const items = await result
            currentSuggestions.value = items.map(normalizeSuggestion)
            visible.value = currentSuggestions.value.length > 0
            if (props.highlightFirstItem) {
              setHighlighted(0)
            } else {
              highlightedIndex.value = -1
            }
          }
        } finally {
          loadingLocal.value = false
        }
      } else {
        // 本地过滤
        const filtered = props.suggestions
          .map(normalizeSuggestion)
          .filter((s) => {
            if (!query) return true
            return s.value.toLowerCase().includes(query.toLowerCase())
          })
        currentSuggestions.value = filtered
        visible.value = filtered.length > 0
        if (props.highlightFirstItem && filtered.length > 0) {
          setHighlighted(0)
        } else {
          highlightedIndex.value = -1
        }
      }
    }

    const handleInput = (e: Event) => {
      const target = e.target as HTMLInputElement
      inputValue.value = target.value
      emit('update:modelValue', target.value)
      emit('input', target.value)
      loadSuggestions(target.value)
    }

    const handleFocus = (e: FocusEvent) => {
      emit('focus', e)
      if (props.triggerOnFocus) {
        loadSuggestions(inputValue.value)
      }
    }

    const handleBlur = (e: FocusEvent) => {
      emit('blur', e)
      // 延迟隐藏，让 click 能触发
      setTimeout(() => {
        visible.value = false
      }, 150)
    }

    const handleSelect = (index: number) => {
      const item = currentSuggestions.value[index]
      inputValue.value = item.value
      emit('update:modelValue', item.value)
      emit('select', item)
      emit('change', item.value)
      visible.value = false
      nextTick(() => {
        inputRef.value?.focus()
      })
    }

    const selectUnmatched = () => {
      const value = inputValue.value
      if (!value || !value.trim()) return
      emit('update:modelValue', value)
      emit('select', value)
      emit('change', value)
      visible.value = false
    }

    const handleClear = () => {
      inputValue.value = ''
      emit('update:modelValue', '')
      emit('change', '')
      currentSuggestions.value = []
      visible.value = false
      nextTick(() => {
        inputRef.value?.focus()
      })
    }

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (visible.value && highlightedIndex.value >= 0 && highlightedIndex.value < currentSuggestions.value.length) {
          e.preventDefault()
          handleSelect(highlightedIndex.value)
        } else if (props.selectWhenUnmatched) {
          e.preventDefault()
          selectUnmatched()
        }
        return
      }

      if (!visible.value) return

      const len = currentSuggestions.value.length

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        const next = highlightedIndex.value < len - 1 ? highlightedIndex.value + 1 : 0
        setHighlighted(next)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        const prev = highlightedIndex.value > 0 ? highlightedIndex.value - 1 : len - 1
        setHighlighted(prev)
      } else if (e.key === 'Escape') {
        visible.value = false
      }
    }

    // 点击外部关闭
    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (wrapperRef.value && !wrapperRef.value.contains(target)) {
        visible.value = false
      }
    }

    watch(visible, (val) => {
      if (val) {
        document.addEventListener('click', handleDocumentClick)
      } else {
        document.removeEventListener('click', handleDocumentClick)
      }
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleDocumentClick)
    })

    const wrapperClasses = computed(() => [
      'ts-autocomplete',
      {
        'ts-autocomplete--disabled': props.disabled,
        'ts-autocomplete--focused': visible.value,
      },
      props.class,
    ])

    const popperStyle = computed<CSSProperties>(() => ({
      width: `${wrapperRef.value!.offsetWidth}px`,
    }))

    return () => {
      const inputChildren: any[] = []
      inputChildren.push(
        h('input', {
          ref: inputRef,
          type: 'text',
          class: 'ts-autocomplete__input',
          value: inputValue.value,
          placeholder: props.placeholder,
          disabled: props.disabled,
          onInput: handleInput,
          onFocus: handleFocus,
          onBlur: handleBlur,
          onKeydown: handleKeydown,
        })
      )

      if (props.clearable && props.modelValue && !props.disabled) {
        inputChildren.push(
          h('span', {
            class: 'ts-autocomplete__clear',
            onClick: handleClear,
          }, '×')
        )
      }

      // 下拉列表
      const listEl = visible.value && !isLoading.value
        ? h('div', {
            ref: popperRef,
            class: [
              'ts-autocomplete__popper',
              props.popperClass,
            ],
            style: popperStyle.value,
          }, [
            h('ul', { class: 'ts-autocomplete__list' },
              currentSuggestions.value.map((item, idx) =>
                h(
                  'li',
                  {
                    key: idx,
                    class: [
                      'ts-autocomplete__item',
                      { 'is-active': highlightedIndex.value === idx },
                    ],
                    onMouseenter: () => setHighlighted(idx),
                    onMousedown: (e: MouseEvent) => {
                      e.preventDefault()
                      handleSelect(idx)
                    },
                  },
                  [
                    h('span', { class: 'ts-autocomplete__item-value' }, item.value),
                    item.desc
                      ? h('span', { class: 'ts-autocomplete__item-desc' }, item.desc)
                      : null,
                  ]
                )
              )
            ),
          ])
        : null

      return h(
        'div',
        {
          ref: wrapperRef,
          class: wrapperClasses.value,
          style: props.style,
        },
        [
          h('div', { class: 'ts-autocomplete__input-wrap' }, inputChildren),
          // 加载中
          isLoading.value && visible.value
            ? h('div', {
                ref: popperRef,
                class: ['ts-autocomplete__popper', props.popperClass],
                style: popperStyle.value,
              }, [
                h('div', { class: 'ts-autocomplete__loading' }, '加载中...'),
              ])
            : listEl,
        ]
      )
    }
  },
})

export function installAutocomplete(app: App) {
  app.component(Autocomplete.name!, Autocomplete)
}

export default Autocomplete
