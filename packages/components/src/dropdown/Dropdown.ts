import type { App, PropType, ExtractPropTypes, VNode } from 'vue'
import {
  defineComponent,
  h,
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  provide,
  nextTick,
} from 'vue'
import { computePosition, createAutoUpdate, isClient } from '@ts-element-ui/utils'

export type DropdownTrigger = 'hover' | 'click'
export type DropdownPlacement =
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'top' | 'top-start' | 'top-end'

export interface DropdownCommand {
  command: string | number | object
  label: string
  disabled?: boolean
  divided?: boolean
  icon?: string
}

export const dropdownProps = {
  trigger: {
    type: String as PropType<DropdownTrigger>,
    default: 'hover',
  },
  placement: {
    type: String as PropType<DropdownPlacement>,
    default: 'bottom-start',
  },
  hideOnClick: {
    type: Boolean,
    default: true,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  showTimeout: {
    type: Number,
    default: 150,
  },
}

export type DropdownProps = ExtractPropTypes<typeof dropdownProps>

export const dropdownEmits = {
  command: (command: string | number | object) => true,
  visibleChange: (visible: boolean) => true,
}

export type DropdownEmits = typeof dropdownEmits

/**
 * TSElement DropdownItem 组件
 */
export interface DropdownItemContext {
  disabled: boolean
  divided: boolean
}

export const DropdownItem = defineComponent({
  name: 'TsDropdownItem',
  props: {
    command: {
      type: [String, Number, Object] as PropType<string | number | object>,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    divided: {
      type: Boolean,
      default: false,
    },
    icon: {
      type: String,
      default: '',
    },
  },
  emits: ['click'],
  setup(props, { emit, slots }) {
    const handleClick = (e: MouseEvent) => {
      if (props.disabled) return
      emit('click', props.command)
    }

    return () =>
      h(
        'li',
        {
          class: [
            'ts-dropdown-menu__item',
            {
              'ts-dropdown-menu__item--disabled': props.disabled,
              'ts-dropdown-menu__item--divided': props.divided,
            },
          ],
          onClick: handleClick,
        },
        [
          props.icon
            ? h('i', { class: ['ts-dropdown-menu__item-icon', props.icon] })
            : null,
          h('span', { class: 'ts-dropdown-menu__item-label' }, slots.default?.()),
        ]
      )
  },
})

/**
 * TSElement DropdownMenu 组件
 */
export const DropdownMenu = defineComponent({
  name: 'TsDropdownMenu',
  setup(_, { slots }) {
    return () => h('ul', { class: 'ts-dropdown-menu' }, slots.default?.())
  },
})

/**
 * TSElement Dropdown 组件
 * 支持：函数式触发 dropdownRef.value.showCommand({ command, label })
 */
export const Dropdown = defineComponent({
  name: 'TsDropdown',
  props: dropdownProps,
  emits: dropdownEmits,
  setup(props, { emit, slots, expose }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const triggerRef = ref<HTMLElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)
    let showTimer: ReturnType<typeof setTimeout> | null = null
    let hideTimer: ReturnType<typeof setTimeout> | null = null
    let cleanupAutoUpdate: (() => void) | null = null

    // 函数式：动态菜单项
    const dynamicItems = ref<DropdownCommand[]>([])

    const setVisible = (val: boolean) => {
      visible.value = val
      emit('visibleChange', val)
      if (val) {
        nextTick(doPosition)
      } else {
        if (cleanupAutoUpdate) {
          cleanupAutoUpdate()
          cleanupAutoUpdate = null
        }
      }
    }

    const doPosition = () => {
      if (!triggerRef.value || !popperRef.value) return
      try {
        const pos = computePosition({
          target: popperRef.value,
          reference: triggerRef.value,
          placement: props.placement,
          offset: 6,
          autoFlip: true,
        })
        popperRef.value!.style.top = `${pos.top}px`
        popperRef.value!.style.left = `${pos.left}px`

        if (cleanupAutoUpdate) cleanupAutoUpdate()
        cleanupAutoUpdate = createAutoUpdate(
          () => doPosition(),
          triggerRef.value!,
          popperRef.value!
        )
      } catch {}
    }

    const handleCommand = (command: string | number | object) => {
      emit('command', command)
      if (props.hideOnClick) setVisible(false)
    }

    // expose: showCommand 函数式触发
    expose({
      showCommand(item: DropdownCommand | DropdownCommand[]) {
        const arr = Array.isArray(item) ? item : [item]
        dynamicItems.value = arr
        setVisible(true)
      },
      hide() {
        setVisible(false)
        dynamicItems.value = []
      },
      get visible() {
        return visible.value
      },
    })

    const scheduleShow = () => {
      if (hideTimer) clearTimeout(hideTimer)
      showTimer = setTimeout(() => setVisible(true), props.showTimeout)
    }
    const scheduleHide = () => {
      if (showTimer) clearTimeout(showTimer)
      hideTimer = setTimeout(() => setVisible(false), props.showTimeout)
    }

    const handleTriggerClick = () => {
      setVisible(!visible.value)
    }

    // 点击外部关闭
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (
        popperRef.value &&
        !popperRef.value.contains(target) &&
        triggerRef.value &&
        !triggerRef.value.contains(target)
      ) {
        setVisible(false)
      }
    }

    onMounted(() => {
      if (props.trigger === 'click') {
        document.addEventListener('click', handleClickOutside)
      }
    })

    onBeforeUnmount(() => {
      if (showTimer) clearTimeout(showTimer)
      if (hideTimer) clearTimeout(hideTimer)
      if (cleanupAutoUpdate) cleanupAutoUpdate()
      document.removeEventListener('click', handleClickOutside)
    })

    // 渲染动态菜单项
    const renderDynamicMenu = () =>
      h('ul', { class: 'ts-dropdown-menu' },
        dynamicItems.value.map((item) =>
          h(
            'li',
            {
              class: [
                'ts-dropdown-menu__item',
                {
                  'ts-dropdown-menu__item--disabled': item.disabled,
                  'ts-dropdown-menu__item--divided': item.divided,
                },
              ],
              onClick: () => {
                if (item.disabled) return
                handleCommand(item.command)
              },
            },
            [
              item.icon
                ? h('i', { class: ['ts-dropdown-menu__item-icon', item.icon] })
                : null,
              h('span', { class: 'ts-dropdown-menu__item-label' }, item.label),
            ]
          )
        )
      )

    // 渲染 slot 中的 DropdownItem
    const renderSlotMenu = () => {
      const items = slots.default?.() || []
      // 包装 DropdownItem 的 click
      return h('ul', { class: 'ts-dropdown-menu' },
        items.map((node) => {
          // 给 DropdownItem 注入 command 事件
          const originalOnClick = (node.props as any)?.onClick
          return h(
            node as any,
            {
              onClick: (cmd: any) => {
                handleCommand(cmd)
                originalOnClick?.(cmd)
              },
            },
            (node as any).children
          )
        })
      )
    }

    return () => {
      const triggerContent = slots.trigger?.()[0]
      const trigger = triggerContent
        ? h(
            triggerContent as object,
            {
              ref: triggerRef,
              class: ['ts-dropdown', (triggerContent as any).props?.class || ''],
              tabindex: props.tabindex,
              ...(props.trigger === 'hover'
                ? { onMouseenter: scheduleShow, onMouseleave: scheduleHide }
                : { onClick: handleTriggerClick }),
            }
          )
        : null

      const popper = visible.value
        ? h(
            'div',
            {
              ref: popperRef,
              class: 'ts-dropdown__popper',
              style: {
                position: 'fixed',
                top: '0',
                left: '0',
                zIndex: 2000,
              },
              onMouseenter: () => {
                if (props.trigger === 'hover' && hideTimer) clearTimeout(hideTimer)
              },
              onMouseleave: () => {
                if (props.trigger === 'hover') scheduleHide()
              },
            },
            dynamicItems.value.length ? renderDynamicMenu() : renderSlotMenu()
          )
        : null

      return h('div', { class: 'ts-dropdown-wrapper' }, [trigger, popper])
    }
  },
})

export function installDropdown(app: App) {
  app.component(Dropdown.name!, Dropdown)
  app.component(DropdownMenu.name!, DropdownMenu)
  app.component(DropdownItem.name!, DropdownItem)
}

export default Dropdown
