import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { nextFrame, isClient } from '@ts-element-ui/utils'

export const affixProps = {
  offsetTop: {
    type: Number,
    default: 0,
  },
  offsetBottom: {
    type: Number as PropType<number | undefined>,
    default: undefined,
  },
  target: {
    type: String,
    default: '',
  },
  zIndex: {
    type: Number,
    default: 100,
  },
  boundsShape: {
    type: [Object, String, Array] as PropType<CSSProperties | string | Record<string, boolean>>,
    default: '',
  },
  hideAnimation: {
    type: String,
    default: '',
  },
  showAnimation: {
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

export type AffixProps = ExtractPropTypes<typeof affixProps>

export const affixEmits = {
  change: (fixed: boolean) => true,
  scroll: ({ scrollTop, fixed }: { scrollTop: number; fixed: boolean }) => true,
}

export type AffixEmits = typeof affixEmits

/**
 * TSElement Affix 固钉组件
 * 监听滚动容器，根据 offsetTop/offsetBottom 切换 position: fixed
 */
export const Affix = defineComponent({
  name: 'TsAffix',
  props: affixProps,
  emits: affixEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：setup 顶层不能访问 window
    if (!isClient) {
      return () => h('div', { class: ['ts-affix-wrapper', props.class], style: props.style }, slots.default?.())
    }
    const wrapperRef = ref<HTMLElement | null>(null)
    const contentRef = ref<HTMLElement | null>(null)
    const fixed = ref(false)
    const placeholderHeight = ref(0)

    let targetEl: Window | HTMLElement = window

    const getScrollTop = (): number => {
      if (targetEl === window) {
        return window.pageYOffset || document.documentElement.scrollTop
      }
      return (targetEl as HTMLElement).scrollTop
    }

    const getTargetRect = (): { top: number; bottom: number; height: number } => {
      if (targetEl === window) {
        return {
          top: 0,
          bottom: document.documentElement.clientHeight,
          height: document.documentElement.clientHeight,
        }
      }
      const rect = (targetEl as HTMLElement).getBoundingClientRect()
      return { top: rect.top, bottom: rect.bottom, height: rect.height }
    }

    const handleScroll = () => {
      if (!wrapperRef.value) return

      const wrapperRect = wrapperRef.value.getBoundingClientRect()
      const { top: targetTop, height: targetHeight } = getTargetRect()

      let shouldFixed = false

      if (props.offsetBottom !== undefined) {
        // 基于 offsetBottom 判断
        const distanceToBottom = targetTop + targetHeight - wrapperRect.bottom
        shouldFixed = distanceToBottom <= props.offsetBottom
      } else {
        // 基于 offsetTop 判断
        const distanceToTop = wrapperRect.top - targetTop
        shouldFixed = distanceToTop <= props.offsetTop
      }

      // 边界检测（不超出 target 底部）
      if (shouldFixed && props.offsetBottom !== undefined && wrapperRef.value) {
        const contentHeight = wrapperRef.value.offsetHeight
        const maxTop = targetHeight - props.offsetBottom - contentHeight
        if (props.offsetTop !== undefined && maxTop < props.offsetTop) {
          shouldFixed = false
        }
      }

      if (shouldFixed !== fixed.value) {
        fixed.value = shouldFixed
        emit('change', shouldFixed)

        if (shouldFixed && wrapperRef.value) {
          placeholderHeight.value = wrapperRef.value.offsetHeight
        } else {
          placeholderHeight.value = 0
        }
      }

      emit('scroll', {
        scrollTop: getScrollTop(),
        fixed: fixed.value,
      })
    }

    const fixedStyle = computed<CSSProperties>(() => {
      if (!fixed.value || !wrapperRef.value) return {}

      const wrapperRect = wrapperRef.value.getBoundingClientRect()
      const s: CSSProperties = {
        position: 'fixed',
        zIndex: props.zIndex,
      }

      if (props.offsetBottom !== undefined) {
        s.bottom = `${props.offsetBottom}px`
        // 如果有 target 容器，需要计算 bottom 相对于 target
        if (targetEl !== window) {
          const targetRect = (targetEl as HTMLElement).getBoundingClientRect()
          s.bottom = `${window.innerHeight - targetRect.bottom + props.offsetBottom}px`
        }
      } else {
        s.top = `${props.offsetTop}px`
        if (targetEl !== window) {
          const targetRect = (targetEl as HTMLElement).getBoundingClientRect()
          s.top = `${targetRect.top + props.offsetTop}px`
        }
      }

      // 保持原来的 left 位置
      s.left = `${wrapperRect.left}px`
      s.width = `${wrapperRect.width}px`

      if (props.boundsShape) {
        Object.assign(s, props.boundsShape as CSSProperties)
      }

      return s
    })

    onMounted(() => {
      if (props.target) {
        const el = document.querySelector(props.target)
        if (el) targetEl = el as HTMLElement
      }
      nextFrame(() => {
        handleScroll()
        targetEl.addEventListener('scroll', handleScroll as EventListener)
        window.addEventListener('resize', handleScroll)
      })
    })

    onBeforeUnmount(() => {
      targetEl.removeEventListener('scroll', handleScroll as EventListener)
      window.removeEventListener('resize', handleScroll)
    })

    watch(
      () => props.target,
      (newTarget) => {
        targetEl.removeEventListener('scroll', handleScroll as EventListener)
        if (newTarget) {
          const el = document.querySelector(newTarget)
          if (el) targetEl = el as HTMLElement
        } else {
          targetEl = window
        }
        targetEl.addEventListener('scroll', handleScroll as EventListener)
      }
    )

    return () => {
      return h(
        'div',
        {
          class: ['ts-affix-wrapper', props.class],
          style: props.style,
        },
        [
          // 占位符（保持布局不跳动）
          fixed.value
            ? h('div', {
                style: { height: placeholderHeight.value + 'px', width: '100%' },
              })
            : null,
          h(
            'div',
            {
              ref: contentRef,
              class: [
                'ts-affix',
                { 'ts-affix--fixed': fixed.value },
                fixed.value && props.showAnimation ? props.showAnimation : '',
                !fixed.value && props.hideAnimation ? props.hideAnimation : '',
              ].filter(Boolean),
              style: fixedStyle.value,
            },
            [h('div', { ref: wrapperRef }, slots.default?.())]
          ),
        ]
      )
    }
  },
})

export function installAffix(app: App) {
  app.component(Affix.name!, Affix)
}

export default Affix
