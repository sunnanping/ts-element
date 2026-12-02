import type { App, PropType, ExtractPropTypes, InjectionKey } from 'vue'
import { defineComponent, h, ref, computed, inject, provide, watch, onMounted } from 'vue'

export interface CollapseContext {
  activeNames: (string | number)[]
  accordion: boolean
  border: boolean
  toggleItem: (name: string | number) => void
  isActive: (name: string | number) => boolean
}

export const collapseContextKey: InjectionKey<CollapseContext> = Symbol('collapse')

export const collapseProps = {
  modelValue: {
    type: Array as PropType<(string | number)[]>,
    default: () => [],
  },
  accordion: {
    type: Boolean,
    default: false,
  },
  border: {
    type: Boolean,
    default: true,
  },
}

export type CollapseProps = ExtractPropTypes<typeof collapseProps>

export const collapseEmits = {
  'update:modelValue': (value: (string | number)[]) => true,
  change: (value: (string | number)[]) => true,
}

export type CollapseEmits = typeof collapseEmits

export const Collapse = defineComponent({
  name: 'TsCollapse',
  props: collapseProps,
  emits: collapseEmits,
  setup(props, { emit, slots }) {
    const activeNames = ref<(string | number)[]>([...props.modelValue])

    watch(
      () => props.modelValue,
      (val) => {
        activeNames.value = [...val]
      },
      { deep: true }
    )

    const isActive = (name: string | number): boolean => {
      return activeNames.value.includes(name)
    }

    const toggleItem = (name: string | number) => {
      let next: (string | number)[]
      if (props.accordion) {
        next = isActive(name) ? [] : [name]
      } else {
        next = isActive(name)
          ? activeNames.value.filter((n) => n !== name)
          : [...activeNames.value, name]
      }
      activeNames.value = next
      emit('update:modelValue', next)
      emit('change', next)
    }

    provide(collapseContextKey, {
      activeNames: activeNames.value,
      accordion: props.accordion,
      border: props.border,
      toggleItem,
      isActive,
    })

    return () => {
      return h(
        'div',
        {
          class: [
            'ts-collapse',
            { 'ts-collapse--border': props.border },
          ],
          role: 'tablist',
        },
        slots.default?.()
      )
    }
  },
})

export const collapseItemProps = {
  name: {
    type: [String, Number] as PropType<string | number>,
    default: undefined,
  },
  title: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
}

export type CollapseItemProps = ExtractPropTypes<typeof collapseItemProps>

export const CollapseItem = defineComponent({
  name: 'TsCollapseItem',
  props: collapseItemProps,
  setup(props, { slots }) {
    const collapse = inject(collapseContextKey, null as CollapseContext | null)

    const name = computed(() => {
      return props.name ?? props.title
    })

    const isActive = computed(() => {
      return collapse?.isActive(name.value) ?? false
    })

    const contentRef = ref<HTMLElement | null>(null)
    const contentHeight = ref(0)
    const mounted = ref(false)

    const updateHeight = () => {
      if (contentRef.value) {
        contentHeight.value = contentRef.value.scrollHeight
      }
    }

    // 内容挂载后测量高度，用于展开动画
    onMounted(updateHeight)

    // 过渡效果
    const contentStyle = computed(() => {
      if (!isActive.value) {
        return { maxHeight: '0', overflow: 'hidden', transition: 'max-height 0.3s ease' }
      }
      return {
        maxHeight: contentHeight.value + 'px',
        overflow: 'hidden',
        transition: 'max-height 0.3s ease',
      }
    })

    const handleClick = () => {
      if (props.disabled) return
      collapse?.toggleItem(name.value)
    }

    return () => {
      // 先用一次渲染拿到内容高度
      if (!mounted.value) {
        mounted.value = true
        // 使用 onMounted 代替
      }

      return h(
        'div',
        {
          class: [
            'ts-collapse-item',
            {
              'ts-collapse-item--active': isActive.value,
              'ts-collapse-item--disabled': props.disabled,
            },
          ],
        },
        [
          // Header
          h(
            'div',
            {
              class: 'ts-collapse-item__header',
              role: 'tab',
              'aria-expanded': isActive.value ? 'true' : 'false',
              onclick: handleClick,
            },
            [
              slots.title
                ? h('span', null, slots.title())
                : h('span', null, props.title),
              h('i', {
                class: [
                  'ts-collapse-item__arrow',
                  isActive.value ? 'is-active' : '',
                  'ts-icon-ArrowDown',
                ],
              }),
            ]
          ),
          // Content wrapper (always rendered to measure)
          h(
            'div',
            {
              class: 'ts-collapse-item__wrap',
              style: contentStyle.value,
              role: 'tabpanel',
            },
            [
              h(
                'div',
                {
                  ref: contentRef,
                  class: 'ts-collapse-item__content',
                },
                slots.default?.()
              ),
            ]
          ),
        ]
      )
    }
  },
})

export function installCollapse(app: App) {
  app.component(Collapse.name!, Collapse)
  app.component(CollapseItem.name!, CollapseItem)
}

export default Collapse
