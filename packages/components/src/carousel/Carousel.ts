import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import {
  defineComponent,
  computed,
  ref,
  h,
  onMounted,
  onBeforeUnmount,
  watch,
  provide,
  inject,
} from 'vue'

export type CarouselArrow = 'always' | 'hover' | 'never'
export type CarouselIndicatorPosition = 'none' | 'outside' | 'arrows'
export type CarouselDirection = 'horizontal' | 'vertical'

export const carouselProps = {
  /** 轮播方向 */
  direction: {
    type: String as PropType<CarouselDirection>,
    default: 'horizontal',
  },
  height: {
    type: String,
    default: '300px',
  },
  initialIndex: {
    type: Number,
    default: 0,
  },
  loop: {
    type: Boolean,
    default: true,
  },
  autoplay: {
    type: Boolean,
    default: true,
  },
  interval: {
    type: Number,
    default: 3000,
  },
  arrow: {
    type: String as PropType<CarouselArrow>,
    default: 'hover',
  },
  indicatorPosition: {
    type: String as PropType<CarouselIndicatorPosition>,
    default: 'arrows',
  },
}

export type CarouselProps = ExtractPropTypes<typeof carouselProps>

export const carouselEmits = {
  change: (current: number, prev: number) => true,
}

export type CarouselEmits = typeof carouselEmits

interface CarouselItemInfo {
  uid: number
  name?: string
}

interface CarouselContext {
  items: CarouselItemInfo[]
  addItem: (item: CarouselItemInfo) => void
  removeItem: (uid: number) => void
  activeIndex: number
}

const CarouselContextKey = Symbol('TsCarouselContext')

let itemUidCounter = 0

/**
 * TSElement CarouselItem 子组件
 */
export const CarouselItem = defineComponent({
  name: 'TsCarouselItem',
  props: {
    name: {
      type: String,
      default: '',
    },
  },
  setup(props, { slots }) {
    const uid = ++itemUidCounter
    const context = inject<CarouselContext>(CarouselContextKey)!

    onMounted(() => {
      context.addItem({ uid, name: props.name })
    })
    onBeforeUnmount(() => {
      context.removeItem(uid)
    })

    return () => {
      return h('div', { class: 'ts-carousel__item' }, slots.default ? slots.default() : [])
    }
  },
})

/**
 * TSElement Carousel 组件
 */
