import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, computed, ref } from 'vue'

export type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info'
export type TagEffect = 'light' | 'dark' | 'plain'
export type TagSize = 'large' | 'default' | 'small'

export const tagProps = {
  type: {
    type: String as PropType<TagType>,
    default: 'primary',
  },
  closable: {
    type: Boolean,
    default: false,
  },
  effect: {
    type: String as PropType<TagEffect>,
    default: 'light',
  },
  size: {
    type: String as PropType<TagSize>,
    default: 'default',
  },
  hit: {
    type: Boolean,
    default: false,
  },
  color: {
    type: String,
    default: '',
  },
}

export type TagProps = ExtractPropTypes<typeof tagProps>

export const tagEmits = {
  close: (e: MouseEvent) => true,
}

export type TagEmits = typeof tagEmits

/**
 * TSElement Tag 组件
 */
export const Tag = defineComponent({
  name: 'TsTag',
  props: tagProps,
  emits: tagEmits,
  setup(props, { emit, slots }) {
    const closed = ref(false)

    const customStyle = computed(() => {
      if (!props.color) return {}
      return { backgroundColor: props.color, borderColor: props.color }
    })

    const handleClose = (e: MouseEvent) => {
      e.stopPropagation()
      closed.value = true
      emit('close', e)
    }

    return () => {
      if (closed.value) return null

      return h(
        'span',
        {
          class: [
            'ts-tag',
            `ts-tag--${props.type}`,
            `ts-tag--${props.effect}`,
            `ts-tag--${props.size}`,
            { 'ts-tag--hit': props.hit },
          ],
          style: customStyle.value,
        },
        [
          slots.default?.(),
          props.closable
            ? h('i', {
                class: 'ts-tag__close',
                onClick: handleClose,
              }, '×')
            : null,
        ]
      )
    }
  },
})

export function installTag(app: App) {
  app.component(Tag.name!, Tag)
}

export default Tag
