import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, Teleport, computed, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { nextFrame, isClient } from '@ts-element-ui/utils'

export type DrawerDirection = 'rtl' | 'ltr' | 'ttb' | 'btt'
export type DrawerSize = '30%' | '50%' | number | string

export const drawerProps = {
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  size: {
    type: [String, Number] as PropType<DrawerSize>,
    default: '30%',
  },
  direction: {
    type: String as PropType<DrawerDirection>,
    default: 'rtl',
  },
  modal: {
    type: Boolean,
    default: true,
  },
  showClose: {
    type: Boolean,
    default: true,
  },
  closeOnClickModal: {
    type: Boolean,
    default: true,
  },
  closeOnPressEscape: {
    type: Boolean,
    default: true,
  },
  appendToBody: {
    type: Boolean,
    default: false,
  },
  lockScroll: {
    type: Boolean,
    default: true,
  },
  customClass: {
    type: String,
    default: '',
  },
  beforeClose: {
    type: Function as PropType<(done: () => void) => void | Promise<void>>,
    default: undefined,
  },
  destroyOnClose: {
    type: Boolean,
    default: false,
  },
  zIndex: {
    type: Number,
    default: undefined,
  },
  modalClass: {
    type: String,
    default: '',
  },
}

export type DrawerProps = ExtractPropTypes<typeof drawerProps>

export const drawerEmits = {
  'update:modelValue': (value: boolean) => true,
  open: () => true,
  opened: () => true,
  close: () => true,
  closed: () => true,
}

export type DrawerEmits = typeof drawerEmits

const directionTransform: Record<DrawerDirection, { open: string; close: string; axis: 'X' | 'Y' }> = {
  rtl: { open: 'translateX(0)', close: 'translateX(100%)', axis: 'X' },
  ltr: { open: 'translateX(0)', close: 'translateX(-100%)', axis: 'X' },
  ttb: { open: 'translateY(0)', close: 'translateY(-100%)', axis: 'Y' },
  btt: { open: 'translateY(0)', close: 'translateY(100%)', axis: 'Y' },
}

/**
 * TSElement Drawer 组件
 */
export const Drawer = defineComponent({
  name: 'TsDrawer',
  props: drawerProps,
  emits: drawerEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const isVisible = ref(false)
    const isClosing = ref(false)
    const displayContent = ref(true)
    const zIndex = ref(props.zIndex ?? 2000)
    const animating = ref(false)
    const drawerRef = ref<HTMLElement | null>(null)

    const trapFocus = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const el = drawerRef.value
      /* v8 ignore next 2 */
      if (!el) return
      const focusables = el.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (focusables.length === 0) return
      const first = focusables[0] as HTMLElement
      const last = focusables[focusables.length - 1] as HTMLElement
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }

    const sizeStyle = computed<CSSProperties>(() => {
      const s = typeof props.size === 'number' ? `${props.size}px` : props.size
      const axis = directionTransform[props.direction].axis
      if (axis === 'X') return { width: s }
      return { height: s }
    })

    const enterFrom = computed(() => directionTransform[props.direction].close)
    const enterTo = computed(() => directionTransform[props.direction].open)

    const handleClose = () => {
      if (isClosing.value) return

      const doClose = () => {
        isClosing.value = true
        animating.value = true
        // 触发过渡：从 open -> close
        isVisible.value = false
        emit('close')
        setTimeout(() => {
          isClosing.value = false
          animating.value = false
          emit('closed')
          emit('update:modelValue', false)
          if (props.destroyOnClose) {
            displayContent.value = false
          }
        }, 300)
      }

      if (props.beforeClose) {
        const result = props.beforeClose(doClose)
        if (result && typeof (result as Promise<void>).then === 'function') {
          ;(result as Promise<void>).then(doClose).catch(() => {})
        }
      } else {
        doClose()
      }
    }

    const handleModalClick = () => {
      if (props.closeOnClickModal) {
        handleClose()
      }
    }

    watch(
      () => props.modelValue,
      (val) => {
        if (val) {
          displayContent.value = true
          isVisible.value = true
          animating.value = true
          emit('open')
          zIndex.value += 1
          nextFrame(() => {
            // 过渡到 open 状态
          })
          if (props.closeOnPressEscape) {
            const escHandler = (e: KeyboardEvent) => {
              if (e.key === 'Escape') handleClose()
              document.removeEventListener('keydown', escHandler)
            }
            document.addEventListener('keydown', escHandler)
          }
          if (props.lockScroll) {
            document.body.style.overflow = 'hidden'
          }
        } else {
          if (props.lockScroll && isClient) {
            document.body.style.overflow = ''
            document.body.style.paddingRight = ''
          }
          isVisible.value = false
        }
      }
    )

    onMounted(async () => {
      if (props.modelValue) {
        isVisible.value = true
        animating.value = true
      }
      await nextTick()
      if (drawerRef.value) {
        drawerRef.value.focus()
        drawerRef.value.addEventListener('keydown', trapFocus)
      }
    })

    onBeforeUnmount(() => {
      drawerRef.value?.removeEventListener('keydown', trapFocus)
    })

    return () => {
      if (!isVisible.value && !displayContent.value && !animating.value) return null
      if (!isVisible.value && props.destroyOnClose && !animating.value) return null

      const transform = isVisible.value ? enterTo.value : enterFrom.value
      const rootStyle = { zIndex: zIndex.value }
      const panelStyle: CSSProperties = {
        ...sizeStyle.value,
        transform,
        transition: 'transform 0.3s ease',
      }

      const content = h('div', { class: 'ts-drawer-root', style: rootStyle }, [
        // Modal
        props.modal
          ? h('div', {
              class: ['ts-modal', props.modalClass],
              onClick: handleModalClick,
            })
          : null,
        // Drawer panel
        h(
          'div',
          {
            ref: drawerRef,
            class: [
              'ts-drawer',
              `ts-drawer--${props.direction}`,
              props.customClass,
            ],
            style: panelStyle,
            role: 'dialog',
            'aria-modal': props.modal ? 'true' : 'false',
            'aria-labelledby': 'ts-drawer-title',
            'aria-describedby': 'ts-drawer-body',
            tabindex: -1,
          },
          [
            // Header
            h('div', { class: 'ts-drawer__header' }, [
              slots.title
                ? h('div', { id: 'ts-drawer-title', class: 'ts-drawer__title' }, slots.title())
                : props.title
                ? h('div', { id: 'ts-drawer-title', class: 'ts-drawer__title' }, props.title)
                : null,
              props.showClose
                ? h(
                    'button',
                    {
                      class: 'ts-drawer__close',
                      onClick: handleClose,
                      type: 'button',
                      'aria-label': 'close',
                    },
                    [h('i', { class: 'ts-icon-Close' })]
                  )
                : null,
            ]),
            // Body
            h('div', { id: 'ts-drawer-body', class: 'ts-drawer__body' }, slots.default?.()),
            // Footer
            slots.footer ? h('div', { class: 'ts-drawer__footer' }, slots.footer()) : null,
          ]
        ),
      ])

      return props.appendToBody ? h(Teleport, { to: 'body' }, [content]) : content
    }
  },
})

export function installDrawer(app: App) {
  app.component(Drawer.name!, Drawer)
}

export default Drawer
