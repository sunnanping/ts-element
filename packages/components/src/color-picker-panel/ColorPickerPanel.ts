import type { App, PropType, ExtractPropTypes, CSSProperties, VNode } from 'vue'
import { defineComponent, computed, h, ref, watch, onBeforeUnmount } from 'vue'
import { Color as ColorUtil } from '@ts-element-ui/utils'
import type { HSV } from '@ts-element-ui/utils'

export const PANEL_PRESET_COLORS = [
  '#ff4d4f', '#ff7a45', '#ff9c6e', '#ffa940', '#ffc53d',
  '#ffec3d', '#fadb14', '#a0d911', '#73d13d', '#52c41a',
  '#389e0d', '#237804', '#13c2c2', '#36cfc9', '#1890ff',
  '#40a9ff', '#69c0ff', '#91caff', '#2f54eb', '#597ef7',
  '#85a5ff', '#722ed1', '#9254de', '#b37feb', '#eb2f96',
  '#f759ab', '#ff85c0', '#fa541c', '#d4380d', '#cf1322',
  '#000000', '#262626', '#434343', '#595959', '#8c8c8c',
  '#bfbfbf', '#d9d9d9', '#e8e8e8', '#f0f0f0', '#ffffff',
]

export const colorPickerPanelProps = {
  /** 当前选中颜色 */
  modelValue: {
    type: String,
    default: '',
  },
  /** 预设色板 */
  presetColors: {
    type: Array as PropType<string[]>,
    default: () => PANEL_PRESET_COLORS,
  },
  /** 是否展示 alpha 滑块 */
  showAlpha: {
    type: Boolean,
    default: true,
  },
  /** 是否展示预设色板 */
  showPresets: {
    type: Boolean,
    default: true,
  },
}

export type ColorPickerPanelProps = ExtractPropTypes<typeof colorPickerPanelProps>

export const colorPickerPanelEmits = {
  'update:modelValue': (value: string) => true,
  change: (value: string) => true,
}

export type ColorPickerPanelEmits = typeof colorPickerPanelEmits

function normalizeToHex(colorStr: string): string {
  try {
    return new ColorUtil(colorStr).toHex(false)
  } catch {
    return colorStr || '#ffffff'
  }
}

function tryParseHsv(colorStr: string): HSV | null {
  try {
    const hsv = new ColorUtil(colorStr).toHsv()
    hsv.a = hsv.a ?? 1
    return hsv
  } catch {
    return null
  }
}

const clamp01 = (n: number): number => Math.min(Math.max(n, 0), 1)

/**
 * TSElement ColorPickerPanel 组件
 * ColorPicker 的内嵌面板（可独立使用）
 */
