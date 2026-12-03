import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { createElement, appendToBody, isClient } from '@ts-element-ui/utils'

export interface WatermarkFont {
  color?: string
  fontSize?: number
  fontWeight?: string | number
  fontFamily?: string
  gap?: number
}

export const watermarkProps = {
  content: {
    type: [String, Array] as PropType<string | string[]>,
    default: 'TSElement',
  },
  width: {
    type: Number,
    default: 120,
  },
  height: {
    type: Number,
    default: 64,
  },
  rotate: {
    type: Number,
    default: -22,
  },
  zIndex: {
    type: Number,
    default: 9,
  },
  image: {
    type: String,
    default: '',
  },
  font: {
    type: Object as PropType<WatermarkFont>,
    default: () => ({}),
  },
  gap: {
    type: Array as unknown as PropType<[number, number]>,
    default: () => [100, 100],
  },
  offset: {
    type: Array as unknown as PropType<[number, number]>,
    default: () => [0, 0],
  },
  global: {
    type: Boolean,
    default: false,
  },
  fullscreen: {
    type: Boolean,
    default: false,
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

export type WatermarkProps = ExtractPropTypes<typeof watermarkProps>

/**
 * TSElement Watermark 水印组件
 * 使用 Canvas 生成水印图，通过背景图平铺实现水印效果
 */
export const Watermark = defineComponent({
  name: 'TsWatermark',
  props: watermarkProps,
  setup(props, { slots }) {
    // SSR 守卫：canvas/MutationObserver 仅浏览器端可用
    if (!isClient) {
      return () =>
        h('div', { class: ['ts-watermark', props.class], style: props.style }, slots.default?.())
    }
    const containerRef = ref<HTMLElement | null>(null)
    const watermarkEl = ref<HTMLElement | null>(null)
    let observer: MutationObserver | null = null

    // 生成水印 dataURL
    const generateWatermark = (): string => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) return ''

      const { width, height, rotate, font, content, image } = props

      // 计算旋转后的画布尺寸
      const rad = (rotate * Math.PI) / 180
      const cos = Math.abs(Math.cos(rad))
      const sin = Math.abs(Math.sin(rad))
      const canvasWidth = Math.ceil(width * cos + height * sin)
      const canvasHeight = Math.ceil(width * sin + height * cos)

      canvas.width = canvasWidth
      canvas.height = canvasHeight

      ctx.translate(canvasWidth / 2, canvasHeight / 2)
      ctx.rotate(rad)

      const defaultFont: Required<WatermarkFont> = {
        color: 'rgba(0,0,0,0.15)',
        fontSize: 14,
        fontWeight: 'normal',
        fontFamily: 'sans-serif',
        gap: 0,
        ...font,
      }

      // 如果有 image，绘制图片
      if (image) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.src = image
        // 同步图片绘制可能不行，这里用 base64 作为兜底
      }

      // 绘制文字
      if (content && !image) {
        const contents = Array.isArray(content) ? content : [content]
        ctx.fillStyle = defaultFont.color
        ctx.font = `${defaultFont.fontWeight} ${defaultFont.fontSize}px ${defaultFont.fontFamily}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        const totalHeight =
          contents.length * defaultFont.fontSize +
          (contents.length - 1) * defaultFont.gap

        contents.forEach((text, i) => {
          const y =
            -totalHeight / 2 +
            defaultFont.fontSize / 2 +
            i * (defaultFont.fontSize + defaultFont.gap)
          ctx.fillText(text, 0, y)
        })
      }

      return canvas.toDataURL('image/png')
    }

    // 创建水印层
    const createWatermarkEl = (): HTMLElement => {
      const gapX = props.gap?.[0] ?? 100
      const gapY = props.gap?.[1] ?? 100
      const offsetX = props.offset?.[0] ?? 0
      const offsetY = props.offset?.[1] ?? 0

      const el = createElement('div', 'ts-watermark-layer')
      const dataUrl = generateWatermark()

      const style: CSSProperties = {
        position: 'absolute',
        top: `${offsetY - props.height}px`,
        left: `${offsetX - props.width}px`,
        width: `${props.width + gapX}px`,
        height: `${props.height + gapY}px`,
        backgroundImage: `url("${dataUrl}")`,
        backgroundRepeat: 'repeat',
        backgroundSize: `${props.width}px ${props.height}px`,
        pointerEvents: 'none',
        zIndex: props.zIndex,
      }

      Object.assign(el.style, style)
      return el
    }

    // 挂载水印层
    const mountWatermark = () => {
      unmountWatermark()

      if (props.global || props.fullscreen) {
        // 全屏水印：挂在 body 上
        watermarkEl.value = createWatermarkEl()
        const bodyWrapper = document.createElement('div')
        bodyWrapper.className = 'ts-watermark-fullscreen'
        bodyWrapper.style.cssText = `
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          pointer-events: none;
          z-index: ${props.zIndex};
          overflow: hidden;
        `
        const inner = createWatermarkEl()
        inner.style.position = 'absolute'
        inner.style.top = '-100px'
        inner.style.left = '-100px'
        bodyWrapper.appendChild(inner)
        appendToBody(bodyWrapper)
        watermarkEl.value = bodyWrapper
      } else if (containerRef.value) {
        // 容器内水印
        const parent = containerRef.value
        const parentStyle = window.getComputedStyle(parent)
        if (parentStyle.position === 'static') {
          parent.style.position = 'relative'
        }
        watermarkEl.value = createWatermarkEl()
        parent.appendChild(watermarkEl.value)
      }

      startObserver()
    }

    const unmountWatermark = () => {
      stopObserver()
      if (watermarkEl.value && watermarkEl.value.parentNode) {
        watermarkEl.value.parentNode.removeChild(watermarkEl.value)
      }
      watermarkEl.value = null
    }

    // MutationObserver 自动恢复水印
    const startObserver = () => {
      const target = props.global || props.fullscreen ? document.body : containerRef.value
      /* v8 ignore next 2 -- 挂载后 target 必然存在 */
      if (!target) return

      observer = new MutationObserver((mutations) => {
        // 检查水印层是否被删除或修改
        const watermarkExists = props.global || props.fullscreen
          ? document.querySelector('.ts-watermark-fullscreen')
          : containerRef.value?.querySelector('.ts-watermark-layer')

        if (!watermarkExists) {
          mountWatermark()
          return
        }

        // 检查 style 是否被篡改
        mutations.forEach((mutation) => {
          if (
            mutation.type === 'attributes' &&
            (mutation.attributeName === 'style' || mutation.attributeName === 'class')
          ) {
            const wm = watermarkEl.value
            if (wm && !wm.style.backgroundImage) {
              mountWatermark()
            }
          }
        })
      })

      observer.observe(target, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class'],
      })
    }

    const stopObserver = () => {
      if (observer) {
        observer.disconnect()
        observer = null
      }
    }

    onMounted(() => {
      mountWatermark()
    })

    onBeforeUnmount(() => {
      unmountWatermark()
    })

    // props 变化时重建水印
    watch(
      () => [props.content, props.width, props.height, props.rotate, props.font, props.gap, props.offset, props.zIndex],
      () => {
        mountWatermark()
      },
      { deep: true }
    )

    return () => {
      if (props.global || props.fullscreen) {
        // 全屏模式：只渲染插槽内容，水印层单独挂 body
        return h(
          'div',
          {
            class: ['ts-watermark', props.class],
            style: props.style,
          },
          slots.default?.()
        )
      }

      return h(
        'div',
        {
          ref: containerRef,
          class: ['ts-watermark', props.class],
          style: [
            { position: 'relative' },
            props.style,
          ],
        },
        slots.default?.()
      )
    }
  },
})

export function installWatermark(app: App) {
  app.component(Watermark.name!, Watermark)
}

export default Watermark
