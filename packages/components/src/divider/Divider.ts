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
      return h(
        'div',
        {
          class: [
            'ts-divider',
            `ts-divider--${props.direction}`,
            props.dashed ? 'ts-divider--dashed' : '',
            hasContent ? `ts-divider--with-text ts-divider--${props.contentPosition}` : '',
          ],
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
