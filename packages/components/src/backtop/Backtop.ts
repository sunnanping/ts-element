import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, computed, ref, h, onMounted, onBeforeUnmount } from 'vue'
import { isClient } from '@ts-element-ui/utils'

export const backtopProps = {
  visibilityHeight: {
    type: Number,
    default: 200,
  },
  right: {
    type: String,
    default: '40px',
  },
  bottom: {
    type: String,
    default: '40px',
  },
  zIndex: {
    type: Number,
    default: 2000,
  },
  icon: {
    type: String,
    default: 'ts-icon-top',
  },
  target: {
    type: String,
    default: '',
  },
}

export type BacktopProps = ExtractPropTypes<typeof backtopProps>

export const backtopEmits = {
  click: (event: MouseEvent) => true,
}

export type BacktopEmits = typeof backtopEmits

/**
 * TSElement Backtop 组件
 * 滚动超过 visibility-height 显示，点击平滑滚动到顶部
 */
export const Backtop = defineComponent({
  name: 'TsBacktop',
  props: backtopProps,
  emits: backtopEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    let targetEl: Window | HTMLElement = window
    let scrollContainer: HTMLElement | null = null

    const handleScroll = () => {
      const scrollTop =
        targetEl === window
          ? window.pageYOffset || document.documentElement.scrollTop
          : (targetEl as HTMLElement).scrollTop
      visible.value = scrollTop >= props.visibilityHeight
    }

    const scrollToTop = () => {
      if (targetEl === window) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        ;(targetEl as HTMLElement).scrollTo({ top: 0, behavior: 'smooth' })
      }
    }

    const handleClick = (e: MouseEvent) => {
      scrollToTop()
      emit('click', e)
    }

    const topStyle = computed<CSSProperties>(() => ({
      right: props.right,
      bottom: props.bottom,
      zIndex: props.zIndex,
      display: visible.value ? '' : 'none',
    }))

    onMounted(() => {
      if (props.target) {
        scrollContainer = document.querySelector(props.target) as HTMLElement | null
        if (scrollContainer) targetEl = scrollContainer
      }
      targetEl.addEventListener('scroll', handleScroll)
      handleScroll()
    })

    onBeforeUnmount(() => {
      targetEl.removeEventListener('scroll', handleScroll)
    })

    return () => {
      const iconNode = slots.default
        ? slots.default()
        : h('i', { class: ['ts-icon', props.icon] }, ['↑'])

      return h(
        'div',
        {
          class: 'ts-backtop',
          style: topStyle.value,
          onClick: handleClick,
        },
        [iconNode]
      )
    }
  },
})

export function installBacktop(app: App) {
  app.component(Backtop.name!, Backtop)
}

export default Backtop
