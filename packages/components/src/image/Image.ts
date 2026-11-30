import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted } from 'vue'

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

    const reset = () => {
      isLoading.value = true
      hasError.value = false
    }

    watch(() => props.src, () => {
      reset()
    })

    onMounted(() => {
      if (!props.src) {
        isLoading.value = false
        hasError.value = true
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

    const handleClick = () => {
      const list = props.previewSrcList.length > 0 ? props.previewSrcList : (props.src ? [props.src] : [])
      if (list.length > 0 && !hasError.value) {
        previewIndex.value = props.initialIndex < list.length ? props.initialIndex : 0
        showPreview.value = true
        emit('show')
      }
    }

    const closePreview = () => {
      showPreview.value = false
      emit('close')
    }

    const prevPreview = () => {
      const list = props.previewSrcList.length > 0 ? props.previewSrcList : (props.src ? [props.src] : [])
      if (list.length === 0) return
      previewIndex.value = previewIndex.value <= 0 ? list.length - 1 : previewIndex.value - 1
    }

    const nextPreview = () => {
      const list = props.previewSrcList.length > 0 ? props.previewSrcList : (props.src ? [props.src] : [])
      if (list.length === 0) return
      previewIndex.value = previewIndex.value >= list.length - 1 ? 0 : previewIndex.value + 1
    }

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
      if (props.src && !hasError.value) {
        children.push(
          h('img', {
            ref: imgRef,
            src: props.src,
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
      const list = props.previewSrcList.length > 0 ? props.previewSrcList : (props.src ? [props.src] : [])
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

        // 当前图片
        previewChildren.push(
          h('img', {
            class: 'ts-image-preview__img',
            src: currentSrc,
            alt: props.alt,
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
          { class: 'ts-image-preview' },
          previewChildren
        )

        return h('div', null, [wrapper, previewLayer])
      }

      return wrapper
    }
  },
})

export function installImage(app: App) {
  app.component(Image.name!, Image)
}

export default Image
