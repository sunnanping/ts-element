import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, computed, h } from 'vue'
import { Color as ColorUtil } from '@ts-element-ui/utils'

export type ColorFormat = 'hex' | 'rgb' | 'hsl'

export const colorProps = {
  /** HEX 颜色值 */
  color: {
    type: String,
    default: '#ffffff',
  },
  /** 色块尺寸 px */
  size: {
    type: Number,
    default: 48,
  },
  /** 是否展示边框 */
  showBorder: {
    type: Boolean,
    default: true,
  },
  /** 是否圆角 */
  rounded: {
    type: Boolean,
    default: false,
  },
  /** 颜色展示格式 */
  colorFormat: {
    type: String as PropType<ColorFormat>,
    default: 'hex',
  },
  /** 是否展示颜色文案 */
  showLabel: {
    type: Boolean,
    default: false,
  },
}

export type ColorProps = ExtractPropTypes<typeof colorProps>

export const colorEmits = {
  click: (event: MouseEvent) => true,
}

export type ColorEmits = typeof colorEmits

function formatColorValue(hex: string, fmt: ColorFormat): string {
  try {
    const c = new ColorUtil(hex)
    switch (fmt) {
      case 'rgb':
        return c.toRgb()
      case 'hsl':
        return c.toHsl()
      case 'hex':
      default:
        return c.toHex(false)
    }
  } catch {
    return hex
  }
}

/**
 * TSElement Color 组件
 * EP 2.11+ 设计 Token —— 主题色板色块
 */
export const Color = defineComponent({
  name: 'TsColor',
  props: colorProps,
  emits: colorEmits,
  setup(props, { emit }) {
    const blockStyle = computed(() => ({
      background: props.color,
      width: `${props.size}px`,
      height: `${props.size}px`,
      borderRadius: props.rounded ? '50%' : '4px',
      border: props.showBorder ? '1px solid #e4e7ed' : 'none',
      cursor: 'pointer',
      display: 'inline-block',
      verticalAlign: 'middle',
      boxSizing: 'border-box' as const,
    }))

    const handleClick = (e: MouseEvent) => emit('click', e)

    return () => {
      const children: any[] = []
      children.push(h('div', { style: blockStyle.value, onClick: handleClick }))
      if (props.showLabel) {
        children.push(
          h(
            'span',
            {
              class: 'ts-color__label',
              style: { marginLeft: '8px', fontSize: '12px', color: '#606266' },
            },
            formatColorValue(props.color, props.colorFormat)
          )
        )
      }
      return h(
        'div',
        { class: ['ts-color', { 'ts-color--rounded': props.rounded }] },
        children
      )
    }
  },
})

export function installColor(app: App) {
  app.component(Color.name!, Color)
}

export default Color
