import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, computed } from 'vue'

export type LinkType = 'primary' | 'success' | 'warning' | 'danger' | 'info'
export type LinkUnderline = 'hover' | 'always' | 'never'

export const linkProps = {
  type: {
    type: String as PropType<LinkType>,
    default: 'primary',
  },
  underline: {
    type: String as PropType<LinkUnderline>,
    default: 'hover',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  href: {
    type: String,
    default: '',
  },
  target: {
    type: String,
    default: '_self',
  },
  icon: {
    type: String,
    default: '',
  },
}

export type LinkProps = ExtractPropTypes<typeof linkProps>

export const linkEmits = {
  click: (e: MouseEvent) => true,
}

export type LinkEmits = typeof linkEmits

/**
 * TSElement Link 组件
 */
export const Link = defineComponent({
  name: 'TsLink',
  props: linkProps,
  emits: linkEmits,
  setup(props, { emit, slots }) {
    const handleClick = (e: MouseEvent) => {
      if (props.disabled) {
        e.preventDefault()
        return
      }
      emit('click', e)
    }

    const cls = computed(() => [
      'ts-link',
      `ts-link--${props.type}`,
      {
        'ts-link--disabled': props.disabled,
        [`ts-link--underline-${props.underline}`]: true,
      },
    ])

    return () => {
      const content: any[] = []

      if (props.icon) {
        content.push(h('i', { class: ['ts-link__icon', props.icon] }))
      }
      content.push(h('span', { class: 'ts-link__content' }, slots.default?.()))

      if (props.href && !props.disabled) {
        return h(
          'a',
          {
            class: cls.value,
            href: props.href,
            target: props.target,
            onClick: handleClick,
          },
          content
        )
      }

      return h(
        'span',
        {
          class: cls.value,
          role: props.disabled ? 'link' : undefined,
          'aria-disabled': props.disabled || undefined,
          onClick: handleClick,
        },
        content
      )
    }
  },
})

export function installLink(app: App) {
  app.component(Link.name!, Link)
}

export default Link
