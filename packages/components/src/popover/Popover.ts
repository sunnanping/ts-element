import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { computePosition, createAutoUpdate, isClient } from '@ts-element-ui/utils'

export type PopoverPlacement =
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end'

export type PopoverTrigger = 'hover' | 'click' | 'focus' | 'manual'

export const popoverProps = {
  /** 弹出位置 */
  placement: {
    type: String as PropType<PopoverPlacement>,
    default: 'bottom',
  },
  /** 触发方式 */
  trigger: {
    type: [String, Array] as PropType<PopoverTrigger | PopoverTrigger[]>,
    default: 'click',
  },
  /** 弹出框宽度 */
  width: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  /** 标题 */
  title: {
    type: String,
    default: '',
  },
  /** 内容 */
  content: {
    type: String,
    default: '',
  },
  /** 弹出层自定义类名 */
  popperClass: {
    type: String,
    default: '',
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
  /** 延迟显示 */
  showAfter: {
    type: Number,
    default: 0,
  },
  /** 延迟隐藏 */
  hideAfter: {
    type: Number,
    default: 100,
  },
  /** 是否可鼠标进入弹出层 */
  enterable: {
    type: Boolean,
    default: true,
  },
  /** 受控显示 */
  visible: {
    type: Boolean,
    default: undefined,
  },
}

export type PopoverProps = ExtractPropTypes<typeof popoverProps>

export const popoverEmits = {
  'update:visible': (val: boolean) => true,
  show: () => true,
  hide: () => true,
}

export type PopoverEmits = typeof popoverEmits

/**
 * TSElement Popover 弹出框组件
 * Tooltip 的富文本变体，支持 title slot + content slot
 */
export const Popover = defineComponent({
  name: 'TsPopover',
  props: popoverProps,
  emits: popoverEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const localVisible = ref(false)
    const popoverRef = ref<HTMLElement | null>(null)
    const triggerRef = ref<HTMLElement | null>(null)
    let showTimer: ReturnType<typeof setTimeout> | null = null
    let hideTimer: ReturnType<typeof setTimeout> | null = null
    let cleanupAutoUpdate: (() => void) | null = null

    const isVisible = computed(() => {
      if (props.visible !== undefined) return props.visible
      return localVisible.value
    })

    const setVisible = (val: boolean) => {
      if (props.disabled) return
      localVisible.value = val
      emit('update:visible', val)
      if (val) emit('show'); else emit('hide')
      if (val) {
        scheduleShowPosition()
      }
    }

    const scheduleShowPosition = () => {
      showTimer = setTimeout(() => {
        if (triggerRef.value && popoverRef.value) {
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
            popper.className = popper.className.replace(/ts-popover--(top|bottom|left|right)[-\w]*/g, '')
            popper.classList.add(`ts-popover--${pos.placement}`)

            if (cleanupAutoUpdate) cleanupAutoUpdate()
            cleanupAutoUpdate = createAutoUpdate(
              () => scheduleShowPosition(),
              triggerRef.value!,
              popoverRef.value!
            )
          } catch {}
        }
      }, props.showAfter)
    }

    const scheduleHide = () => {
      if (showTimer) clearTimeout(showTimer)
      hideTimer = setTimeout(() => {
        setVisible(false)
        if (cleanupAutoUpdate) {
          cleanupAutoUpdate()
          cleanupAutoUpdate = null
        }
      }, props.hideAfter)
    }

    const handlers = computed(() => {
      const triggers = Array.isArray(props.trigger) ? props.trigger : [props.trigger]
      const h: Record<string, () => void> = {}

      if (triggers.includes('hover')) {
        h.onMouseenter = () => { if (hideTimer) clearTimeout(hideTimer); setVisible(true) }
        h.onMouseleave = scheduleHide
      }
      if (triggers.includes('click')) {
        h.onClick = () => { setVisible(!isVisible.value) }
      }
      if (triggers.includes('focus')) {
        h.onFocus = () => setVisible(true)
        h.onBlur = scheduleHide
      }

      return h
    })

    // 点击外部关闭
    const handleDocumentClick = (e: MouseEvent) => {
      if (!isVisible.value) return
      const target = e.target as Node
      if (triggerRef.value && !triggerRef.value.contains(target)
          && popoverRef.value && !popoverRef.value.contains(target)) {
        setVisible(false)
      }
    }

    watch(isVisible, (val) => {
      if (val) {
        if (typeof document !== 'undefined') {
          const triggers = Array.isArray(props.trigger) ? props.trigger : [props.trigger]
          if (triggers.includes('click')) {
            document.addEventListener('click', handleDocumentClick)
          }
        }
      } else {
        if (typeof document !== 'undefined') {
          document.removeEventListener('click', handleDocumentClick)
        }
      }
    })

    onMounted(() => {
      const triggers = Array.isArray(props.trigger) ? props.trigger : [props.trigger]
      if (triggers.includes('click')) {
        document.addEventListener('click', handleDocumentClick)
      }
    })

    onBeforeUnmount(() => {
      if (showTimer) clearTimeout(showTimer)
      if (hideTimer) clearTimeout(hideTimer)
      if (cleanupAutoUpdate) cleanupAutoUpdate()
      if (typeof document !== 'undefined') {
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

      const popper = isVisible.value
        ? h(
            'div',
            {
              ref: popoverRef,
              class: [
                'ts-popover',
                `ts-popover--${props.placement}`,
                props.popperClass,
              ],
              role: 'dialog',
              style: props.width ? { width: typeof props.width === 'number' ? `${props.width}px` : props.width } : undefined,
              onMouseenter: () => { if (props.enterable && hideTimer) clearTimeout(hideTimer) },
              onMouseleave: () => { if (props.enterable) scheduleHide() },
            },
            [
              props.showArrow ? h('div', { class: 'ts-popover__arrow' }) : null,

              h('div', { class: 'ts-popover__content' }, [
                // 标题
                (slots.title || props.title)
                  ? h('div', { class: 'ts-popover__title' },
                      slots.title?.() ?? props.title
                    )
                  : null,

                // 内容
                slots.content
                  ? h('div', { class: 'ts-popover__body' }, slots.content())
                  : (props.content
                      ? h('div', { class: 'ts-popover__body' }, props.content)
                      : (slots.default
                          ? h('div', { class: 'ts-popover__body' }, slots.default())
                          : null)),
              ]),
            ]
          )
        : null

      return h('div', { class: 'ts-popover-wrapper' }, [triggerEl, popper])
    }
  },
})

export function installPopover(app: App) {
  app.component(Popover.name!, Popover)
}

export default Popover
