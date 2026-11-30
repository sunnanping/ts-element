import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed, ref, onMounted } from 'vue'

export type AvatarShape = 'circle' | 'square'
export type AvatarSize = 'large' | 'default' | 'small' | number

export const avatarProps = {
  src: {
    type: String,
    default: '',
  },
  size: {
    type: [String, Number] as PropType<AvatarSize>,
    default: 'default',
  },
  shape: {
    type: String as PropType<AvatarShape>,
    default: 'circle',
  },
  icon: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: '',
  },
  fit: {
    type: String as PropType<'fill' | 'contain' | 'cover' | 'none' | 'scale-down'>,
    default: 'cover',
  },
}

export type AvatarProps = ExtractPropTypes<typeof avatarProps>

/**
 * TSElement Avatar 组件
 */
export const Avatar = defineComponent({
  name: 'TsAvatar',
  props: avatarProps,
  setup(props, { slots }) {
    const hasError = ref(false)
    const hasImg = computed(() => !!props.src && !hasError.value)

    const computedSize = computed(() => {
      if (typeof props.size === 'number') return `${props.size}px`
      const map: Record<string, number> = { large: 40, default: 32, small: 24 }
      return `${map[props.size] ?? 32}px`
    })

    const handleError = () => {
      hasError.value = true
    }

    return () => {
      const children = []

      if (hasImg.value) {
        children.push(
          h('img', {
            class: 'ts-avatar__img',
            src: props.src,
            alt: props.alt,
            style: { objectFit: props.fit },
            onError: handleError,
          })
        )
      } else if (props.icon) {
        children.push(
          h('i', { class: ['ts-avatar__icon', props.icon] })
        )
      } else {
        // fallback to slot 内容
        children.push(
          h('span', { class: 'ts-avatar__text' }, slots.default?.())
        )
      }

      return h(
        'span',
        {
          class: [
            'ts-avatar',
            `ts-avatar--${props.shape}`,
            typeof props.size === 'string' ? `ts-avatar--${props.size}` : '',
          ],
          style: {
            width: computedSize.value,
            height: computedSize.value,
            fontSize: `${Math.round(parseInt(computedSize.value) * 0.5)}px`,
          } as CSSProperties,
        },
        children
      )
    }
  },
})

export function installAvatar(app: App) {
  app.component(Avatar.name!, Avatar)
}

export default Avatar
