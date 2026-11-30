import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed } from 'vue'

export type SpaceDirection = 'horizontal' | 'vertical'
export type SpaceSize = number | 'small' | 'default' | 'large'
export type SpaceAlignment = 'start' | 'end' | 'center' | 'baseline'

export const spaceProps = {
  direction: {
    type: String as PropType<SpaceDirection>,
    default: 'horizontal',
  },
  size: {
    type: [String, Number] as PropType<SpaceSize>,
    default: 'default',
  },
  wrap: {
    type: Boolean,
    default: false,
  },
  alignment: {
    type: String as PropType<SpaceAlignment>,
    default: 'center',
  },
}

export type SpaceProps = ExtractPropTypes<typeof spaceProps>

/**
 * TSElement Space 组件
 */
export const Space = defineComponent({
  name: 'TsSpace',
  props: spaceProps,
  setup(props, { slots }) {
    const gapPx = computed(() => {
      const map: Record<string, number> = { small: 8, default: 12, large: 16 }
      if (typeof props.size === 'number') return props.size
      return map[props.size] ?? 12
    })

    return () => {
      const children = slots.default?.() ?? []

      // 过滤注释/空 vnode
      const valid = children.filter(
        (v) => v && (v as any).type && typeof (v as any).type !== 'symbol'
      )

      const gapStyle: CSSProperties =
        props.direction === 'horizontal'
          ? { marginRight: `${gapPx.value}px` }
          : { marginBottom: `${gapPx.value}px` }

      const rendered = valid.map((vnode, idx) => {
        // 最后一个不加 margin
        if (idx === valid.length - 1) return vnode
        return h(
          'div',
          {
            class: 'ts-space__item',
            style: gapStyle,
          },
          [vnode]
        )
      })

      return h(
        'div',
        {
          class: [
            'ts-space',
            `ts-space--${props.direction}`,
            { 'ts-space--wrap': props.wrap },
          ],
          style: { alignItems: props.alignment } as CSSProperties,
        },
        rendered
      )
    }
  },
})

export function installSpace(app: App) {
  app.component(Space.name!, Space)
}

export default Space
