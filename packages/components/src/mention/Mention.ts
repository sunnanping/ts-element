import { defineComponent, h, computed } from 'vue'
import type { App, PropType, ExtractPropTypes } from 'vue'

export const mentionProps = {
  modelValue: { type: String, default: '' },
  options: { type: Array as PropType<{ label: string; value: string }[]>, default: () => [] },
  trigger: { type: String, default: '@' },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  clearable: { type: Boolean, default: true },
}

export type MentionProps = ExtractPropTypes<typeof mentionProps>

export const Mention = defineComponent({
  name: 'TsMention',
  props: mentionProps,
  emits: ['update:modelValue', 'select', 'change'],
  setup(props, { emit }) {
    const handleInput = (e: Event) => {
      const target = e.target as HTMLTextAreaElement
      emit('update:modelValue', target.value)
      emit('change', target.value)
    }

    return () =>
      h('div', { class: 'ts-mention' }, [
        h('textarea', {
          class: 'ts-mention__input',
          value: props.modelValue,
          placeholder: props.placeholder,
          disabled: props.disabled,
          onInput: handleInput,
        }),
      ])
  },
})

export const MentionPanel = defineComponent({
  name: 'TsMentionPanel',
  props: {
    options: { type: Array as PropType<{ label: string; value: string }[]>, default: () => [] },
  },
  emits: ['select'],
  setup(_, { emit }) {
    return () =>
      h('div', { class: 'ts-mention-panel' }, [
        h(
          'ul',
          { class: 'ts-mention-panel__list' },
          (arguments[0] as any).options.map((opt: { label: string; value: string }) =>
            h('li', {
              key: opt.value,
              class: 'ts-mention-panel__item',
              onClick: () => emit('select', opt),
            }, opt.label)
          )
        ),
      ])
  },
})

export function installMention(app: App) {
  app.component(Mention.name!, Mention)
}

export default Mention
