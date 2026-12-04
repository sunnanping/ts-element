import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import {
  defineComponent,
  h,
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  nextTick,
  watch,
} from 'vue'
import { isClient } from '@ts-element-ui/utils'

export const scrollbarProps = {
  height: {
    type: [String, Number],
    default: undefined,
  },
  maxHeight: {
    type: [String, Number],
    default: undefined,
  },
  native: {
    type: Boolean,
    default: false,
  },
  wrapStyle: {
    type: [String, Object] as PropType<string | CSSProperties>,
    default: '',
  },
  noresize: {
    type: Boolean,
    default: false,
  },
  /** 为 true 时滚动条 thumb 常驻显示 */
  always: {
    type: Boolean,
    default: false,
  },
  tag: {
    type: String,
    default: 'div',
  },
}

export type ScrollbarProps = ExtractPropTypes<typeof scrollbarProps>

/**
 * TSElement Scrollbar 组件
 * 隐藏原生滚动条，渲染自定义虚拟滚动条
 */
export const Scrollbar = defineComponent({
  name: 'TsScrollbar',
  props: scrollbarProps,
  setup(props, { slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const wrapRef = ref<HTMLElement | null>(null)
    const viewRef = ref<HTMLElement | null>(null)
    const thumbYRef = ref<HTMLElement | null>(null)
    const thumbXRef = ref<HTMLElement | null>(null)
    const barYRef = ref<HTMLElement | null>(null)
    const barXRef = ref<HTMLElement | null>(null)
    const isDragging = ref(false)

    const state = ref({
      wrapScrollTop: 0,
      wrapScrollLeft: 0,
      thumbTop: 0,
      thumbLeft: 0,
      thumbHeight: 0,
      thumbWidth: 0,
      visibleX: false,
      visibleY: false,
    })

    const updateThumb = () => {
      if (!wrapRef.value) return
      const wrap = wrapRef.value
      const thumbY = thumbYRef.value
      const thumbX = thumbXRef.value

      const viewH = wrap.clientHeight
      const viewW = wrap.clientWidth
      const scrollH = wrap.scrollHeight
      const scrollW = wrap.scrollWidth

      const visibleY = scrollH > viewH
      const visibleX = scrollW > viewW

      let thumbHeight = 0
      let thumbTop = 0
      if (visibleY) {
        thumbHeight = Math.max(34, (viewH / scrollH) * viewH)
        thumbTop = (wrap.scrollTop / (scrollH - viewH)) * (viewH - thumbHeight)
      }

      let thumbWidth = 0
      let thumbLeft = 0
      if (visibleX) {
        thumbWidth = Math.max(34, (viewW / scrollW) * viewW)
        thumbLeft = (wrap.scrollLeft / (scrollW - viewW)) * (viewW - thumbWidth)
      }

      state.value = {
        wrapScrollTop: wrap.scrollTop,
        wrapScrollLeft: wrap.scrollLeft,
        thumbTop,
        thumbLeft,
        thumbHeight,
        thumbWidth,
        visibleX,
        visibleY,
      }

      // 首次测量时虚拟滚动条尚未渲染，等 DOM 更新后再写入尺寸
      if (thumbY) {
        thumbY.style.height = `${thumbHeight}px`
        thumbY.style.transform = `translateY(${thumbTop}px)`
      }
      if (thumbX) {
        thumbX.style.width = `${thumbWidth}px`
        thumbX.style.transform = `translateX(${thumbLeft}px)`
      }
      if ((visibleY && !thumbY) || (visibleX && !thumbX)) {
        nextTick(updateThumb)
      }
    }

    let rafId: number | null = null
    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(updateThumb)
    }

    let resizeObserver: ResizeObserver | null = null

    onMounted(() => {
      nextTick(updateThumb)
      if (wrapRef.value && !props.noresize && (window as any).ResizeObserver) {
        resizeObserver = new ResizeObserver(() => updateThumb())
        resizeObserver.observe(wrapRef.value)
      }
    })

    onBeforeUnmount(() => {
      if (rafId) cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
      document.removeEventListener('mousemove', onDocumentMousemove)
      document.removeEventListener('mouseup', onDocumentMouseup)
    })

    // 拖动 thumb（支持纵向 / 横向）
    let draggingAxis: 'x' | 'y' | null = null
    let dragStartX = 0
    let dragStartY = 0
    let dragStartLeft = 0
    let dragStartTop = 0

    const onThumbMousedown = (axis: 'x' | 'y') => (e: MouseEvent) => {
      if (!wrapRef.value) return
      e.stopPropagation()
      draggingAxis = axis
      isDragging.value = true
      dragStartX = e.clientX
      dragStartY = e.clientY
      dragStartLeft = state.value.wrapScrollLeft
      dragStartTop = state.value.wrapScrollTop
      document.addEventListener('mousemove', onDocumentMousemove)
      document.addEventListener('mouseup', onDocumentMouseup)
    }

    const onDocumentMousemove = (e: MouseEvent) => {
      if (!draggingAxis || !wrapRef.value) return
      const wrap = wrapRef.value
      if (draggingAxis === 'y') {
        const viewH = wrap.clientHeight
        const scrollH = wrap.scrollHeight
        const range = viewH - state.value.thumbHeight
        if (range <= 0) return
        const deltaY = e.clientY - dragStartY
        const newTop = dragStartTop + (deltaY / range) * (scrollH - viewH)
        wrap.scrollTop = Math.max(0, Math.min(scrollH - viewH, newTop))
      } else {
        const viewW = wrap.clientWidth
        const scrollW = wrap.scrollWidth
        const range = viewW - state.value.thumbWidth
        if (range <= 0) return
        const deltaX = e.clientX - dragStartX
        const newLeft = dragStartLeft + (deltaX / range) * (scrollW - viewW)
        wrap.scrollLeft = Math.max(0, Math.min(scrollW - viewW, newLeft))
      }
    }

    const onDocumentMouseup = () => {
      draggingAxis = null
      isDragging.value = false
      document.removeEventListener('mousemove', onDocumentMousemove)
      document.removeEventListener('mouseup', onDocumentMouseup)
    }

    // 点击轨道空白处跳转
    const onBarClick = (axis: 'x' | 'y') => (e: MouseEvent) => {
      if (!wrapRef.value) return
      const bar = e.currentTarget as HTMLElement | null
      // 只有点击轨道本身（非 thumb）才按比例跳转
      if (!bar || e.target !== bar) return
      const wrap = wrapRef.value
      const rect = bar.getBoundingClientRect()
      if (axis === 'y') {
        const viewH = wrap.clientHeight
        const scrollH = wrap.scrollHeight
        const trackRange = rect.height - state.value.thumbHeight
        if (trackRange <= 0) return
        const offset = e.clientY - rect.top - state.value.thumbHeight / 2
        const ratio = Math.max(0, Math.min(1, offset / trackRange))
        wrap.scrollTop = ratio * (scrollH - viewH)
      } else {
        const viewW = wrap.clientWidth
        const scrollW = wrap.scrollWidth
        const trackRange = rect.width - state.value.thumbWidth
        if (trackRange <= 0) return
        const offset = e.clientX - rect.left - state.value.thumbWidth / 2
        const ratio = Math.max(0, Math.min(1, offset / trackRange))
        wrap.scrollLeft = ratio * (scrollW - viewW)
      }
    }

    const computedWrapStyle = computed<CSSProperties>(() => {
      const s: CSSProperties = {}
      if (props.height !== undefined) {
        s.height = typeof props.height === 'number' ? `${props.height}px` : props.height
      }
      if (props.maxHeight !== undefined) {
        s.maxHeight = typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight
      }
      return { ...s, ...(typeof props.wrapStyle === 'object' ? props.wrapStyle : {}) }
    })

    return () => {
      if (props.native) {
        return h(
          props.tag as string,
          {
            class: 'ts-scrollbar ts-scrollbar--native',
            style: computedWrapStyle.value,
          },
          slots.default?.()
        )
      }

      return h(
        'div',
        { class: ['ts-scrollbar', { 'is-dragging': isDragging.value }] },
        [
          h(
            props.tag as string,
            {
              ref: wrapRef,
              class: 'ts-scrollbar__wrap',
              style: computedWrapStyle.value,
              onScroll,
            },
            [
              h('div', {
                ref: viewRef,
                class: 'ts-scrollbar__view',
              }, slots.default?.()),
            ]
          ),
          state.value.visibleY
            ? h(
                'div',
                {
                  ref: barYRef,
                  class: [
                    'ts-scrollbar__bar',
                    'ts-scrollbar__bar--vertical',
                    'is-vertical',
                    { 'is-always': props.always },
                  ],
                  onClick: onBarClick('y'),
                },
                [
                  h('div', {
                    ref: thumbYRef,
                    class: ['ts-scrollbar__thumb', { 'is-always': props.always }],
                    onMousedown: onThumbMousedown('y'),
                  }),
                ]
              )
            : null,
          state.value.visibleX
            ? h(
                'div',
                {
                  ref: barXRef,
                  class: [
                    'ts-scrollbar__bar',
                    'ts-scrollbar__bar--horizontal',
                    'is-horizontal',
                    { 'is-always': props.always },
                  ],
                  onClick: onBarClick('x'),
                },
                [
                  h('div', {
                    ref: thumbXRef,
                    class: ['ts-scrollbar__thumb', { 'is-always': props.always }],
                    onMousedown: onThumbMousedown('x'),
                  }),
                ]
              )
            : null,
        ]
      )
    }
  },
})

export function installScrollbar(app: App) {
  app.component(Scrollbar.name!, Scrollbar)
}

export default Scrollbar
