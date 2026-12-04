import type { App, PropType, ExtractPropTypes, VNode } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { computePosition, createAutoUpdate } from '@ts-element-ui/utils'

export type TooltipPlacement =
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end'

export type TooltipTrigger = 'hover' | 'click' | 'focus' | 'manual'

export const tooltipProps = {
  content: {
    type: [String, Object] as PropType<string | VNode>,
    default: '',
  },
  placement: {
    type: String as PropType<TooltipPlacement>,
    default: 'top',
  },
  trigger: {
    type: [String, Array] as PropType<TooltipTrigger | TooltipTrigger[]>,
    default: 'hover',
  },
  effect: {
    type: String as PropType<'dark' | 'light'>,
    default: 'dark',
  },
  showAfter: {
    type: Number,
    default: 0,
  },
  hideAfter: {
    type: Number,
    default: 100,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  visible: {
    type: Boolean,
    default: undefined,
  },
  enterable: {
    type: Boolean,
    default: true,
  },
  popperClass: {
    type: String,
    default: '',
  },
  offset: {
    type: Number,
    default: 6,
  },
  arrowOffset: {
    type: Number,
    default: 0,
  },
  showArrow: {
    type: Boolean,
    default: true,
  },
  stopPopperMouseEvent: {
    type: Boolean,
    default: true,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
}

export type TooltipProps = ExtractPropTypes<typeof tooltipProps>

export const Tooltip = defineComponent({
  name: 'TsTooltip',
  props: tooltipProps,
  emits: ['update:visible', 'show', 'hide'],
  setup(props, { emit, slots }) {
    const localVisible = ref(false)
    const tooltipRef = ref<HTMLElement | null>(null)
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
      emit(val ? 'show' : 'hide')
      if (val) {
        scheduleShowPosition()
      }
    }

    const scheduleShowPosition = () => {
      showTimer = setTimeout(() => {
        if (triggerRef.value && tooltipRef.value) {
          try {
            const pos = computePosition({
              target: tooltipRef.value,
              reference: triggerRef.value,
              placement: props.placement,
              offset: props.offset,
              autoFlip: true,
            })
            tooltipRef.value!.style.top = `${pos.top}px`
            tooltipRef.value!.style.left = `${pos.left}px`

            // 设置 arrow 位置
            const arrow = tooltipRef.value!.querySelector('.ts-tooltip__arrow') as HTMLElement | null
            if (arrow) {
              const [base, align] = pos.placement.split('-')
              if (base === 'top' || base === 'bottom') {
                arrow.style.left = align === 'start' ? '8px'
                  : align === 'end' ? `calc(100% - 8px)`
                  : '50%'
                arrow.style.transform = align === undefined ? 'translateX(-50%)' : ''
                if (props.arrowOffset) {
                  arrow.style.transform = `${arrow.style.transform} translateX(${props.arrowOffset}px)`.trim()
                }
              } else if (props.arrowOffset) {
                // 左右方向的箭头通过水平外边距偏移，避免覆盖 CSS 的旋转
                arrow.style.marginLeft = `${props.arrowOffset}px`
              }
            }

            // 设置 placement class
            const popper = tooltipRef.value!
            popper.className = popper.className.replace(/ts-tooltip--(top|bottom|left|right)[-\w]*/g, '')
            popper.classList.add(`ts-tooltip--${pos.placement}`)

            if (cleanupAutoUpdate) cleanupAutoUpdate()
            cleanupAutoUpdate = createAutoUpdate(
              () => scheduleShowPosition(),
              triggerRef.value!,
              tooltipRef.value!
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

    // 是否阻止浮层上的鼠标事件冒泡
    const stopPopperEvent = (e: Event) => {
      if (props.stopPopperMouseEvent) e.stopPropagation()
    }

    const handlePopperMouseEnter = (e: MouseEvent) => {
      stopPopperEvent(e)
      if (props.enterable && hideTimer) clearTimeout(hideTimer)
    }

    const handlePopperMouseLeave = (e: MouseEvent) => {
      stopPopperEvent(e)
      if (props.enterable) scheduleHide()
    }

    onBeforeUnmount(() => {
      if (showTimer) clearTimeout(showTimer)
      if (hideTimer) clearTimeout(hideTimer)
      if (cleanupAutoUpdate) cleanupAutoUpdate()
    })

    return () => {
      const trigger = slots.default?.()[0]

      // 克隆 trigger 元素，添加 ref 和事件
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
              ref: tooltipRef,
              class: [
                'ts-tooltip',
                `ts-tooltip--${props.effect}`,
                `ts-tooltip--${props.placement}`,
                props.popperClass,
              ],
              role: 'tooltip',
              tabindex: props.tabindex,
              onMouseenter: handlePopperMouseEnter,
              onMouseleave: handlePopperMouseLeave,
              onMousedown: stopPopperEvent,
              onMouseup: stopPopperEvent,
              onClick: stopPopperEvent,
            },
            [
              props.showArrow ? h('div', { class: 'ts-tooltip__arrow' }) : null,
              h('div', { class: 'ts-tooltip__content' },
                typeof props.content === 'string' ? props.content : (props.content as VNode) || slots.content?.()
              ),
            ]
          )
        : null

      return h('div', { class: 'ts-tooltip-wrapper' }, [triggerEl, popper])
    }
  },
})

export function installTooltip(app: App) {
  app.component(Tooltip.name!, Tooltip)
}

export default Tooltip
