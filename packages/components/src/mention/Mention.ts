import { defineComponent, h, ref, computed, watch, nextTick } from 'vue'
import type { App, PropType, ExtractPropTypes } from 'vue'
import { computePosition } from '@ts-element-ui/utils'

export interface MentionOption {
  label: string
  value: string
}

export const mentionProps = {
  modelValue: { type: String, default: '' },
  options: { type: Array as PropType<MentionOption[]>, default: () => [] },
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
    const innerValue = ref(props.modelValue)
    const textareaRef = ref<HTMLTextAreaElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)
    const anchorRef = ref<HTMLElement | null>(null)

    const open = ref(false)
    const dismissed = ref(false)
    const query = ref('')
    const triggerIndex = ref(-1)
    const caretPos = ref(0)
    const activeIndex = ref(-1)

    watch(
      () => props.modelValue,
      (val) => {
        innerValue.value = val
      }
    )

    const filteredOptions = computed<MentionOption[]>(() => {
      if (!open.value) return []
      const keyword = query.value.toLowerCase()
      return props.options.filter((opt) => opt.label.toLowerCase().includes(keyword))
    })

    /** 根据光标位置计算当前 @ 查询词并同步面板状态 */
    function syncContext(value: string, caret: number) {
      const safeCaret = Math.max(0, Math.min(caret, value.length))
      const before = value.slice(0, safeCaret)
      const index = props.trigger ? before.lastIndexOf(props.trigger) : -1
      const previousQuery = query.value
      const wasOpen = open.value

      if (index < 0) {
        triggerIndex.value = -1
        query.value = ''
        open.value = false
        activeIndex.value = -1
        return
      }

      const nextQuery = before.slice(index + props.trigger.length)
      if (/[\s\n\r]/.test(nextQuery)) {
        triggerIndex.value = -1
        query.value = ''
        open.value = false
        activeIndex.value = -1
        return
      }

      triggerIndex.value = index
      caretPos.value = safeCaret
      query.value = nextQuery
      open.value = !dismissed.value
      if (open.value && (!wasOpen || previousQuery !== nextQuery)) {
        activeIndex.value = filteredOptions.value.length > 0 ? 0 : -1
      }
    }

    const handleInput = (e: Event) => {
      const target = e.target as HTMLTextAreaElement
      const value = target.value
      dismissed.value = false
      innerValue.value = value
      syncContext(value, target.selectionStart ?? value.length)
      emit('update:modelValue', value)
      emit('change', value)
      if (open.value) nextTick(updatePosition)
    }

    const handleKeydown = (e: KeyboardEvent) => {
      const target = e.target as HTMLTextAreaElement
      syncContext(target.value, target.selectionStart ?? target.value.length)
      if (!open.value) return

      const list = filteredOptions.value
      if (e.key === 'ArrowDown') {
        if (list.length === 0) return
        e.preventDefault()
        activeIndex.value = activeIndex.value < 0 ? 0 : (activeIndex.value + 1) % list.length
      } else if (e.key === 'ArrowUp') {
        if (list.length === 0) return
        e.preventDefault()
        activeIndex.value = activeIndex.value <= 0 ? list.length - 1 : activeIndex.value - 1
      } else if (e.key === 'Enter') {
        if (list.length === 0) return
        e.preventDefault()
        selectOption(list[activeIndex.value < 0 ? 0 : activeIndex.value])
      } else if (e.key === 'Escape') {
        e.preventDefault()
        dismissed.value = true
        open.value = false
        activeIndex.value = -1
      }
    }

    function selectOption(option: MentionOption) {
      const value = innerValue.value
      const start = triggerIndex.value
      if (start < 0) return
      const caret = Math.max(caretPos.value, start)
      const inserted = `${props.trigger}${option.label} `
      const nextValue = value.slice(0, start) + inserted + value.slice(caret)

      innerValue.value = nextValue
      open.value = false
      dismissed.value = true
      activeIndex.value = -1
      query.value = ''

      emit('update:modelValue', nextValue)
      emit('change', nextValue)
      emit('select', option)

      nextTick(() => {
        const textarea = textareaRef.value
        if (!textarea) return
        textarea.focus()
        const pos = start + inserted.length
        textarea.setSelectionRange(pos, pos)
        caretPos.value = pos
      })
    }

    /** 用 textarea + 虚拟锚点近似触发字符位置 */
    function updatePosition() {
      if (!popperRef.value) return
      const textarea = textareaRef.value
      if (textarea && anchorRef.value) {
        const line = innerValue.value.slice(0, Math.max(triggerIndex.value, 0)).split('\n').length - 1
        anchorRef.value.style.top = `${textarea.offsetTop + line * 22 + 20}px`
        anchorRef.value.style.left = `${textarea.offsetLeft + 8}px`
      }
      const reference = anchorRef.value ?? textarea
      if (!reference) return
      const { top, left } = computePosition({
        target: popperRef.value,
        reference,
        placement: 'bottom-start',
        offset: 4,
        autoFlip: true,
      })
      popperRef.value.style.position = 'fixed'
      popperRef.value.style.top = `${top}px`
      popperRef.value.style.left = `${left}px`
    }

    watch(open, (val) => {
      if (val) nextTick(updatePosition)
    })

    /** 清空输入内容并关闭候选面板 */
    function handleClear() {
      innerValue.value = ''
      open.value = false
      dismissed.value = true
      query.value = ''
      triggerIndex.value = -1
      activeIndex.value = -1
      emit('update:modelValue', '')
      emit('change', '')
    }

    return () =>
      h('div', { class: ['ts-mention', { 'ts-mention--clearable': props.clearable && !!innerValue.value }] }, [
        h('span', { ref: anchorRef, class: 'ts-mention__anchor' }),
        h('textarea', {
          ref: textareaRef,
          class: 'ts-mention__input',
          value: innerValue.value,
          placeholder: props.placeholder,
          disabled: props.disabled,
          onInput: handleInput,
          onKeydown: handleKeydown,
        }),
        props.clearable && innerValue.value && !props.disabled
          ? h(
              'span',
              {
                class: 'ts-mention__clear',
                role: 'button',
                tabindex: 0,
                onClick: handleClear,
              },
              [h('i', { class: 'ts-icon-Close' })]
            )
          : null,
        open.value
          ? h(
              'div',
              { ref: popperRef, class: 'ts-mention__popper' },
              h(MentionPanel, {
                options: filteredOptions.value,
                activeIndex: activeIndex.value,
                onSelect: selectOption,
              })
            )
          : null,
      ])
  },
})

export const MentionPanel = defineComponent({
  name: 'TsMentionPanel',
  props: {
    options: { type: Array as PropType<MentionOption[]>, default: () => [] },
    activeIndex: { type: Number, default: -1 },
  },
  emits: ['select'],
  setup(props, { emit }) {
    return () =>
      h('div', { class: 'ts-mention-panel' }, [
        h(
          'ul',
          { class: 'ts-mention-panel__list' },
          props.options.map((opt, index) =>
            h(
              'li',
              {
                key: opt.value,
                class: ['ts-mention-panel__item', { 'is-active': index === props.activeIndex }],
                onMousedown: (e: MouseEvent) => e.preventDefault(),
                onClick: () => emit('select', opt),
              },
              opt.label
            )
          )
        ),
      ])
  },
})

export function installMention(app: App) {
  app.component(Mention.name!, Mention)
}

export default Mention