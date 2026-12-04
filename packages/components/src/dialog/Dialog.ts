import type { App, PropType, ExtractPropTypes, VNode, Component } from 'vue'
import { defineComponent, h, Teleport, computed, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { isClient } from '@ts-element-ui/utils'

export type DialogSize = 'large' | 'default' | 'small' | string

export const dialogProps = {
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  width: {
    type: [String, Number] as PropType<string | number>,
    default: '50%',
  },
  size: {
    type: String as PropType<DialogSize>,
    default: 'default',
  },
  top: {
    type: String,
    default: '15vh',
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
  center: {
    type: Boolean,
    default: false,
  },
  alignCenter: {
    type: Boolean,
    default: false,
  },
  lockScroll: {
    type: Boolean,
    default: true,
  },
  appendToBody: {
    type: Boolean,
    default: false,
  },
  appendTo: {
    type: String as PropType<string | HTMLElement>,
    default: '',
  },
  beforeClose: {
    type: Function as PropType<(done: () => void) => void | Promise<void>>,
    default: undefined,
  },
  draggable: {
    type: Boolean,
    default: false,
  },
  customClass: {
    type: String,
    default: '',
  },
  fullscreen: {
    type: Boolean,
    default: false,
  },
  destroyOnClose: {
    type: Boolean,
    default: false,
  },
  modalClass: {
    type: String,
    default: '',
  },
  closeIcon: {
    type: [String, Object] as PropType<string | VNode>,
    default: '',
  },
  zIndex: {
    type: Number,
    default: undefined,
  },
}

export type DialogProps = ExtractPropTypes<typeof dialogProps>

export const dialogEmits = {
  'update:modelValue': (value: boolean) => true,
  open: () => true,
  opened: () => true,
  close: () => true,
  closed: () => true,
}

export type DialogEmits = typeof dialogEmits

export const Dialog = defineComponent({
  name: 'TsDialog',
  props: dialogProps,
  emits: dialogEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const isVisible = ref(false)
    const isClosing = ref(false)
    const displayContent = ref(true)
    const zIndex = ref(props.zIndex ?? 2000)
    const dialogRef = ref<HTMLElement | null>(null)

    // 拖拽偏移（相对定位位置的位移）
    const dragOffset = ref({ x: 0, y: 0 })
    let dragStart: { x: number; y: number; offsetX: number; offsetY: number } | null = null

    const handleDragMove = (e: MouseEvent) => {
      if (!dragStart) return
      dragOffset.value = {
        x: dragStart.offsetX + e.clientX - dragStart.x,
        y: dragStart.offsetY + e.clientY - dragStart.y,
      }
    }

    const stopDrag = () => {
      if (!dragStart) return
      dragStart = null
      document.removeEventListener('mousemove', handleDragMove)
      document.removeEventListener('mouseup', stopDrag)
    }

    const handleDragStart = (e: MouseEvent) => {
      if (!props.draggable) return
      dragStart = {
        x: e.clientX,
        y: e.clientY,
        offsetX: dragOffset.value.x,
        offsetY: dragOffset.value.y,
      }
      document.addEventListener('mousemove', handleDragMove)
      document.addEventListener('mouseup', stopDrag)
    }

    // 关闭时重置拖拽偏移
    const resetDrag = () => {
      dragOffset.value = { x: 0, y: 0 }
      stopDrag()
    }

    const trapFocus = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const el = dialogRef.value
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

    onMounted(async () => {
      await nextTick()
      if (dialogRef.value) {
        dialogRef.value.focus()
        dialogRef.value.addEventListener('keydown', trapFocus)
      }
    })

    onBeforeUnmount(() => {
      dialogRef.value?.removeEventListener('keydown', trapFocus)
      stopDrag()
    })

    const sizeWidthMap: Record<string, string> = {
      large: '80%',
      default: '50%',
      small: '30%',
    }

    const dialogWidth = computed(() => {
      if (props.fullscreen) return '100%'
      if (props.width !== '50%') return typeof props.width === 'number' ? `${props.width}px` : props.width
      if (props.size in sizeWidthMap) return sizeWidthMap[props.size]
      return props.width as string
    })

    const handleClose = () => {
      if (isClosing.value) return

      const doClose = () => {
        isClosing.value = true
        isVisible.value = false
        resetDrag()
        emit('close')
        setTimeout(() => {
          isClosing.value = false
          emit('closed')
          emit('update:modelValue', false)
          if (props.destroyOnClose) {
            displayContent.value = false
          }
        }, 300)
      }

      if (props.beforeClose) {
        const result = props.beforeClose(doClose)
        if (result && typeof result.then === 'function') {
          result.then(doClose).catch(() => {})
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
          emit('open')
          zIndex.value += 1
          // ESC 监听
          if (props.closeOnPressEscape) {
            const escHandler = (e: KeyboardEvent) => {
              if (e.key === 'Escape') handleClose()
              document.removeEventListener('keydown', escHandler)
            }
            document.addEventListener('keydown', escHandler)
          }
          // 锁定滚动
          if (props.lockScroll) {
            document.body.style.overflow = 'hidden'
          }
        } else {
          // 关闭：恢复 body 样式
          if (props.lockScroll && isClient) {
            document.body.style.overflow = ''
            document.body.style.paddingRight = ''
          }
          isVisible.value = false
          resetDrag()
          emit('close')
        }
      }
    )

    const renderCloseIcon = () => {
      const icon = props.closeIcon
      if (typeof icon === 'string' && icon) {
        return h('i', { class: `ts-icon-${icon}` })
      }
      if (icon && typeof icon !== 'string') {
        return h(icon as unknown as Component)
      }
      return h('i', { class: 'ts-icon-Close' })
    }

    return () => {
      if (!isVisible.value && !displayContent.value) return null
      if (!isVisible.value && props.destroyOnClose) return null

      const dialogStyle = {
        width: dialogWidth.value,
        marginTop: props.top,
        zIndex: zIndex.value,
        transform:
          props.draggable && (dragOffset.value.x || dragOffset.value.y)
            ? `translate(${dragOffset.value.x}px, ${dragOffset.value.y}px)`
            : undefined,
      }

      const content = h('div', { class: 'ts-dialog-root' }, [
        // Modal overlay
        props.modal
          ? h('div', {
              class: ['ts-modal', props.modalClass],
              style: { zIndex: zIndex.value - 1 },
              onClick: handleModalClick,
            })
          : null,
        // Dialog body
        h(
          'div',
          {
            ref: dialogRef,
            class: [
              'ts-dialog',
              {
                'ts-dialog--center': props.center,
                'ts-dialog--fullscreen': props.fullscreen,
                'ts-dialog--align-center': props.alignCenter,
              },
              props.customClass,
            ],
            style: dialogStyle,
            role: 'dialog',
            'aria-modal': props.modal ? 'true' : 'false',
            'aria-labelledby': 'ts-dialog-title',
            'aria-describedby': 'ts-dialog-body',
            tabindex: -1,
          },
          [
            // Header
            h(
              'div',
              {
                class: 'ts-dialog__header',
                style: props.draggable ? { cursor: 'move' } : undefined,
                onMousedown: handleDragStart,
              },
              [
                slots.title
                  ? h('div', { id: 'ts-dialog-title', class: 'ts-dialog__title' }, slots.title())
                  : props.title
                  ? h('div', { id: 'ts-dialog-title', class: 'ts-dialog__title' }, props.title)
                  : null,
                props.showClose
                  ? h(
                      'button',
                      {
                        class: 'ts-dialog__close',
                        onClick: handleClose,
                        type: 'button',
                        'aria-label': 'close',
                      },
                      [renderCloseIcon()]
                    )
                  : null,
              ]
            ),
            // Body
            h('div', { id: 'ts-dialog-body', class: 'ts-dialog__body' }, slots.default?.()),
            // Footer
            slots.footer ? h('div', { class: 'ts-dialog__footer' }, slots.footer()) : null,
          ]
        ),
      ])

      // appendTo 优先；appendToBody 为 true 时挂到 body；两者都未设置时原位渲染
      const teleportTarget = props.appendTo || (props.appendToBody ? 'body' : '')
      return teleportTarget ? h(Teleport, { to: teleportTarget }, [content]) : content
    }
  },
})

export function installDialog(app: App) {
  app.component(Dialog.name!, Dialog)
}

export default Dialog
