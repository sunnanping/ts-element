import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, computed } from 'vue'

export type BadgeType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

export const badgeProps = {
  value: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  max: {
    type: Number,
    default: 99,
  },
  isDot: {
    type: Boolean,
    default: false,
  },
  hidden: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String as PropType<BadgeType>,
    default: 'danger',
  },
  showZero: {
    type: Boolean,
    default: false,
  },
}

export type BadgeProps = ExtractPropTypes<typeof badgeProps>

/**
 * TSElement Badge 组件
 */
export const Badge = defineComponent({
  name: 'TsBadge',
  props: badgeProps,
  setup(props, { slots }) {
    const content = computed(() => {
      if (props.isDot) return ''
      if (typeof props.value === 'number') {
        return props.value > props.max ? `${props.max}+` : `${props.value}`
      }
      return props.value
    })

    const shouldShow = computed(() => {
      if (props.hidden) return false
      if (props.isDot) return true
      if (props.value === '' || props.value === undefined || props.value === null) return false
      if (typeof props.value === 'number' && props.value === 0 && !props.showZero) return false
      return true
    })

    return () => {
      const children = []
      if (slots.default) {
        children.push(h('div', { class: 'ts-badge__content' }, slots.default()))
      }

      if (shouldShow.value) {
        children.push(
          h(
            'sup',
            {
              class: [
                'ts-badge__badge',
                `ts-badge__badge--${props.type}`,
                { 'ts-badge__badge--dot': props.isDot },
              ],
            },
            content.value
          )
        )
      }

      return h('div', { class: 'ts-badge' }, children)
    }
  },
})

export function installBadge(app: App) {
  app.component(Badge.name!, Badge)
}

export default Badge
