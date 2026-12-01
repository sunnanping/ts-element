import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, onBeforeUnmount } from 'vue'
import { computePosition, createAutoUpdate, isClient } from '@ts-element/utils'

export type PopconfirmPlacement =
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end'

export type PopconfirmButtonType = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default' | 'text'

export const popconfirmProps = {
  /** 确认框标题 */
  title: {
    type: String,
    default: '确定操作吗?',
  },
  /** 确认按钮文字 */
  confirmText: {
    type: String,
    default: '确定',
  },
  /** 取消按钮文字 */
  cancelText: {
    type: String,
    default: '取消',
  },
  /** 确认按钮类型 */
  confirmButtonType: {
    type: String as PropType<PopconfirmButtonType>,
    default: 'primary',
  },
  /** 取消按钮类型 */
  cancelButtonType: {
    type: String as PropType<PopconfirmButtonType>,
    default: 'default',
  },
  /** 自定义图标 */
  icon: {
    type: [String, Object] as PropType<string | Record<string, unknown>>,
    default: '',
  },
  /** 图标颜色 */
  iconColor: {
    type: String,
    default: '',
  },
  /** 是否隐藏图标 */
  hideIcon: {
    type: Boolean,
    default: false,
  },
  /** 弹出位置 */
  placement: {
    type: String as PropType<PopconfirmPlacement>,
    default: 'top',
  },
  /** 触发方式 */
  trigger: {
    type: String as PropType<'hover' | 'click' | 'focus'>,
    default: 'click',
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 是否显示箭头 */
  showArrow: {
    type: Boolean,
    default: true,
  },
  /** 偏移量 */
  offset: {
    type: Number,
    default: 6,
  },
}

export type PopconfirmProps = ExtractPropTypes<typeof popconfirmProps>

export const popconfirmEmits = {
  confirm: () => true,
  cancel: () => true,
}

export type PopconfirmEmits = typeof popconfirmEmits

/**
 * TSElement Popconfirm 气泡确认框组件
 */
export const Popconfirm = defineComponent({
  name: 'TsPopconfirm',
  props: popconfirmProps,
  emits: popconfirmEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const popoverRef = ref<HTMLElement | null>(null)
    const triggerRef = ref<HTMLElement | null>(null)
    let cleanupAutoUpdate: (() => void) | null = null
    let showTimer: ReturnType<typeof setTimeout> | null = null
    let hideTimer: ReturnType<typeof setTimeout> | null = null

    const scheduleShowPosition = () => {
      if (popoverRef.value && triggerRef.value) {
        try {
          const pos = computePosition({
            target: popoverRef.value,
            reference: triggerRef.value,
            placement: props.placement,
            offset: props.offset,
            autoFlip: true,
          })
          popoverRef.value!.style.top = `${pos.top}px`
          popoverRef.value!.style.left = `${pos.left}px`

          const popper = popoverRef.value!
          popper.className = popper.className.replace(/ts-popconfirm--(top|bottom|left|right)[-\w]*/g, '')
          popper.classList.add(`ts-popconfirm--${pos.placement}`)

          if (cleanupAutoUpdate) cleanupAutoUpdate()
          cleanupAutoUpdate = createAutoUpdate(
            () => scheduleShowPosition(),
            triggerRef.value!,
            popoverRef.value!
          )
        } catch {}
      }
    }

    const setVisible = (val: boolean) => {
      if (props.disabled) return
      visible.value = val
      if (val) {
        scheduleShowPosition()
      } else {
        if (cleanupAutoUpdate) {
          cleanupAutoUpdate()
          cleanupAutoUpdate = null
        }
      }
    }

    const handleConfirm = () => {
      emit('confirm')
      setVisible(false)
    }

    const handleCancel = () => {
      emit('cancel')
      setVisible(false)
    }

    const handlers = computed(() => {
      const h: Record<string, any> = {}

      if (props.trigger === 'click') {
        h.onClick = (e: Event) => {
          e.stopPropagation()
          setVisible(!visible.value)
        }
      }
      if (props.trigger === 'hover') {
        h.onMouseenter = () => {
          if (hideTimer) clearTimeout(hideTimer)
          setVisible(true)
        }
        h.onMouseleave = () => {
          hideTimer = setTimeout(() => setVisible(false), 100)
        }
      }
      if (props.trigger === 'focus') {
        h.onFocus = () => setVisible(true)
        h.onBlur = () => setVisible(false)
      }

      return h
    })

    // 点击外部关闭
    const handleDocumentClick = (e: MouseEvent) => {
      if (!visible.value) return
      const target = e.target as Node
      if (triggerRef.value && !triggerRef.value.contains(target)
          && popoverRef.value && !popoverRef.value.contains(target)) {
        setVisible(false)
      }
    }

    const onMounted = () => {
      if (typeof document !== 'undefined' && props.trigger === 'click') {
        document.addEventListener('click', handleDocumentClick)
      }
    }
    onMounted()

    onBeforeUnmount(() => {
      if (showTimer) clearTimeout(showTimer)
      if (hideTimer) clearTimeout(hideTimer)
      if (cleanupAutoUpdate) cleanupAutoUpdate()
      if (typeof document !== 'undefined' && props.trigger === 'click') {
        document.removeEventListener('click', handleDocumentClick)
      }
    })

    return () => {
      const trigger = slots.default?.()[0]

      const triggerEl = trigger
        ? h(trigger as object, {
            ref: triggerRef,
            ...handlers.value,
          })
        : null

      const popover = visible.value
        ? h(
            'div',
            {
              ref: popoverRef,
              class: [
                'ts-popconfirm',
                `ts-popconfirm--${props.placement}`,
              ],
              role: 'dialog',
              onMouseenter: () => { if (hideTimer) clearTimeout(hideTimer) },
              onMouseleave: () => {
                if (props.trigger === 'hover') {
                  hideTimer = setTimeout(() => setVisible(false), 100)
                }
              },
            },
            [
              // 箭头
              props.showArrow ? h('div', { class: 'ts-popconfirm__arrow' }) : null,

              // 内容区
              h('div', { class: 'ts-popconfirm__content' }, [
                // 图标
                !props.hideIcon
                  ? h('i', {
                      class: ['ts-popconfirm__icon', props.icon || ''],
                      style: props.iconColor ? { color: props.iconColor } : undefined,
                    })
                  : null,
                // 标题
                h('span', { class: 'ts-popconfirm__title' },
                  slots.title?.() ?? props.title
                ),
              ]),

              // 按钮区
              h('div', { class: 'ts-popconfirm__actions' }, [
                h('button', {
                  class: ['ts-popconfirm__btn', 'ts-popconfirm__btn--cancel', `ts-popconfirm__btn--${props.cancelButtonType}`],
                  onClick: handleCancel,
                }, props.cancelText),
                h('button', {
                  class: ['ts-popconfirm__btn', 'ts-popconfirm__btn--confirm', `ts-popconfirm__btn--${props.confirmButtonType}`],
                  onClick: handleConfirm,
                }, props.confirmText),
              ]),
            ]
          )
        : null

      return h('div', { class: 'ts-popconfirm-wrapper' }, [triggerEl, popover])
    }
  },
})

export function installPopconfirm(app: App) {
  app.component(Popconfirm.name!, Popconfirm)
}

export default Popconfirm
