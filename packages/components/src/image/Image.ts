import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, Teleport, ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

export type ImageFit = 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'

export const imageProps = {
  /** 图片地址 */
  src: {
    type: String,
    default: '',
  },
  /** 图片适应方式 */
  fit: {
    type: String as PropType<ImageFit>,
    default: 'cover',
  },
  /** 原生 alt 属性 */
  alt: {
    type: String,
    default: '',
  },
  /** 图片宽度 */
  width: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  /** 图片高度 */
  height: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  /** 是否开启懒加载（进入视口后再加载） */
  lazy: {
    type: Boolean,
    default: false,
  },
  /** 是否可预览 */
  previewSrcList: {
    type: Array as PropType<string[]>,
    default: () => [],
  },
  /** 初始预览索引 */
  initialIndex: {
    type: Number,
    default: 0,
  },
  /** 点击遮罩层是否可关闭 */
  hideOnClickModal: {
    type: Boolean,
    default: true,
  },
  /** 是否将预览层插入 body */
  teleported: {
    type: Boolean,
    default: true,
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
  /** 自定义样式 */
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
}

export type ImageProps = ExtractPropTypes<typeof imageProps>

export const imageEmits = {
  load: (e: Event) => true,
  error: (e: Event) => true,
  close: () => true,
  show: () => true,
}

export type ImageEmits = typeof imageEmits

/**
 * TSElement Image 图片组件
 * 简化版：基础图片 + error + placeholder + 预览
 */
export const Image = defineComponent({
  name: 'TsImage',
  props: imageProps,
  emits: imageEmits,
  setup(props, { emit, slots }) {
    const isLoading = ref(true)
    const hasError = ref(false)
    const showPreview = ref(false)
    const previewIndex = ref(props.initialIndex)
    const imgRef = ref<HTMLImageElement | null>(null)
    const containerRef = ref<HTMLElement | null>(null)

    // 预览缩放/旋转
    const previewScale = ref(1)
    const previewRotate = ref(0)
    const MIN_SCALE = 0.25
    const MAX_SCALE = 3
    const ZOOM_STEP = 0.25

    // 懒加载：SSR / 无 IntersectionObserver 环境直接加载
    const canObserve = typeof window !== 'undefined' && typeof IntersectionObserver !== 'undefined'
    const enteredViewport = ref(false)
    const actualSrc = ref(props.lazy && canObserve && props.src ? '' : props.src)
    let observer: IntersectionObserver | null = null

    const containerStyle = computed(() => {
      const s: Record<string, string> = {}
      if (props.width !== '') {
        s.width = typeof props.width === 'number' ? `${props.width}px` : props.width
      }
      if (props.height !== '') {
        s.height = typeof props.height === 'number' ? `${props.height}px` : props.height
      }
      return s
    })

    const previewList = computed(() =>
      props.previewSrcList.length > 0 ? props.previewSrcList : (props.src ? [props.src] : [])
    )

    const reset = () => {
      isLoading.value = true
      hasError.value = false
    }

    const observeContainer = () => {
      if (!containerRef.value || observer) return
      observer = new IntersectionObserver((entries) => {
        if (entries.some(entry => entry.isIntersecting)) {
          enteredViewport.value = true
          actualSrc.value = props.src
          observer?.disconnect()
          observer = null
        }
      })
      observer.observe(containerRef.value)
    }

    watch(() => props.src, (val) => {
      reset()
      if (!props.lazy || !canObserve || enteredViewport.value) {
        actualSrc.value = val
      } else {
        actualSrc.value = ''
        if (val) observeContainer()
      }
    })

    onMounted(() => {
      if (!props.src) {
        isLoading.value = false
        hasError.value = true
        return
      }
      if (props.lazy && canObserve && containerRef.value) {
        observeContainer()
      } else if (props.lazy && canObserve) {
        // 兜底：未能拿到容器引用时直接加载
        actualSrc.value = props.src
      }
    })

    onBeforeUnmount(() => {
      observer?.disconnect()
      observer = null
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', onPreviewKeydown)
      }
    })

    const handleLoad = (e: Event) => {
      isLoading.value = false
      hasError.value = false
      emit('load', e)
    }

    const handleError = (e: Event) => {
      isLoading.value = false
      hasError.value = true
      emit('error', e)
    }

    const resetPreviewTransform = () => {
      previewScale.value = 1
      previewRotate.value = 0
    }

    const handleClick = () => {
      const list = previewList.value
      if (list.length > 0 && !hasError.value) {
        previewIndex.value = props.initialIndex < list.length ? props.initialIndex : 0
        resetPreviewTransform()
        showPreview.value = true
        emit('show')
      }
    }

    const closePreview = () => {
      showPreview.value = false
      resetPreviewTransform()
      emit('close')
    }

    const prevPreview = () => {
      const list = previewList.value
      previewIndex.value = previewIndex.value <= 0 ? list.length - 1 : previewIndex.value - 1
      resetPreviewTransform()
    }

    const nextPreview = () => {
      const list = previewList.value
      previewIndex.value = previewIndex.value >= list.length - 1 ? 0 : previewIndex.value + 1
      resetPreviewTransform()
    }

    const clampScale = (value: number) =>
      Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value * 100) / 100))

    const zoomIn = () => {
      previewScale.value = clampScale(previewScale.value + ZOOM_STEP)
    }

    const zoomOut = () => {
      previewScale.value = clampScale(previewScale.value - ZOOM_STEP)
    }

    const rotateLeft = () => {
      previewRotate.value -= 90
    }

    const rotateRight = () => {
      previewRotate.value += 90
    }

    const onPreviewWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (e.deltaY < 0) zoomIn()
      else if (e.deltaY > 0) zoomOut()
    }

    const onPreviewKeydown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          closePreview()
          break
        case 'ArrowLeft':
          prevPreview()
          break
        case 'ArrowRight':
          nextPreview()
          break
        case '+':
        case '=':
          zoomIn()
          break
        case '-':
        case '_':
          zoomOut()
          break
      }
    }

    watch(showPreview, (val) => {
      if (typeof document === 'undefined') return
      if (val) document.addEventListener('keydown', onPreviewKeydown)
      else document.removeEventListener('keydown', onPreviewKeydown)
    })

    return () => {
      const children: any[] = []

      // 加载中状态
      if (isLoading.value) {
        const placeholderSlot = slots.placeholder?.()
        children.push(
          h('div', { class: 'ts-image__placeholder' },
            placeholderSlot ?? [
              h('div', { class: 'ts-image__placeholder-icon' }, '加载中'),
            ]
          )
        )
      }

      // 错误状态
      if (hasError.value) {
        const errorSlot = slots.error?.()
        children.push(
          h('div', { class: 'ts-image__error' },
            errorSlot ?? [
              h('div', { class: 'ts-image__error-icon' }, '加载失败'),
            ]
          )
        )
      }

      // 真实 img 元素（渲染但不可见，通过事件控制状态）
      if (actualSrc.value && !hasError.value) {
        children.push(
          h('img', {
            ref: imgRef,
            src: actualSrc.value,
            alt: props.alt,
            class: 'ts-image__inner',
            style: { objectFit: props.fit },
            onLoad: handleLoad,
            onError: handleError,
            onClick: handleClick,
          })
        )
      }

      const wrapper = h(
        'div',
        {
          ref: containerRef,
          class: [
            'ts-image',
            {
              'ts-image--error': hasError.value,
              'ts-image--loading': isLoading.value,
              'ts-image--previewable': (props.previewSrcList.length > 0 || props.src) && !hasError.value,
            },
            props.class,
          ],
          style: [containerStyle.value, props.style],
        },
        children
      )

      // 预览层
      const list = previewList.value
      if (showPreview.value && list.length > 0) {
        const currentSrc = list[previewIndex.value]
        const previewChildren: any[] = []

        // 遮罩
        previewChildren.push(
          h('div', {
            class: 'ts-image-preview__mask',
            onClick: () => {
              if (props.hideOnClickModal) closePreview()
            },
          })
        )

        // 关闭按钮
        previewChildren.push(
          h('button', {
            class: 'ts-image-preview__close',
            onClick: closePreview,
            'aria-label': '关闭',
          }, '×')
        )

        // 上一张
        if (list.length > 1) {
          previewChildren.push(
            h('button', {
              class: 'ts-image-preview__arrow ts-image-preview__arrow--prev',
              onClick: prevPreview,
              'aria-label': '上一张',
            }, '<')
          )
        }

        // 下一张
        if (list.length > 1) {
          previewChildren.push(
            h('button', {
              class: 'ts-image-preview__arrow ts-image-preview__arrow--next',
              onClick: nextPreview,
              'aria-label': '下一张',
            }, '>')
          )
        }

        // 缩放 / 旋转工具栏
        previewChildren.push(
          h('div', { class: 'ts-image-preview__actions' }, [
            h('button', {
              class: 'ts-image-preview__zoom-out',
              onClick: zoomOut,
              'aria-label': '缩小',
            }, '−'),
            h('span', { class: 'ts-image-preview__scale' },
              `${Math.round(previewScale.value * 100)}%`
            ),
            h('button', {
              class: 'ts-image-preview__zoom-in',
              onClick: zoomIn,
              'aria-label': '放大',
            }, '+'),
            h('button', {
              class: 'ts-image-preview__rotate-left',
              onClick: rotateLeft,
              'aria-label': '向左旋转',
            }, '⟲'),
            h('button', {
              class: 'ts-image-preview__rotate-right',
              onClick: rotateRight,
              'aria-label': '向右旋转',
            }, '⟳'),
          ])
        )

        // 当前图片
        previewChildren.push(
          h('img', {
            class: 'ts-image-preview__img',
            src: currentSrc,
            alt: props.alt,
            style: {
              transform: `scale(${previewScale.value}) rotate(${previewRotate.value}deg)`,
            },
          })
        )

        // 计数器
        if (list.length > 1) {
          previewChildren.push(
            h('div', { class: 'ts-image-preview__indicator' },
              `${previewIndex.value + 1} / ${list.length}`
            )
          )
        }

        const previewLayer = h(
          'div',
          { class: 'ts-image-preview', onWheel: onPreviewWheel },
          previewChildren
        )

        // teleported 为 true 时挂载到 body，否则原地渲染
        const layer = props.teleported
          ? h(Teleport, { to: 'body' }, [previewLayer])
          : previewLayer

        return h('div', null, [wrapper, layer])
      }

      return wrapper
    }
  },
})

export function installImage(app: App) {
  app.component(Image.name!, Image)
}

export default Image
