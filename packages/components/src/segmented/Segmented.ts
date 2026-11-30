import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted, nextTick } from 'vue'

export type SegmentedSize = 'large' | 'default' | 'small'

export interface SegmentedOption {
  label: string
  value: string | number
  disabled?: boolean
  icon?: string
}

const segmentedOptionValidator = (
  options: unknown
): boolean => {
  if (Array.isArray(options)) {
    return options.every(
      (item) =>
        typeof item === 'string' ||
        (item !== null && typeof item === 'object' && 'value' in (item as object))
    )
  }
  return false
}

export const segmentedProps = {
  modelValue: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  options: {
    type: Array as PropType<(string | SegmentedOption)[]>,
    default: () => [],
    validator: segmentedOptionValidator,
  },
  size: {
    type: String as PropType<SegmentedSize>,
    default: 'default',
  },
  block: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  justify: {
    type: Boolean,
    default: false,
  },
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
}

export type SegmentedProps = ExtractPropTypes<typeof segmentedProps>

export const segmentedEmits = {
  'update:modelValue': (value: string | number) => true,
  change: (value: string | number, event: MouseEvent) => true,
}

export type SegmentedEmits = typeof segmentedEmits

/**
 * TSElement Segmented 分段控制器
 * 水平排列的分段选择器，选中项有背景填充 + border-radius
 */
export const Segmented = defineComponent({
  name: 'TsSegmented',
  props: segmentedProps,
  emits: segmentedEmits,
  setup(props, { emit }) {
    const activeRef = ref<HTMLElement | null>(null)
    const indicatorStyle = ref<CSSProperties>({ opacity: 0 })
    const rootRef = ref<HTMLElement | null>(null)

    // 函数 ref - 只绑定激活元素
    const setActiveRef = (el: any) => {
      activeRef.value = el as HTMLElement | null
    }

    // 规范化 options
    const normalizedOptions = computed<SegmentedOption[]>(() => {
      return props.options.map((item) => {
        if (typeof item === 'string') {
          return { label: item, value: item }
        }
        return item
      })
    })

    const isActive = (value: string | number): boolean => {
      return props.modelValue === value
    }

    const handleSelect = (option: SegmentedOption, event: MouseEvent) => {
      if (props.disabled || option.disabled) return
      if (props.modelValue === option.value) return

      emit('update:modelValue', option.value)
      emit('change', option.value, event)
    }

    // 更新指示器位置
    const updateIndicator = () => {
      if (!activeRef.value || !rootRef.value) return

      const activeRect = activeRef.value.getBoundingClientRect()
      const rootRect = rootRef.value.getBoundingClientRect()

      indicatorStyle.value = {
        opacity: 1,
        transform: `translateX(${activeRect.left - rootRect.left}px)`,
        width: `${activeRect.width}px`,
        height: `${activeRect.height}px`,
      }
    }

    onMounted(() => {
      nextTick(() => {
        updateIndicator()
      })
    })

    watch(
      () => props.modelValue,
      () => {
        nextTick(() => {
          updateIndicator()
        })
      }
    )

    watch(
      () => props.options,
      () => {
        nextTick(() => {
          updateIndicator()
        })
      },
      { deep: true }
    )

    const getOptionClass = (option: SegmentedOption) => {
      return [
        'ts-segmented__item',
        {
          'ts-segmented__item--active': isActive(option.value),
          'ts-segmented__item--disabled': option.disabled || props.disabled,
        },
      ]
    }

    return () => {
      const rootClasses = [
        'ts-segmented',
        `ts-segmented--${props.size}`,
        {
          'ts-segmented--block': props.block,
          'ts-segmented--disabled': props.disabled,
        },
        props.class,
      ]

      const children = normalizedOptions.value.map((option) => {
        const isThisActive = isActive(option.value)

        // 用函数 ref 动态捕获激活元素
        const itemRef = isThisActive ? (setActiveRef as unknown as any) : undefined

        return h(
          'div',
          {
            ref: itemRef as any,
            class: getOptionClass(option),
            role: 'tab',
            'aria-selected': isThisActive,
            'aria-disabled': option.disabled || props.disabled,
            tabindex: option.disabled || props.disabled ? -1 : 0,
            onClick: (e: MouseEvent) => handleSelect(option, e),
          },
          [
            option.icon
              ? h('i', { class: ['ts-segmented__icon', option.icon] })
              : null,
            h('span', { class: 'ts-segmented__label' }, option.label),
          ]
        )
      })

      return h(
        'div',
        {
          ref: rootRef,
          class: rootClasses,
          style: props.style,
          role: 'tablist',
        },
        [
          // 指示器（选中项背景）
          h('div', {
            class: 'ts-segmented__indicator',
            style: indicatorStyle.value,
          }),
          h(
            'div',
            {
              class: [
                'ts-segmented__items',
                { 'ts-segmented__items--justify': props.justify },
              ],
              style: props.justify ? { display: 'flex', flex: 1 } : undefined,
            },
            children
          ),
        ]
      )
    }
  },
})

export function installSegmented(app: App) {
  app.component(Segmented.name!, Segmented)
}

export default Segmented
