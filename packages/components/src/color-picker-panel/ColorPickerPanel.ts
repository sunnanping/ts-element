import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, computed, h, ref, watch } from 'vue'
import { Color as ColorUtil } from '@ts-element-ui/utils'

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

    watch(
      () => props.modelValue,
      (v) => {
        if (v) currentColor.value = normalizeToHex(v)
      },
      { immediate: true }
    )

    const selectColor = (color: string) => {
      currentColor.value = color
      emit('update:modelValue', color)
      emit('change', color)
    }

    const handleNativeInput = (e: Event) => {
      const target = e.target as HTMLInputElement
      selectColor(target.value)
    }

    return () => {
      const children: any[] = []

      // 原生 input[type=color] 作为核心
      const nativeInput = h('input', {
        type: 'color',
        class: 'ts-color-picker-panel__native',
        value: currentColor.value,
        onInput: handleNativeInput,
        style: { width: '100%', height: '40px', border: '1px solid #e4e7ed', borderRadius: '4px', padding: 0 },
      })
      children.push(nativeInput)

      // 预设色板
      if (props.showPresets && props.presetColors.length) {
        const presetGrid = h(
          'div',
          {
            class: 'ts-color-picker-panel__presets',
            style: { display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '4px', marginTop: '8px' },
          },
          props.presetColors.map((c) =>
            h('span', {
              key: c,
              class: [
                'ts-color-picker-panel__cell',
                { 'is-active': normalizeToHex(props.modelValue) === normalizeToHex(c) },
              ],
              style: {
                backgroundColor: c,
                width: '16px',
                height: '16px',
                borderRadius: '2px',
                border: '1px solid #e4e7ed',
                cursor: 'pointer',
                display: 'inline-block',
              },
              title: c,
              onClick: () => selectColor(c),
            })
          )
        )
        children.push(presetGrid)
      }

      // 当前值
      children.push(
        h(
          'div',
          {
            class: 'ts-color-picker-panel__current',
            style: { marginTop: '8px', fontSize: '12px', color: '#606266', fontFamily: 'monospace' },
          },
          currentColor.value
        )
      )

      return h('div', { class: 'ts-color-picker-panel' }, children)
    }
  },
})

export function installColorPickerPanel(app: App) {
  app.component(ColorPickerPanel.name!, ColorPickerPanel)
}

export default ColorPickerPanel
