import type { App, PropType, ExtractPropTypes } from 'vue'
import {
  defineComponent,
  h,
  ref,
  computed,
  watch,
  inject,
  provide,
  onMounted,
  nextTick,
} from 'vue'

export type TabsType = '' | 'card' | 'border-card'

/**
 * TSElement TabPane 组件
 */
export interface TabPaneContext {
  name: string | number
  label: string
  disabled: boolean
  closable?: boolean
}

export const TabPane = defineComponent({
  name: 'TsTabPane',
  props: {
    name: {
      type: [String, Number],
      default: '',
    },
    label: {
      type: String,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    closable: {
      type: Boolean,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    const tabsCtx = inject<TabsContext | null>('ts-tabs', null)

    const pane: TabPaneContext = {
      name: props.name,
      label: props.label,
      disabled: props.disabled,
      closable: props.closable,
    }

    onMounted(() => {
      tabsCtx?.addPane(pane)
    })

    // 提供自身上下文
    provide('ts-tab-pane', pane)

    return () => {
      const active = tabsCtx?.activeName.value === props.name
      return h(
        'div',
        {
          id: `ts-tabpanel-${props.name}`,
          class: ['ts-tab-pane', { 'ts-tab-pane--active': active }],
          role: 'tabpanel',
          'aria-hidden': !active,
          'aria-labelledby': `ts-tab-${props.name}`,
          style: { display: active ? undefined : 'none' },
        },
        slots.default?.()
      )
    }
  },
})

/**
 * Tabs 上下文
 */
export interface TabsContext {
  activeName: import('vue').Ref<string | number>
  addPane: (pane: TabPaneContext) => void
  removePane: (name: string | number) => void
  paneList: import('vue').Ref<TabPaneContext[]>
}

export const tabsProps = {
  modelValue: {
    type: [String, Number],
    default: '',
  },
  type: {
    type: String as PropType<TabsType>,
    default: '',
  },
  closable: {
    type: Boolean,
    default: false,
  },
  addable: {
    type: Boolean,
    default: false,
  },
  tabPosition: {
    type: String as PropType<'top' | 'right' | 'bottom' | 'left'>,
    default: 'top',
  },
}

export type TabsProps = ExtractPropTypes<typeof tabsProps>

export const tabsEmits = {
  'update:modelValue': (name: string | number) => true,
  tabClick: (pane: TabPaneContext) => true,
  tabRemove: (name: string | number) => true,
  tabAdd: () => true,
}

export type TabsEmits = typeof tabsEmits

/**
 * TSElement Tabs 组件
 */
export const Tabs = defineComponent({
  name: 'TsTabs',
  props: tabsProps,
  emits: tabsEmits,
  setup(props, { emit, slots }) {
    const paneList = ref<TabPaneContext[]>([])
    const activeName = ref<string | number>(props.modelValue)

    watch(
      () => props.modelValue,
      (v) => {
        activeName.value = v
      }
    )

    watch(activeName, (v) => {
      emit('update:modelValue', v)
    })

    const addPane = (pane: TabPaneContext) => {
      if (!paneList.value.find((p) => p.name === pane.name)) {
        paneList.value.push(pane)
      }
      // 如果没有初始值，用第一个
      if (activeName.value === '' && paneList.value.length > 0) {
        activeName.value = paneList.value[0].name
      }
    }

    const removePane = (name: string | number) => {
      const idx = paneList.value.findIndex((p) => p.name === name)
      if (idx >= 0) {
        paneList.value.splice(idx, 1)
        if (activeName.value === name) {
          // 选择相邻
          const next = paneList.value[Math.max(0, idx - 1)]
          if (next) activeName.value = next.name
        }
      }
    }

    const ctx: TabsContext = {
      activeName,
      addPane,
      removePane,
      paneList,
    }
    provide('ts-tabs', ctx)

    const handleTabClick = (pane: TabPaneContext) => {
      if (pane.disabled) return
      activeName.value = pane.name
      emit('tabClick', pane)
    }

    const handleTabRemove = (e: MouseEvent, name: string | number) => {
      e.stopPropagation()
      removePane(name)
      emit('tabRemove', name)
    }

    return () => {
      // 渲染 nav：从 slot 中收集 TabPane children
      const children = slots.default?.() || []

      const navItems = paneList.value.map((pane) => {
        const isActive = activeName.value === pane.name
        const paneClosable = pane.closable !== undefined ? pane.closable : props.closable
        return h(
          'div',
          {
            class: [
              'ts-tabs__item',
              {
                'ts-tabs__item--active': isActive,
                'ts-tabs__item--disabled': pane.disabled,
              },
            ],
            role: 'tab',
            'aria-selected': isActive,
            'aria-controls': `ts-tabpanel-${pane.name}`,
            id: `ts-tab-${pane.name}`,
            tabindex: pane.disabled ? -1 : isActive ? 0 : -1,
            onClick: () => handleTabClick(pane),
          },
          [
            h('span', { class: 'ts-tabs__item-label' }, pane.label),
            paneClosable
              ? h(
                  'i',
                  {
                    class: 'ts-tabs__item-close',
                    onClick: (e: MouseEvent) => handleTabRemove(e, pane.name),
                  },
                  '×'
                )
              : null,
          ]
        )
      })

      return h(
        'div',
        {
          class: [
            'ts-tabs',
            props.type ? `ts-tabs--${props.type}` : '',
            `ts-tabs--${props.tabPosition}`,
          ],
        },
        [
          h(
            'div',
            { class: 'ts-tabs__nav-wrap' },
            h('div', { class: 'ts-tabs__nav', role: 'tablist', 'aria-label': 'Tab navigation' }, [
              ...navItems,
              props.addable
                ? h(
                    'i',
                    {
                      class: 'ts-tabs__item ts-tabs__add',
                      role: 'tab',
                      onClick: () => emit('tabAdd'),
                    },
                    '+'
                  )
                : null,
            ])
          ),
          h('div', { class: 'ts-tabs__content' }, children),
        ]
      )
    }
  },
})

export function installTabs(app: App) {
  app.component(Tabs.name!, Tabs)
  app.component(TabPane.name!, TabPane)
}

export default Tabs
