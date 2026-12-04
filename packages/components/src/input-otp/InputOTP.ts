import { defineComponent, h, ref, computed } from 'vue'
import type { App, PropType } from 'vue'

export const inputOtpProps = {
  modelValue: { type: String, default: '' },
  length: { type: Number, default: 4 },
  type: { type: String as PropType<'text' | 'password' | 'number'>, default: 'text' },
  disabled: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
  separated: { type: Boolean, default: false },
}

export const InputOTP = defineComponent({
  name: 'TsInputOTP',
  props: inputOtpProps,
  emits: ['update:modelValue', 'change', 'finish'],
  setup(props, { emit }) {
    const inputs = ref<string[]>(Array(props.length).fill(''))
    const activeIdx = ref(0)

    const handleInput = (idx: number, e: Event) => {
      const target = e.target as HTMLInputElement
      inputs.value[idx] = target.value.slice(-1)
      emit('update:modelValue', inputs.value.join(''))
      emit('change', inputs.value.join(''))

      if (inputs.value.join('').length === props.length) {
        emit('finish', inputs.value.join(''))
      }
    }

    const handleKeydown = (idx: number, e: KeyboardEvent) => {
      if (e.key === 'Backspace' && idx > 0 && !inputs.value[idx]) {
        activeIdx.value = idx - 1
      }
    }

    return () =>
      h('div', { class: ['ts-input-otp', { 'ts-input-otp--separated': props.separated }] },
        inputs.value.flatMap((val, idx) => {
          const input = h('input', {
            key: idx,
            class: 'ts-input-otp__input',
            type: props.type === 'number' ? 'text' : props.type,
            inputmode: props.type === 'number' ? 'numeric' : undefined,
            value: val,
            maxlength: 1,
            disabled: props.disabled,
            placeholder: props.placeholder,
            onInput: (e: Event) => handleInput(idx, e),
            onKeydown: (e: KeyboardEvent) => handleKeydown(idx, e),
            onFocus: () => { activeIdx.value = idx },
          })
          if (!props.separated || idx === 0) return [input]
          return [
            h('span', { key: `separator-${idx}`, class: 'ts-input-otp__separator' }, '-'),
            input,
          ]
        })
      )
  },
})

export function installInputOTP(app: App) {
  app.component(InputOTP.name!, InputOTP)
}

export default InputOTP
