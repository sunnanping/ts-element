import type { App, PropType, ExtractPropTypes, CSSProperties, VNode } from 'vue'
import {
  defineComponent,
  h,
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from 'vue'
import { Color, isClient, computePosition } from '@ts-element-ui/utils'
import type { HSV } from '@ts-element-ui/utils'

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

function tryParseHsv(colorStr: string): HSV | null {
  try {
    const hsv = new Color(colorStr).toHsv()
    hsv.a = hsv.a ?? 1
    return hsv
  } catch {
    return null
  }
}

const clamp01 = (n: number): number => Math.min(Math.max(n, 0), 1)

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
    const triggerRef = ref<HTMLElement | null>(null)
    const popperEl = ref<HTMLElement | null>(null)
    const svRef = ref<HTMLElement | null>(null)
    const hueRef = ref<HTMLElement | null>(null)
    const alphaRef = ref<HTMLElement | null>(null)
    const hexInput = ref('')
    const nativeColorRef = ref<HTMLInputElement | null>(null)

    // 当前活跃颜色（用于鼠标悬停预览）
    const activeColor = ref(props.modelValue)
    const hsv = ref<HSV>(tryParseHsv(props.modelValue) ?? { h: 0, s: 0, v: 100, a: 1 })

    watch(
      () => props.modelValue,
      (val) => {
        activeColor.value = val
        hexInput.value = normalizeToHex(val)
        const next = val ? tryParseHsv(val) : null
        if (next) hsv.value = next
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
            return c.toHex(props.showAlpha)
        }
      } catch {
        return colorStr
      }
    }

    const displayColor = computed(() => props.modelValue || '#ffffff')

    const hueColor = computed(() =>
      new Color({ h: hsv.value.h, s: 100, v: 100 }).toHex(false)
    )

    const solidColor = computed(() => new Color({ ...hsv.value, a: 1 }).toHex(false))

    const svStyle = computed<CSSProperties>(() => ({
      background: [
        'linear-gradient(to top, #000, rgba(0, 0, 0, 0))',
        `linear-gradient(to right, #fff, ${hueColor.value})`,
      ].join(', '),
    }))

    const rgbChannels = computed(() => {
      const { r, g, b } = new Color({ ...hsv.value }).raw()
      return { r, g, b }
    })

    const alphaStyle = computed<CSSProperties>(() => ({
      background: `linear-gradient(to right, rgba(${rgbChannels.value.r}, ${rgbChannels.value.g}, ${rgbChannels.value.b}, 0), rgb(${rgbChannels.value.r}, ${rgbChannels.value.g}, ${rgbChannels.value.b}))`,
    }))

    const updatePosition = () => {
      const targetEl = popperEl.value
      const referenceEl = triggerRef.value
      if (!targetEl || !referenceEl) return
      try {
        const pos = computePosition({
          target: targetEl,
          reference: referenceEl,
          placement: 'bottom-start',
          offset: 4,
          autoFlip: true,
        })
        targetEl.style.top = `${pos.top}px`
        targetEl.style.left = `${pos.left}px`
      } catch {
        // 忽略定位错误
      }
    }

    watch(visible, (val) => {
      if (val) nextTick(updatePosition)
    })

    const handleClickOutside = (e: MouseEvent) => {
      if (refEl.value && !refEl.value.contains(e.target as Node)) {
        if (popperEl.value && !popperEl.value.contains(e.target as Node)) {
          visible.value = false
        }
      }
    }

    // ========== 拖拽 ==========
    type DragTarget = 'sv' | 'hue' | 'alpha'
    let dragTarget: DragTarget | null = null
    let dragRect: DOMRect | null = null

    const updateDrag = (e: MouseEvent) => {
      if (!dragTarget || !dragRect || dragRect.width === 0) return
      const ratioX = clamp01((e.clientX - dragRect.left) / dragRect.width)
      if (dragTarget === 'hue') {
        applyHsv({ h: Math.min(359.9, ratioX * 360) })
      } else if (dragTarget === 'alpha') {
        applyHsv({ a: Math.round(ratioX * 100) / 100 })
      } else {
        const ratioY = clamp01((e.clientY - dragRect.top) / dragRect.height)
        applyHsv({
          s: Math.round(ratioX * 10000) / 100,
          v: Math.round((1 - ratioY) * 10000) / 100,
        })
      }
    }

    const handleDocMove = (e: MouseEvent) => {
      updateDrag(e)
    }

    const handleDocUp = () => {
      dragTarget = null
      dragRect = null
      document.removeEventListener('mousemove', handleDocMove)
      document.removeEventListener('mouseup', handleDocUp)
    }

    const startDrag = (target: DragTarget) => (e: MouseEvent) => {
      if (props.disabled) return
      const el = e.currentTarget as HTMLElement | null
      if (!el) return
      e.preventDefault()
      dragTarget = target
      dragRect = el.getBoundingClientRect()
      updateDrag(e)
      document.addEventListener('mousemove', handleDocMove)
      document.addEventListener('mouseup', handleDocUp)
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside)
      document.removeEventListener('mousemove', handleDocMove)
      document.removeEventListener('mouseup', handleDocUp)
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
      const next = tryParseHsv(color)
      if (next) hsv.value = next
    }

    const applyHsv = (patch: Partial<HSV>) => {
      if (props.disabled) return
      const next: HSV = { ...hsv.value, ...patch }
      hsv.value = next
      const hex = new Color({ ...next }).toHex(props.showAlpha)
      const formatted = formatByFormat(hex)
      activeColor.value = hex
      hexInput.value = normalizeToHex(hex)
      emit('update:modelValue', formatted)
      emit('change', formatted)
      emit('active-change', formatted)
    }

    const handleHexInput = (e: Event) => {
      const target = e.target as HTMLInputElement
      hexInput.value = target.value
      // 即时预览
      const formatted = formatByFormat(target.value)
      activeColor.value = target.value
      const next = tryParseHsv(target.value)
      if (next) hsv.value = next
      emit('active-change', formatted)
    }

    const commitHex = () => {
      const hex = normalizeToHex(hexInput.value)
      hexInput.value = hex
      selectColor(hex)
    }

    const handleNativeColor = (e: Event) => {
      const target = e.target as HTMLInputElement
      selectColor(target.value)
    }

    const renderSv = (): VNode =>
      h(
        'div',
        {
          ref: svRef,
          class: 'ts-color-picker__sv',
          style: svStyle.value,
          onMousedown: startDrag('sv'),
        },
        h('div', {
          class: 'ts-color-picker__sv-cursor',
          style: {
            left: `${hsv.value.s}%`,
            top: `${100 - hsv.value.v}%`,
            backgroundColor: solidColor.value,
          },
        })
      )

    const renderHue = (): VNode =>
      h(
        'div',
        {
          ref: hueRef,
          class: 'ts-color-picker__slider ts-color-picker__slider--hue',
          onMousedown: startDrag('hue'),
        },
        [
          h('div', {
            class: 'ts-color-picker__slider-gradient',
            style: {
              background:
                'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
            },
          }),
          h('div', {
            class: 'ts-color-picker__slider-thumb',
            style: { left: `${(hsv.value.h / 360) * 100}%`, backgroundColor: hueColor.value },
          }),
        ]
      )

    const renderAlpha = (): VNode =>
      h(
        'div',
        {
          ref: alphaRef,
          class: 'ts-color-picker__slider ts-color-picker__slider--alpha',
          onMousedown: startDrag('alpha'),
        },
        [
          h('div', {
            class: 'ts-color-picker__slider-gradient',
            style: alphaStyle.value,
          }),
          h('div', {
            class: 'ts-color-picker__slider-thumb',
            style: { left: `${(hsv.value.a ?? 1) * 100}%` },
          }),
        ]
      )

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

      const popperChildren: VNode[] = []

      // HSV 面板：饱和度-明度区 + 色相滑条 + 透明度滑条
      popperChildren.push(renderSv())
      popperChildren.push(renderHue())
      if (props.showAlpha) popperChildren.push(renderAlpha())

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
              ref: triggerRef,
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