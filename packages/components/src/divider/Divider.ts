import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h } from 'vue'

export type DividerDirection = 'horizontal' | 'vertical'
export type DividerContentPosition = 'left' | 'center' | 'right'

export const dividerProps = {
  direction: {
    type: String as PropType<DividerDirection>,
    default: 'horizontal',
  },
  contentPosition: {
    type: String as PropType<DividerContentPosition>,
    default: 'center',
  },
  dashed: {
    type: Boolean,
    default: false,
  },
  borderStyle: {
    type: String,
    default: 'solid',
  },
}

export type DividerProps = ExtractPropTypes<typeof dividerProps>

/**
 * TSElement Divider 组件
 */
export const Divider = defineComponent({
  name: 'TsDivider',
  props: dividerProps,
  setup(props, { slots }) {
    return () => {
      const hasContent = !!slots.default
      // borderStyle 通过内联边框样式应用到横 / 纵两个方向
      const style: Record<string, string> = {}
      if (props.borderStyle && props.borderStyle !== 'solid') {
        if (props.direction === 'horizontal') {
          style.borderTopStyle = props.borderStyle
          style.borderTopWidth = '1px'
          style.borderTopColor = 'var(--ts-border-color-lighter)'
          style.backgroundColor = 'transparent'
        } else {
          style.borderLeftStyle = props.borderStyle
          style.borderLeftWidth = '1px'
          style.borderLeftColor = 'var(--ts-border-color-lighter)'
          style.backgroundColor = 'transparent'
        }
      }
      return h(
        'div',
        {
          class: [
            'ts-divider',
            `ts-divider--${props.direction}`,
            props.dashed ? 'ts-divider--dashed' : '',
            hasContent ? `ts-divider--with-text ts-divider--${props.contentPosition}` : '',
          ],
          style: Object.keys(style).length > 0 ? style : undefined,
          role: 'separator',
          'aria-orientation': props.direction,
        },
        hasContent
          ? [h('span', { class: 'ts-divider__inner-text' }, slots.default?.())]
          : undefined
      )
    }
  },
})

export function installDivider(app: App) {
  app.component(Divider.name!, Divider)
}

export default Divider
