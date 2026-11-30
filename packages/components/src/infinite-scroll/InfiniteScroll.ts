import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, onMounted, onBeforeUnmount, watch } from 'vue'

export const infiniteScrollProps = {
  /** 加载更多函数 */
  loadMore: {
    type: Function as PropType<() => void>,
    required: true,
  },
  /** 触发距离 px */
  distance: {
    type: Number,
    default: 50,
  },
  /** 是否使用 capture */
  useCapture: {
    type: Boolean,
    default: false,
  },
  /** 是否启用 */
  enabled: {
    type: Boolean,
    default: true,
  },
  /** 是否已全部加载完 */
  complete: {
    type: Boolean,
    default: false,
  },
}

export type InfiniteScrollProps = ExtractPropTypes<typeof infiniteScrollProps>

/**
 * TSElement InfiniteScroll 组件
 * v-infinite-scroll 指令对应的组件化版本
 */
export const InfiniteScroll = defineComponent({
  name: 'TsInfiniteScroll',
  props: infiniteScrollProps,
  setup(props, { slots }) {
    const wrapperRef = ref<HTMLDivElement | null>(null)
    const sentinelRef = ref<HTMLDivElement | null>(null)
    const observer = ref<IntersectionObserver | null>(null)

    const setupObserver = () => {
      if (!wrapperRef.value || !sentinelRef.value) return
      if (!('IntersectionObserver' in window)) return

      observer.value?.disconnect()
      observer.value = new IntersectionObserver(
        (entries) => {
          if (!props.enabled || props.complete) return
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              props.loadMore!()
            }
          })
        },
        {
          root: wrapperRef.value,
          rootMargin: `${props.distance}px 0px`,
          threshold: 0,
        }
      )
      observer.value.observe(sentinelRef.value)
    }

    const teardownObserver = () => {
      observer.value?.disconnect()
      observer.value = null
    }

    onMounted(() => {
      if (props.enabled) setupObserver()
    })

    onBeforeUnmount(teardownObserver)

    watch(
      () => [props.enabled, props.distance, props.complete] as const,
      ([enabled]) => {
        if (enabled) setupObserver()
        else teardownObserver()
      }
    )

    return () => {
      const content = h(
        'div',
        {
          ref: wrapperRef,
          class: 'ts-infinite-scroll',
          style: { overflowY: 'auto' },
        },
        [
          slots.default?.(),
          h('div', {
            ref: sentinelRef,
            class: 'ts-infinite-scroll__sentinel',
            style: { height: '1px', width: '100%' },
          }),
          props.complete
            ? h(
                'div',
                {
                  class: 'ts-infinite-scroll__complete',
                  style: {
                    textAlign: 'center',
                    padding: '8px',
                    color: '#909399',
                    fontSize: '12px',
                  },
                },
                slots.complete?.() ?? '没有更多了'
              )
            : h(
                'div',
                {
                  class: 'ts-infinite-scroll__loading',
                  style: {
                    textAlign: 'center',
                    padding: '8px',
                    color: '#909399',
                    fontSize: '12px',
                  },
                },
                slots.loading?.() ?? '加载中...'
              ),
        ]
      )
      return content
    }
  },
})

export function installInfiniteScroll(app: App) {
  app.component(InfiniteScroll.name!, InfiniteScroll)
}

export default InfiniteScroll
