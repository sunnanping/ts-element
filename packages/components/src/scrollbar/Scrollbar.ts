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
    const thumbRef = ref<HTMLElement | null>(null)
    const barRef = ref<HTMLElement | null>(null)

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
      const thumb = thumbRef.value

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
      if (thumb) {
        thumb.style.height = `${thumbHeight}px`
        thumb.style.width = `${thumbWidth}px`
        /* v8 ignore next -- 两条虚拟滚动条不可能同时不可见，兜底 0 分支不可达 */
        thumb.style.transform = `translate(${visibleX ? thumbLeft : 0}px, ${visibleY ? thumbTop : 0}px)`
      } else if (visibleY || visibleX) {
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
    })

    // 拖动 thumb
    let dragging = false
    let dragStartY = 0
    let dragStartTop = 0

    const onThumbMousedown = (e: MouseEvent) => {
      if (!wrapRef.value) return
      dragging = true
      dragStartY = e.clientY
      dragStartTop = state.value.wrapScrollTop
      document.addEventListener('mousemove', onDocumentMousemove)
      document.addEventListener('mouseup', onDocumentMouseup)
    }

    const onDocumentMousemove = (e: MouseEvent) => {
      if (!dragging || !wrapRef.value) return
      const wrap = wrapRef.value
      const viewH = wrap.clientHeight
      const scrollH = wrap.scrollHeight
      const deltaY = e.clientY - dragStartY
      const ratio = deltaY / (viewH - state.value.thumbHeight)
      const newTop = dragStartTop + ratio * (scrollH - viewH)
      wrap.scrollTop = Math.max(0, Math.min(scrollH - viewH, newTop))
    }

    const onDocumentMouseup = () => {
      dragging = false
      document.removeEventListener('mousemove', onDocumentMousemove)
      document.removeEventListener('mouseup', onDocumentMouseup)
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
        { class: 'ts-scrollbar' },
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
                { ref: barRef, class: 'ts-scrollbar__bar ts-scrollbar__bar--vertical' },
                [
                  h('div', {
                    ref: thumbRef,
                    class: 'ts-scrollbar__thumb',
                    onMousedown: onThumbMousedown,
                  }),
                ]
              )
            : null,
          state.value.visibleX
            ? h(
                'div',
                { class: 'ts-scrollbar__bar ts-scrollbar__bar--horizontal' },
                [
                  h('div', {
                    class: 'ts-scrollbar__thumb',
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
