import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch, onMounted } from 'vue'
import { Color, isClient } from '@ts-element/utils'

export type ColorPickerSize = 'large' | 'default' | 'small'
export type ColorFormat = 'hex' | 'rgb' | 'rgba' | 'hsl'

export const PRESET_COLORS = [
  '#ff4d4f', '#ff7a45', '#ff9c6e', '#ffa940', '#ffc53d',
  '#ffec3d', '#fadb14', '#a0d911', '#73d13d', '#52c41a',
  '#389e0d', '#237804', '#13c2c2', '#36cfc9', '#1890ff',
  '#40a9ff', '#69c0ff', '#91caff', '#2f54eb', '#597ef7',
  '#85a5ff', '#722ed1', '#9254de', '#b37feb', '#eb2f96',
  '#f759ab', '#ff85c0', '#fa541c', '#d4380d', '#cf1322',
  '#000000', '#262626', '#434343', '#595959', '#8c8c8c',
  '#bfbfbf', '#d9d9d9', '#e8e8e8', '#f0f0f0', '#ffffff',
]

export const colorPickerProps = {
  modelValue: {
    type: String,
    default: '',
  },
  showAlpha: {
    type: Boolean,
    default: false,
  },
  colorFormat: {
    type: String as PropType<ColorFormat>,
    default: 'hex',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<ColorPickerSize>,
    default: 'default',
  },
  popperClass: {
    type: String,
    default: '',
  },
  predefine: {
    type: Array as PropType<string[]>,
    default: () => PRESET_COLORS,
  },
}

export type ColorPickerProps = ExtractPropTypes<typeof colorPickerProps>

export const colorPickerEmits = {
  'update:modelValue': (value: string) => true,
  change: (value: string) => true,
  'active-change': (value: string) => true,
}
export type ColorPickerEmits = typeof colorPickerEmits

/**
 * TSElement ColorPicker 组件
 */
