import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed } from 'vue'

export type CardShadow = 'always' | 'hover' | 'never'

export const cardProps = {
  /** 卡片标题 */
  header: {
    type: String,
    default: '',
  },
  /** 页脚内容 */
  footer: {
    type: String,
    default: '',
  },
  /** body 区域自定义样式 */
  bodyStyle: {
    type: [String, Object] as PropType<string | CSSProperties>,
    default: '',
  },
  /** 阴影显示时机 */
  shadow: {
    type: String as PropType<CardShadow>,
    default: 'never',
  },
  /** 是否显示边框 */
  border: {
    type: Boolean,
    default: true,
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
}

export type CardProps = ExtractPropTypes<typeof cardProps>

/**
 * TSElement Card 卡片组件
 */
export const Card = defineComponent({
  name: 'TsCard',
  props: cardProps,
  setup(props, { slots }) {
    const isHover = ref(false)

    const classes = computed(() => [
      'ts-card',
      {
        'ts-card--bordered': props.border,
        'ts-card--shadow-always': props.shadow === 'always',
        'ts-card--shadow-hover': props.shadow === 'hover' && isHover.value,
        'ts-card--shadow-never': props.shadow === 'never',
      },
      props.class,
    ])

    const handleMouseenter = () => {
      isHover.value = true
    }
    const handleMouseleave = () => {
      isHover.value = false
    }

    return () => {
      const children: any[] = []

      // Header 区域
      const headerSlot = slots.header?.()
      const headerContent = headerSlot ?? (props.header ? props.header : null)
      if (headerContent !== null) {
        children.push(h('div', { class: 'ts-card__header' }, headerContent))
      }

      // Body 区域
      const bodyChildren: any[] = []
      if (slots.default) {
        bodyChildren.push(h('div', { class: 'ts-card__body-content' }, slots.default()))
      }
      const bodyWrapper = h(
        'div',
        {
          class: 'ts-card__body',
          style: props.bodyStyle,
        },
        bodyChildren.length > 0 ? bodyChildren : undefined
      )
      children.push(bodyWrapper)

      // Footer 区域
      const footerSlot = slots.footer?.()
      const footerContent = footerSlot ?? (props.footer ? props.footer : null)
      if (footerContent !== null) {
        children.push(h('div', { class: 'ts-card__footer' }, footerContent))
      }

      return h(
        'div',
        {
          class: classes.value,
          onMouseenter: handleMouseenter,
          onMouseleave: handleMouseleave,
        },
        children
      )
    }
  },
})

export function installCard(app: App) {
  app.component(Card.name!, Card)
}

export default Card
