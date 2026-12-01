import type { App, PropType, ExtractPropTypes, InjectionKey, CSSProperties } from 'vue'
import { defineComponent, h, ref, reactive, computed, inject, provide, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { computePosition } from '@ts-element/utils'

export type MenuMode = 'horizontal' | 'vertical'

export interface RegisteredMenuItem {
  index: string | number
  el: HTMLElement
  isSubMenu?: boolean
}

export interface MenuContext {
  activeIndex: string | number
  setActive: (index: string | number) => void
  handleSelect: (index: string | number, indexPath: (string | number)[]) => void
  openedMenus: (string | number)[]
  openMenu: (index: string | number) => void
  closeMenu: (index: string | number) => void
  collapseAllSubMenus: () => void
  collapse: boolean
  uniqueOpened: boolean
  mode: MenuMode
  background: string
  textColor: string
  activeTextColor: string
  popperClass?: string
  router: boolean
  // a11y: keyboard navigation
  registerItem: (item: RegisteredMenuItem) => void
  unregisterItem: (index: string | number) => void
  focusItem: (index: string | number) => void
  items: RegisteredMenuItem[]
}

export const menuContextKey: InjectionKey<MenuContext> = Symbol('menu')

export interface SubMenuContext {
  parentIndex: string | number | null
  isOpened: (index: string | number) => boolean
  handleOpen: (index: string | number) => void
  handleClose: (index: string | number) => void
}

export const subMenuContextKey: InjectionKey<SubMenuContext> = Symbol('submenu')

// ============ Menu ============

export const menuProps = {
  defaultActive: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  defaultOpeneds: {
    type: Array as PropType<(string | number)[]>,
    default: () => [],
  },
  mode: {
    type: String as PropType<MenuMode>,
    default: 'vertical',
  },
  collapse: {
    type: Boolean,
    default: false,
  },
  collapseTransition: {
    type: Boolean,
    default: true,
  },
  uniqueOpened: {
    type: Boolean,
    default: false,
  },
  router: {
    type: Boolean,
    default: false,
  },
  backgroundColor: {
    type: String,
    default: '',
  },
  textColor: {
    type: String,
    default: '',
  },
  activeTextColor: {
    type: String,
    default: '',
  },
  popperClass: {
    type: String,
    default: '',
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

export type MenuProps = ExtractPropTypes<typeof menuProps>

export const menuEmits = {
  select: (index: string | number, indexPath: (string | number)[]) => true,
  open: (index: string | number, indexPath: (string | number)[]) => true,
  close: (index: string | number, indexPath: (string | number)[]) => true,
}

export type MenuEmits = typeof menuEmits

export const Menu = defineComponent({
  name: 'TsMenu',
  props: menuProps,
  emits: menuEmits,
  setup(props, { emit, slots }) {
    const activeIndex = ref<string | number>(props.defaultActive)
    const openedMenus = ref<(string | number)[]>([...props.defaultOpeneds])
    const registeredItems = ref<RegisteredMenuItem[]>([])
    const focusedIndex = ref<number>(-1)
    const rootRef = ref<HTMLElement | null>(null)

    const setActive = (index: string | number) => {
      activeIndex.value = index
    }

    /**
     * MenuItem 点击后由子组件调用：更新激活项并向上抛出 select
     */
    const handleSelect = (index: string | number, indexPath: (string | number)[]) => {
      setActive(index)
      emit('select', index, indexPath)
    }

    const openMenu = (index: string | number) => {
      if (props.uniqueOpened) {
        openedMenus.value = [index]
      } else if (!openedMenus.value.includes(index)) {
        openedMenus.value.push(index)
      }
      emit('open', index, [index])
    }

    const closeMenu = (index: string | number) => {
      openedMenus.value = openedMenus.value.filter((i) => i !== index)
      emit('close', index, [index])
    }

    const collapseAllSubMenus = () => {
      openedMenus.value = []
    }

    const registerItem = (item: RegisteredMenuItem) => {
      if (!registeredItems.value.find((i) => i.index === item.index)) {
        registeredItems.value.push(item)
      }
    }
    const unregisterItem = (index: string | number) => {
      registeredItems.value = registeredItems.value.filter((i) => i.index !== index)
    }
    const focusItem = (index: string | number) => {
      const item = registeredItems.value.find((i) => i.index === index)
      if (item) {
        item.el.focus()
      }
    }

    const context: MenuContext = reactive({
      activeIndex: activeIndex.value,
      setActive,
      handleSelect,
      openedMenus: openedMenus.value,
      openMenu,
      closeMenu,
      collapseAllSubMenus,
      collapse: props.collapse,
      uniqueOpened: props.uniqueOpened,
      mode: props.mode,
      background: props.backgroundColor,
      textColor: props.textColor,
      activeTextColor: props.activeTextColor,
      popperClass: props.popperClass,
      router: props.router,
      registerItem,
      unregisterItem,
      focusItem,
      items: registeredItems.value,
    })

    provide(menuContextKey, context)

    // 响应式更新 context 引用
    watch(activeIndex, (val) => {
      context.activeIndex = val
    })
    watch(openedMenus, (val) => {
      context.openedMenus = val
    })
    watch(
      () => props.collapse,
      (val) => {
        context.collapse = val
        // collapse 时关闭所有子菜单
        if (val) {
          openedMenus.value = []
        }
      }
    )

    /**
     * a11y 方向键导航：ArrowDown/ArrowRight 下一项，ArrowUp/ArrowLeft 上一项
     * SubMenu: Enter/ArrowRight 展开，Esc/ArrowLeft 收起，ArrowUp/ArrowDown 在元素间循环
     */
    const handleKeydown = (e: KeyboardEvent) => {
      // Esc: 全局收起所有 SubMenu
      if (e.key === 'Escape') {
        e.preventDefault()
        collapseAllSubMenus()
        return
      }

      // 过滤掉 disabled 的 MenuItem / SubMenu
      const items = registeredItems.value.filter((i) => {
        if (i.isSubMenu) {
          return !i.el.classList.contains('ts-sub-menu--disabled')
        }
        return !i.el.classList.contains('ts-menu-item--disabled')
      })
      if (!items.length) return

      if (focusedIndex.value === -1) {
        // 首次 focus：激活 active 项或第一项
        const activeIdx = items.findIndex((i) => i.index === activeIndex.value)
        focusedIndex.value = activeIdx >= 0 ? activeIdx : 0
      }

      const current = items[focusedIndex.value]

      let handled = false

      // SubMenu 特判：Enter / ArrowRight 展开；ArrowLeft 收起
      if (current.isSubMenu) {
        const isOpened = openedMenus.value.includes(current.index)
        if (e.key === 'Enter' || e.key === 'ArrowRight') {
          e.preventDefault()
          if (!isOpened) {
            openMenu(current.index)
          }
          handled = true
          return
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          if (isOpened) {
            closeMenu(current.index)
          }
          handled = true
          return
        }
      }

      // 通用方向键：在所有顶级元素间循环
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        focusedIndex.value = (focusedIndex.value + 1) % items.length
        items[focusedIndex.value].el.focus()
        handled = true
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        focusedIndex.value = (focusedIndex.value - 1 + items.length) % items.length
        items[focusedIndex.value].el.focus()
        handled = true
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (current.isSubMenu) {
          // 理论上已在上面处理
        } else {
          current.el.click()
        }
        handled = true
      } else if (e.key === 'Home') {
        e.preventDefault()
        focusedIndex.value = 0
        items[0].el.focus()
        handled = true
      } else if (e.key === 'End') {
        e.preventDefault()
        focusedIndex.value = items.length - 1
        items[items.length - 1].el.focus()
        handled = true
      }
      if (handled) {
        e.stopPropagation()
      }
    }

    const handleRootFocus = (e: FocusEvent) => {
      // 当 focus 进入菜单根元素时，聚焦 active 项或第一项
      if (e.target !== rootRef.value) return
      const items = registeredItems.value.filter((i) => {
        if (i.isSubMenu) {
          return !i.el.classList.contains('ts-sub-menu--disabled')
        }
        return !i.el.classList.contains('ts-menu-item--disabled')
      })
      if (!items.length) return
      const activeIdx = items.findIndex((i) => i.index === activeIndex.value)
      focusedIndex.value = activeIdx >= 0 ? activeIdx : 0
      items[focusedIndex.value].el.focus()
    }

    const rootStyle = computed<CSSProperties>(() => {
      const s: CSSProperties = {}
      if (props.backgroundColor) s.backgroundColor = props.backgroundColor
      if (props.textColor) s.color = props.textColor
      return s
    })

    return () => {
      return h(
        'ul',
        {
          ref: rootRef,
          class: [
            'ts-menu',
            `ts-menu--${props.mode}`,
            {
              'ts-menu--collapse': props.collapse && props.mode === 'vertical',
              'ts-menu--collapse-transition': props.collapseTransition,
            },
            props.class,
          ],
          style: [rootStyle.value, props.style],
          role: 'menu',
          tabindex: 0,
          onFocus: handleRootFocus,
          onKeydown: handleKeydown,
        },
        slots.default?.()
      )
    }
  },
})

// ============ MenuItem ============

export const menuItemProps = {
  index: {
    type: [String, Number] as PropType<string | number>,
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
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
}

export type MenuItemProps = ExtractPropTypes<typeof menuItemProps>

export const MenuItem = defineComponent({
  name: 'TsMenuItem',
  props: menuItemProps,
  setup(props, { slots }) {
    const menu = inject(menuContextKey, null as MenuContext | null)
    const subMenuCtx = inject(subMenuContextKey, null as SubMenuContext | null)
    const liRef = ref<HTMLElement | null>(null)

    const isActive = computed(() => menu?.activeIndex === props.index)

    const itemStyle = computed<CSSProperties>(() => {
      const s: CSSProperties = {}
      if (isActive.value && menu?.activeTextColor) {
        s.color = menu.activeTextColor
      } else if (menu?.textColor) {
        s.color = menu.textColor
      }
      return s
    })

    const handleClick = (e: MouseEvent) => {
      if (props.disabled) return
      const path: (string | number)[] = [props.index]
      if (subMenuCtx?.parentIndex) path.unshift(subMenuCtx.parentIndex)
      // 通知 Menu：更新 activeIndex 并向上 emit select
      menu?.handleSelect(props.index, path)
      // 兼容 DOM 层监听：派发自定义事件冒泡到 .ts-menu
      const menuUl = (e.currentTarget as HTMLElement).closest('.ts-menu') as HTMLElement | null
      if (menuUl) {
        const ev = new CustomEvent('ts-menu-select', { bubbles: true, detail: { index: props.index, path } })
        menuUl.dispatchEvent(ev)
      }
    }

    onMounted(() => {
      if (liRef.value && menu) {
        menu.registerItem({ index: props.index, el: liRef.value })
      }
    })
    onBeforeUnmount(() => {
      if (menu) {
        menu.unregisterItem(props.index)
      }
    })

    return () => {
      const classes = [
        'ts-menu-item',
        {
          'ts-menu-item--active': isActive.value,
          'ts-menu-item--disabled': props.disabled,
          'ts-menu-item--divided': props.divided,
        },
        props.class,
      ]

      return h(
        'li',
        {
          ref: liRef,
          class: classes,
          style: [itemStyle.value, props.style],
          role: 'menuitem',
          tabindex: props.disabled ? -1 : -1, // 非 disabled 也设 -1：由 Menu 根统一处理键盘导航
          'aria-disabled': props.disabled,
          'aria-current': isActive.value,
          onClick: handleClick,
        },
        slots.default?.()
      )
    }
  },
})

// ============ SubMenu ============

export const subMenuProps = {
  index: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  popperClass: {
    type: String,
    default: '',
  },
  popperOffset: {
    type: Number,
    default: 4,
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

export type SubMenuProps = ExtractPropTypes<typeof subMenuProps>

export const SubMenu = defineComponent({
  name: 'TsSubMenu',
  props: subMenuProps,
  setup(props, { slots }) {
    const menu = inject(menuContextKey, null as MenuContext | null)
    const parentSub = inject(subMenuContextKey, null as SubMenuContext | null)

    const subMenuRef = ref<HTMLElement | null>(null)
    const titleRef = ref<HTMLElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)
    const isPopperOpen = ref(false)

    const openedMenus = computed(() => menu?.openedMenus ?? [])
    const isOpened = computed(() => openedMenus.value.includes(props.index))
    const isCollapse = computed(() => menu?.collapse ?? false)
    const isHorizontal = computed(() => menu?.mode === 'horizontal')
    const isDisabled = computed(() => props.disabled)

    const subContext: SubMenuContext = {
      parentIndex: props.index,
      isOpened: (idx) => openedMenus.value.includes(idx),
      handleOpen: (idx) => menu?.openMenu(idx),
      handleClose: (idx) => menu?.closeMenu(idx),
    }

    provide(subMenuContextKey, subContext)

    const handleTitleClick = () => {
      if (isDisabled.value) return
      if (isHorizontal.value && !isCollapse.value) {
        return // horizontal 模式下不响应点击
      }
      if (isOpened.value) {
        menu?.closeMenu(props.index)
      } else {
        menu?.openMenu(props.index)
      }
    }

    // hover 弹出层定位（horizontal 模式 / collapse 模式）
    const updatePopperPosition = () => {
      if (!subMenuRef.value || !popperRef.value) return
      const result = computePosition({
        target: popperRef.value,
        reference: subMenuRef.value,
        placement: isHorizontal.value ? 'bottom-start' : 'right-start',
        offset: props.popperOffset,
        autoFlip: true,
        autoShift: true,
      })
      popperRef.value.style.top = result.top + 'px'
      popperRef.value.style.left = result.left + 'px'
    }

    const handleMouseEnter = () => {
      if (isDisabled.value) return
      if (isHorizontal.value || isCollapse.value) {
        isPopperOpen.value = true
        nextTick(() => updatePopperPosition())
      }
    }

    const handleMouseLeave = () => {
      if (isHorizontal.value || isCollapse.value) {
        isPopperOpen.value = false
      }
    }

    onMounted(() => {
      // 注册到 Menu 的 keyboard nav 列表
      if (menu && titleRef.value) {
        menu.registerItem({ index: props.index, el: titleRef.value, isSubMenu: true })
      }
    })

    onBeforeUnmount(() => {
      if (menu) {
        menu.unregisterItem(props.index)
      }
      if (popperRef.value && popperRef.value.parentNode) {
        popperRef.value.parentNode.removeChild(popperRef.value)
      }
    })

    return () => {
      const classes = [
        'ts-sub-menu',
        {
          'ts-sub-menu--opened': isOpened.value && !isCollapse.value,
          'ts-sub-menu--disabled': isDisabled.value,
          'ts-sub-menu--collapse': isCollapse.value,
        },
        props.class,
      ]

      const titleClasses = [
        'ts-sub-menu__title',
        {
          'is-active': isOpened.value,
          'is-disabled': isDisabled.value,
        },
      ]

      const submenuContent = slots.default?.() ?? []

      // vertical 非 collapse 模式：直接内嵌
      if (!isHorizontal.value && !isCollapse.value) {
        return h(
          'li',
          {
            ref: subMenuRef,
            class: classes,
            style: props.style,
            role: 'menuitem',
            onMouseenter: handleMouseEnter,
            onMouseleave: handleMouseLeave,
          },
          [
            h(
              'div',
              {
                ref: titleRef,
                class: titleClasses,
                role: 'button',
                tabindex: isDisabled.value ? -1 : 0,
                onclick: handleTitleClick,
                style: menu?.textColor ? { color: menu.textColor } : undefined,
              },
              [
                // icon slot
                slots.icon ? h('span', { class: 'ts-sub-menu__icon' }, slots.icon()) : null,
                h('span', { class: 'ts-sub-menu__text' }, slots.title?.() ?? []),
                h('i', {
                  class: [
                    'ts-sub-menu__arrow',
                    isOpened.value ? 'is-opened' : '',
                  ],
                }),
              ]
            ),
            h(
              'ul',
              {
                class: ['ts-sub-menu__children', { 'is-opened': isOpened.value }],
                role: 'menu',
              },
              submenuContent
            ),
          ]
        )
      }

      // horizontal 或 collapse 模式：hover 弹出层
      const titleNode = h(
        'div',
        {
          ref: titleRef,
          class: titleClasses,
          role: 'button',
          tabindex: isDisabled.value ? -1 : 0,
          onclick: handleTitleClick,
          style: menu?.textColor ? { color: menu.textColor } : undefined,
        },
        [
          slots.icon ? h('span', { class: 'ts-sub-menu__icon' }, slots.icon()) : null,
          h('span', { class: 'ts-sub-menu__text' }, slots.title?.() ?? []),
          !isCollapse.value
            ? h('i', { class: 'ts-sub-menu__arrow' })
            : null,
        ]
      )

      const popperNode = isPopperOpen.value
        ? h(
            'div',
            {
              ref: popperRef,
              class: [
                'ts-sub-menu__popper',
                { 'is-visible': isPopperOpen.value },
                props.popperClass || menu?.popperClass,
              ].filter(Boolean),
              style: { position: 'fixed', zIndex: 2000 },
              role: 'menu',
            },
            [
              h('ul', { class: 'ts-sub-menu__children', role: 'menu' }, submenuContent),
            ]
          )
        : null

      return h(
        'li',
        {
          ref: subMenuRef,
          class: classes,
          style: props.style,
          role: 'menuitem',
          onMouseenter: handleMouseEnter,
          onMouseleave: handleMouseLeave,
        },
        [titleNode, popperNode]
      )
    }
  },
})

export function installMenu(app: App) {
  app.component(Menu.name!, Menu)
  app.component(MenuItem.name!, MenuItem)
  app.component(SubMenu.name!, SubMenu)
}

export default Menu
