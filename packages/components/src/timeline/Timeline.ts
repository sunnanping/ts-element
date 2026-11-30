import type { App, PropType, ExtractPropTypes, InjectionKey } from 'vue'
import { defineComponent, h, computed, inject, provide } from 'vue'

export type TimelineDirection = 'vertical' | 'horizontal'
export type TimelineMode = 'left' | 'alternate' | 'right'
export type TimelineItemType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

export interface TimelineContext {
  direction: TimelineDirection
  reverse: boolean
  mode: TimelineMode
}

export const timelineContextKey: InjectionKey<TimelineContext> = Symbol('timeline')

export const timelineProps = {
  direction: {
    type: String as PropType<TimelineDirection>,
    default: 'vertical',
  },
  reverse: {
    type: Boolean,
    default: false,
  },
  mode: {
    type: String as PropType<TimelineMode>,
    default: 'left',
  },
}

export type TimelineProps = ExtractPropTypes<typeof timelineProps>

export const Timeline = defineComponent({
  name: 'TsTimeline',
  props: timelineProps,
  setup(props, { slots }) {
    provide(timelineContextKey, {
      direction: props.direction,
      reverse: props.reverse,
      mode: props.mode,
    })

    return () => {
      const children = props.reverse
        ? [...(slots.default?.() ?? [])].reverse()
        : slots.default?.() ?? []

      return h(
        'div',
        {
          class: [
            'ts-timeline',
            `ts-timeline--${props.direction}`,
            `ts-timeline--${props.mode}`,
          ],
        },
        children
      )
    }
  },
})

export const timelineItemProps = {
  timestamp: {
    type: String,
    default: '',
  },
  type: {
    type: String as PropType<TimelineItemType>,
    default: 'primary',
  },
  color: {
    type: String,
    default: '',
  },
  size: {
    type: String as PropType<'normal' | 'large'>,
    default: 'normal',
  },
  hollow: {
    type: Boolean,
    default: false,
  },
  placement: {
    type: String as PropType<'top' | 'bottom'>,
    default: 'top',
  },
}

export type TimelineItemProps = ExtractPropTypes<typeof timelineItemProps>

export const TimelineItem = defineComponent({
  name: 'TsTimelineItem',
  props: timelineItemProps,
  setup(props, { slots }) {
    const ctx = inject(timelineContextKey, {
      direction: 'vertical' as TimelineDirection,
      reverse: false,
      mode: 'left' as TimelineMode,
    })

    const dotStyle = computed(() => {
      const style: Record<string, string> = {}
      if (props.color) {
        style.background = props.color
        if (props.hollow) {
          style.background = 'transparent'
          style.border = `2px solid ${props.color}`
        }
      }
      return style
    })

    const dotClass = computed(() => [
      'ts-timeline-item__node',
      `ts-timeline-item__node--${props.type}`,
      `ts-timeline-item__node--${props.size}`,
      { 'is-hollow': props.hollow },
    ])

    return () => {
      const isHorizontal = ctx.direction === 'horizontal'

      // 根据 mode 决定 timestamp 放置位置
      // left: 时间戳在左边(horizontal 下是上面); right: 在右边(下面); alternate: 交替
      const timestampNode = props.timestamp || slots.timestamp
        ? h(
            'div',
            { class: 'ts-timeline-item__timestamp' },
            slots.timestamp ? slots.timestamp() : props.timestamp
          )
        : null

      const dotNode = slots.dot
        ? h('div', { class: dotClass.value, style: dotStyle.value }, slots.dot())
        : h('div', { class: dotClass.value, style: dotStyle.value })

      const contentNode = h('div', { class: 'ts-timeline-item__content' }, slots.default?.())

      if (isHorizontal) {
        // Horizontal 模式
        return h(
          'div',
          {
            class: [
              'ts-timeline-item',
              'ts-timeline-item--horizontal',
              `ts-timeline-item--placement-${props.placement}`,
            ],
          },
          [
            props.placement === 'top' && timestampNode
              ? h('div', { class: 'ts-timeline-item__top' }, [timestampNode])
              : null,
            h('div', { class: 'ts-timeline-item__dot-wrapper' }, [dotNode]),
            contentNode,
            props.placement === 'bottom' && timestampNode
              ? h('div', { class: 'ts-timeline-item__bottom' }, [timestampNode])
              : null,
          ]
        )
      }

      // Vertical 模式
      return h(
        'div',
        {
          class: [
            'ts-timeline-item',
            `ts-timeline-item--${ctx.mode}`,
          ],
        },
        [
          ctx.mode !== 'right' && timestampNode
            ? h('div', { class: 'ts-timeline-item__timestamp' }, timestampNode as any)
            : null,
          h('div', { class: 'ts-timeline-item__tail' }),
          h('div', { class: 'ts-timeline-item__node-wrapper' }, [dotNode]),
          contentNode,
          ctx.mode === 'right' && timestampNode
            ? h('div', { class: 'ts-timeline-item__timestamp' }, timestampNode as any)
            : null,
        ]
      )
    }
  },
})

export function installTimeline(app: App) {
  app.component(Timeline.name!, Timeline)
  app.component(TimelineItem.name!, TimelineItem)
}

export default Timeline