export const ColorPickerPanel = defineComponent({
  name: 'TsColorPickerPanel',
  props: colorPickerPanelProps,
  emits: colorPickerPanelEmits,
  setup(props, { emit }) {
    const currentColor = ref(normalizeToHex(props.modelValue))
    const hsv = ref<HSV>(tryParseHsv(props.modelValue) ?? { h: 0, s: 0, v: 100, a: 1 })

    const svRef = ref<HTMLElement | null>(null)
    const hueRef = ref<HTMLElement | null>(null)
    const alphaRef = ref<HTMLElement | null>(null)

    type DragTarget = 'sv' | 'hue' | 'alpha'
    let dragTarget: DragTarget | null = null
    let dragRect: DOMRect | null = null

    watch(
      () => props.modelValue,
      (v) => {
        if (v) {
          currentColor.value = normalizeToHex(v)
          const next = tryParseHsv(v)
          if (next) hsv.value = next
        }
      },
      { immediate: true }
    )

    const selectColor = (color: string) => {
      currentColor.value = color
      const next = tryParseHsv(color)
      if (next) hsv.value = next
      emit('update:modelValue', color)
      emit('change', color)
    }

    const applyHsv = (patch: Partial<HSV>) => {
      const next: HSV = { ...hsv.value, ...patch }
      hsv.value = next
      const hex = new ColorUtil({ ...next }).toHex(props.showAlpha)
      currentColor.value = hex
      emit('update:modelValue', hex)
      emit('change', hex)
    }

    const handleNativeInput = (e: Event) => {
      const target = e.target as HTMLInputElement
      selectColor(target.value)
    }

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
      const el = e.currentTarget as HTMLElement | null
      if (!el) return
      e.preventDefault()
      dragTarget = target
      dragRect = el.getBoundingClientRect()
      updateDrag(e)
      document.addEventListener('mousemove', handleDocMove)
      document.addEventListener('mouseup', handleDocUp)
    }

    onBeforeUnmount(() => {
      document.removeEventListener('mousemove', handleDocMove)
      document.removeEventListener('mouseup', handleDocUp)
    })

    const hueColor = computed(() =>
      new ColorUtil({ h: hsv.value.h, s: 100, v: 100 }).toHex(false)
    )

    const solidColor = computed(() =>
      new ColorUtil({ ...hsv.value, a: 1 }).toHex(false)
    )

    const svStyle = computed<CSSProperties>(() => ({
      background: [
        'linear-gradient(to top, #000, rgba(0, 0, 0, 0))',
        `linear-gradient(to right, #fff, ${hueColor.value})`,
      ].join(', '),
    }))

    const rgbChannels = computed(() => {
      const { r, g, b } = new ColorUtil({ ...hsv.value }).raw()
      return { r, g, b }
    })

    const alphaStyle = computed<CSSProperties>(() => ({
      background: `linear-gradient(to right, rgba(${rgbChannels.value.r}, ${rgbChannels.value.g}, ${rgbChannels.value.b}, 0), rgb(${rgbChannels.value.r}, ${rgbChannels.value.g}, ${rgbChannels.value.b}))`,
    }))

    return () => {
      const children: VNode[] = []

      // 饱和度-明度二维选择区
      children.push(
        h(
          'div',
          {
            ref: svRef,
            class: 'ts-color-picker-panel__sv',
            style: svStyle.value,
            onMousedown: startDrag('sv'),
          },
          h('div', {
            class: 'ts-color-picker-panel__sv-cursor',
            style: {
              left: `${hsv.value.s}%`,
              top: `${100 - hsv.value.v}%`,
              backgroundColor: solidColor.value,
            },
          })
        )
      )

      // 色相滑条
      children.push(
        h(
          'div',
          {
            ref: hueRef,
            class: 'ts-color-picker-panel__slider ts-color-picker-panel__slider--hue',
            onMousedown: startDrag('hue'),
          },
          [
            h('div', {
              class: 'ts-color-picker-panel__slider-gradient',
              style: {
                background:
                  'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
              },
            }),
            h('div', {
              class: 'ts-color-picker-panel__slider-thumb',
              style: { left: `${(hsv.value.h / 360) * 100}%`, backgroundColor: hueColor.value },
            }),
          ]
        )
      )

      // 透明度滑条
      if (props.showAlpha) {
        children.push(
          h(
            'div',
            {
              ref: alphaRef,
              class: 'ts-color-picker-panel__slider ts-color-picker-panel__slider--alpha',
              onMousedown: startDrag('alpha'),
            },
            [
              h('div', {
                class: 'ts-color-picker-panel__slider-gradient',
                style: alphaStyle.value,
              }),
              h('div', {
                class: 'ts-color-picker-panel__slider-thumb',
                style: { left: `${(hsv.value.a ?? 1) * 100}%` },
              }),
            ]
          )
        )
      }

      // 原生 input[type=color]
      children.push(
        h('input', {
          type: 'color',
          class: 'ts-color-picker-panel__native',
          value: normalizeToHex(currentColor.value),
          onInput: handleNativeInput,
        })
      )

      // 预设色板
      if (props.showPresets && props.presetColors.length) {
        children.push(
          h(
            'div',
            { class: 'ts-color-picker-panel__presets' },
            props.presetColors.map((c) =>
              h('span', {
                key: c,
                class: [
                  'ts-color-picker-panel__cell',
                  { 'is-active': normalizeToHex(props.modelValue) === normalizeToHex(c) },
                ],
                style: { backgroundColor: c },
                title: c,
                onClick: () => selectColor(c),
              })
            )
          )
        )
      }

      // 当前值
      children.push(
        h('div', { class: 'ts-color-picker-panel__current' }, currentColor.value)
      )

      return h('div', { class: 'ts-color-picker-panel' }, children)
    }
  },
})

export function installColorPickerPanel(app: App) {
  app.component(ColorPickerPanel.name!, ColorPickerPanel)
}

export default ColorPickerPanel