export const Carousel = defineComponent({
  name: 'TsCarousel',
  components: { CarouselItem },
  props: carouselProps,
  emits: carouselEmits,
  setup(props, { emit, slots }) {
    const items = ref<CarouselItemInfo[]>([])
    const activeIndex = ref(props.initialIndex)
    const hovered = ref(false)
    const rootRef = ref<HTMLElement | null>(null)
    const isDragging = ref(false)
    const dragOffset = ref(0)
    const dragStart = { x: 0, y: 0 }
    let timer: ReturnType<typeof setInterval> | null = null

    const addItem = (item: CarouselItemInfo) => {
      items.value.push(item)
    }
    const removeItem = (uid: number) => {
      const idx = items.value.findIndex((i) => i.uid === uid)
      if (idx > -1) items.value.splice(idx, 1)
    }

    provide<CarouselContext>(CarouselContextKey, {
      items: items.value,
      addItem,
      removeItem,
      activeIndex: activeIndex.value,
    })

    const prevActive = ref(props.initialIndex)

    const itemCount = computed(() => items.value.length)

    const trackStyle = computed<CSSProperties>(() => {
      const axis = props.direction === 'vertical' ? 'Y' : 'X'
      const percent = activeIndex.value * 100
      const offset = dragOffset.value
      const transform =
        offset === 0
          ? `translate${axis}(-${percent}%)`
          : `translate${axis}(calc(-${percent}% + ${offset}px))`
      return {
        transform,
        transition: isDragging.value ? 'none' : 'transform 0.4s ease-in-out',
      }
    })

    const handleChange = (idx: number) => {
      const count = itemCount.value
      if (count === 0) return
      prevActive.value = activeIndex.value
      if (props.loop) {
        activeIndex.value = (idx + count) % count
      } else {
        activeIndex.value = Math.max(0, Math.min(count - 1, idx))
      }
      if (prevActive.value !== activeIndex.value) {
        emit('change', activeIndex.value, prevActive.value)
      }
    }

    const next = () => handleChange(activeIndex.value + 1)
    const prev = () => handleChange(activeIndex.value - 1)

    const startAutoplay = () => {
      stopAutoplay()
      if (props.autoplay && props.interval > 0) {
        timer = setInterval(() => {
          if (!hovered.value) next()
        }, props.interval)
      }
    }
    const stopAutoplay = () => {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }

    const handleMouseEnter = () => {
      hovered.value = true
    }
    const handleMouseLeave = () => {
      hovered.value = false
    }

    const getAxisSize = (): number => {
      if (!rootRef.value) return 0
      const rect = rootRef.value.getBoundingClientRect()
      return props.direction === 'vertical' ? rect.height : rect.width
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (itemCount.value === 0) return
      if (e.button !== undefined && e.button !== 0) return
      isDragging.value = true
      dragOffset.value = 0
      dragStart.x = e.clientX
      dragStart.y = e.clientY
      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging.value) return
      dragOffset.value =
        props.direction === 'vertical' ? e.clientY - dragStart.y : e.clientX - dragStart.x
    }

    const handlePointerUp = () => {
      if (!isDragging.value) return
      const offset = dragOffset.value
      const size = getAxisSize()
      isDragging.value = false
      dragOffset.value = 0
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      // 位移超过容器尺寸 15% 才切换
      if (size > 0 && Math.abs(offset) > size * 0.15) {
        if (offset < 0) {
          next()
        } else {
          prev()
        }
      }
    }

    const cleanupPointer = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }

    watch(() => props.autoplay, (v) => (v ? startAutoplay() : stopAutoplay()))
    watch(() => props.interval, () => startAutoplay())

    onMounted(() => {
      startAutoplay()
    })
    onBeforeUnmount(() => {
      stopAutoplay()
      cleanupPointer()
    })

    // 根据 arrow 策略计算显示
    const showArrow = computed(() => {
      if (props.arrow === 'never') return false
      if (props.arrow === 'always') return true
      // hover
      return hovered.value
    })

    // 将子组件 slot 转为 item 列表 + 统一 track
    // 因为 CarouselItem 自己注册了 items，这里渲染时遍历 items 但复用 slots.default
    // 简化实现：直接渲染 slot 子元素并通过 CSS 绝对定位 + translateX 控制
    return () => {
      const children = slots.default ? slots.default() : []
      const isVertical = props.direction === 'vertical'
      // 用 fragments 包裹 item，设置宽度 100% 形成横向 track
      const trackChildren = children.map((vnode) =>
        h(
          'div',
          {
            class: 'ts-carousel__item-wrapper',
            style: { flex: '0 0 100%', width: '100%', height: '100%' },
          },
          [vnode]
        )
      )

      const arrowLeft = h(
        'button',
        {
          class: 'ts-carousel__arrow ts-carousel__arrow--left',
          style: { display: showArrow.value ? '' : 'none' },
          onClick: (e: MouseEvent) => {
            e.stopPropagation()
            prev()
          },
        },
        ['‹']
      )
      const arrowRight = h(
        'button',
        {
          class: 'ts-carousel__arrow ts-carousel__arrow--right',
          style: { display: showArrow.value ? '' : 'none' },
          onClick: (e: MouseEvent) => {
            e.stopPropagation()
            next()
          },
        },
        ['›']
      )

      const indicators =
        props.indicatorPosition !== 'none'
          ? h(
              'ul',
              {
                class: [
                  'ts-carousel__indicators',
                  `ts-carousel__indicators--${props.indicatorPosition}`,
                ],
              },
              items.value.map((_, idx) =>
                h('li', {
                  class: ['ts-carousel__indicator', { 'is-active': idx === activeIndex.value }],
                  onClick: () => handleChange(idx),
                })
              )
            )
          : null

      return h(
        'div',
        {
          ref: rootRef,
          class: [
            'ts-carousel',
            `ts-carousel--${props.direction}`,
            { 'is-vertical': isVertical },
          ],
          style: { height: props.height },
          onMouseenter: handleMouseEnter,
          onMouseleave: handleMouseLeave,
        },
        [
          h(
            'div',
            {
              class: 'ts-carousel__viewport',
              onPointerdown: handlePointerDown,
            },
            [
              h(
                'div',
                {
                  class: 'ts-carousel__track',
                  style: {
                    ...trackStyle.value,
                    display: 'flex',
                    flexDirection: isVertical ? 'column' : 'row',
                    width: isVertical ? '100%' : `${items.value.length * 100}%`,
                    height: isVertical ? `${items.value.length * 100}%` : '100%',
                  },
                },
                trackChildren
              ),
            ]
          ),
          arrowLeft,
          arrowRight,
          indicators,
        ]
      )
    }
  },
})

export function installCarousel(app: App) {
  app.component(Carousel.name!, Carousel)
  app.component(CarouselItem.name!, CarouselItem)
}

export default Carousel
