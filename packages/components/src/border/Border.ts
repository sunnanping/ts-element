import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, computed, h, inject } from 'vue'

export type BorderDirection =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'x'
  | 'y'
  | 'all'
  | 'top-bottom'
  | 'left-right'

export type BorderLineStyle = 'solid' | 'dashed' | 'dotted' | 'double'

export const borderProps = {
  /** 边框方向 */
  direction: {
    type: String as PropType<BorderDirection>,
    default: 'all',
  },
  /** 线条风格 */
  lineStyle: {
    type: String as PropType<BorderLineStyle>,
    default: 'solid',
  },
  /** 线条宽度 px */
  width: {
    type: Number,
    default: 1,
  },
  /** 线条颜色 */
  color: {
    type: String,
    default: '#e4e7ed',
  },
  /** 控制显隐（v-model:show） */
  show: {
    type: Boolean,
    default: true,
  },
}

export type BorderProps = ExtractPropTypes<typeof borderProps>

export const borderEmits = {
  'update:show': (value: boolean) => true,
}

export type BorderEmits = typeof borderEmits

/**
 * TSElement Border 组件
 * EP 2.11+ 设计 Token —— 纯样式组件
 */
export const Border = defineComponent({
  name: 'TsBorder',
  props: borderProps,
  emits: borderEmits,
  setup(props, { slots }) {
    const borderStyleObj = computed<CSSProperties>(() => {
      if (!props.show) return {}
      const borderCss = `${props.width}px ${props.lineStyle} ${props.color}`
      const result: CSSProperties = {}
      switch (props.direction) {
        case 'top':
          result.borderTop = borderCss
          break
        case 'bottom':
          result.borderBottom = borderCss
          break
        case 'left':
          result.borderLeft = borderCss
          break
        case 'right':
          result.borderRight = borderCss
          break
        case 'x':
          result.borderLeft = borderCss
          result.borderRight = borderCss
          break
        case 'y':
          result.borderTop = borderCss
          result.borderBottom = borderCss
          break
        case 'top-bottom':
          result.borderTop = borderCss
          result.borderBottom = borderCss
          break
        case 'left-right':
          result.borderLeft = borderCss
          result.borderRight = borderCss
          break
        case 'all':
        default:
          result.border = borderCss
          break
      }
      return result
    })

    const classes = computed(() => [
      'ts-border',
      `ts-border--${props.direction}`,
      `ts-border--${props.lineStyle}`,
      { 'ts-border--hidden': !props.show },
    ])

    return () =>
      h(
        'div',
        {
          class: classes.value,
          style: borderStyleObj.value,
        },
        slots.default?.()
      )
  },
})

export function installBorder(app: App) {
  app.component(Border.name!, Border)
}

export default Border