export const ColorPicker = defineComponent({
  name: 'TsColorPicker',
  props: colorPickerProps,
  emits: colorPickerEmits,
  setup(props, { emit }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const refEl = ref<HTMLElement | null>(null)
    const popperEl = ref<HTMLElement | null>(null)
    const hexInput = ref('')
    const nativeColorRef = ref<HTMLInputElement | null>(null)

    // 当前活跃颜色（用于鼠标悬停预览）
    const activeColor = ref(props.modelValue)

    watch(
      () => props.modelValue,
      (val) => {
        activeColor.value = val
        hexInput.value = normalizeToHex(val)
      },
      { immediate: true }
    )

    function normalizeToHex(colorStr: string): string {
      try {
        return new Color(colorStr).toHex(false)
      } catch {
        return colorStr || '#000000'
      }
    }

    function formatByFormat(colorStr: string): string {
      try {
        const c = new Color(colorStr)
        switch (props.colorFormat) {
          case 'rgb':
            return c.toRgb()
          case 'rgba': {
            const { a } = c.raw()
            if (a !== undefined && a < 1) {
              return `rgba(${c.raw().r}, ${c.raw().g}, ${c.raw().b}, ${a})`
            }
            return c.toRgb()
          }
          case 'hsl':
            return c.toHsl()
          case 'hex':
          default:
            return c.toHex(false)
        }
      } catch {
        return colorStr
      }
    }

    const displayColor = computed(() => props.modelValue || '#ffffff')

    const handleClickOutside = (e: MouseEvent) => {
      if (refEl.value && !refEl.value.contains(e.target as Node)) {
        if (popperEl.value && !popperEl.value.contains(e.target as Node)) {
          visible.value = false
        }
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    const togglePopper = () => {
      if (props.disabled) return
      visible.value = !visible.value
    }

    const selectColor = (color: string) => {
      if (props.disabled) return
      const formatted = formatByFormat(color)
      emit('update:modelValue', formatted)
      emit('change', formatted)
      activeColor.value = color
    }

    const handleHexInput = (e: Event) => {
      const target = e.target as HTMLInputElement
      hexInput.value = target.value
      // 即时预览
      try {
        const formatted = formatByFormat(target.value)
        activeColor.value = target.value
        emit('active-change', formatted)
      } catch {
        // 忽略无效输入
      }
    }

    const commitHex = () => {
      try {
        const hex = normalizeToHex(hexInput.value)
        hexInput.value = hex
        selectColor(hex)
      } catch {
        // 恢复原值
        hexInput.value = normalizeToHex(props.modelValue)
      }
    }

    const handleNativeColor = (e: Event) => {
      const target = e.target as HTMLInputElement
      selectColor(target.value)
    }

    return () => {
      const classes = [
        'ts-color-picker',
        `ts-color-picker--${props.size}`,
        {
          'ts-color-picker--disabled': props.disabled,
        },
      ]

      const previewStyle = {
        backgroundColor: displayColor.value,
      }

      const popperChildren: any[] = []

      // 预设色板
      const predefinedGrid = h(
        'div',
        { class: 'ts-color-picker__predefine' },
        props.predefine.map((color) => {
          const isActive = color === normalizeToHex(props.modelValue)
          return h(
            'span',
            {
              key: color,
              class: [
                'ts-color-picker__color-cell',
                { 'is-active': isActive },
              ],
              style: { backgroundColor: color },
              title: color,
              onMouseenter: () => {
                activeColor.value = color
                emit('active-change', formatByFormat(color))
              },
              onClick: () => selectColor(color),
            }
          )
        })
      )

      popperChildren.push(predefinedGrid)

      // 原生 color input
      const nativeColor = h(
        'div',
        { class: 'ts-color-picker__native' },
        [
          h('span', { class: 'ts-color-picker__label' }, '自定义:'),
          h('input', {
            ref: nativeColorRef,
            type: 'color',
            class: 'ts-color-picker__native-input',
            value: normalizeToHex(props.modelValue),
            onInput: handleNativeColor,
          }),
        ]
      )
      popperChildren.push(nativeColor)

      // Hex 输入框
      const hexInputNode = h(
        'div',
        { class: 'ts-color-picker__hex-input' },
        [
          h('span', { class: 'ts-color-picker__label' }, 'HEX:'),
          h('input', {
            type: 'text',
            class: 'ts-color-picker__hex-field',
            value: hexInput.value,
            maxlength: 7,
            placeholder: '#000000',
            onInput: handleHexInput,
            onBlur: commitHex,
            onKeydown: (e: KeyboardEvent) => {
              if (e.key === 'Enter') commitHex()
            },
          }),
        ]
      )
      popperChildren.push(hexInputNode)

      // 当前颜色展示
      const currentRow = h(
        'div',
        { class: 'ts-color-picker__current' },
        [
          h('span', {
            class: 'ts-color-picker__current-preview',
            style: { backgroundColor: activeColor.value || displayColor.value },
          }),
          h('span', { class: 'ts-color-picker__current-value' },
            formatByFormat(activeColor.value || props.modelValue)
          ),
        ]
      )
      popperChildren.push(currentRow)

      const popper = visible.value
        ? h(
            'div',
            {
              ref: popperEl,
              class: ['ts-color-picker__popper', props.popperClass],
            },
            popperChildren
          )
        : null

      return h(
        'div',
        {
          ref: refEl,
          class: classes,
        },
        [
          h(
            'div',
            {
              class: 'ts-color-picker__trigger',
              onClick: togglePopper,
            },
            [
              h('span', {
                class: 'ts-color-picker__trigger-inner',
                style: previewStyle,
              }),
              h('i', { class: 'ts-icon-ArrowDown' }),
            ]
          ),
          popper,
        ]
      )
    }
  },
})

export function installColorPicker(app: App) {
  app.component(ColorPicker.name!, ColorPicker)
}

export default ColorPicker
