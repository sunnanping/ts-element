import { describe, it, expect, vi, afterEach } from 'vitest'
import { h } from 'vue'

type Loader = () => Promise<Record<string, any>>

const cases: [string, Loader][] = [
  ['Dialog', () => import('../src/dialog/Dialog')],
  ['Drawer', () => import('../src/drawer/Drawer')],
  ['Splitter', () => import('../src/splitter/Splitter')],
  ['Popconfirm', () => import('../src/popconfirm/Popconfirm')],
  ['Anchor', () => import('../src/anchor/Anchor')],
  ['Scrollbar', () => import('../src/scrollbar/Scrollbar')],
  ['Upload', () => import('../src/upload/Upload')],
  ['Autocomplete', () => import('../src/autocomplete/Autocomplete')],
  ['TreeSelect', () => import('../src/tree-select/TreeSelect')],
  ['SelectV2', () => import('../src/select-v2/SelectV2')],
  ['TimeSelect', () => import('../src/time-select/TimeSelect')],
  ['DateTimePicker', () => import('../src/date-time-picker/DateTimePicker')],
  ['ColorPicker', () => import('../src/color-picker/ColorPicker')],
  ['Cascader', () => import('../src/cascader/Cascader')],
  ['DatePicker', () => import('../src/date-picker/DatePicker')],
  ['Dropdown', () => import('../src/dropdown/Dropdown')],
  ['Select', () => import('../src/select/Select')],
  ['Popover', () => import('../src/popover/Popover')],
  ['Slider', () => import('../src/slider/Slider')],
  ['Tour', () => import('../src/tour/Tour')],
  ['Backtop', () => import('../src/backtop/Backtop')],
  ['Watermark', () => import('../src/watermark/Watermark')],
  ['Affix', () => import('../src/affix/Affix')],
]

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SSR guards', () => {
  it('returns a render function when window is unavailable', async () => {
    for (const [name, loader] of cases) {
      vi.resetModules()
      vi.stubGlobal('window', undefined)
      const mod = await loader()
      const component = mod[name]
      const render = component.setup({}, { slots: {} })
      expect(typeof render).toBe('function')
      render()
      // 同时覆盖 SSR 分支中带默认插槽的一侧
      const renderWithSlot = component.setup({}, { slots: { default: () => h('span', 'ssr') } })
      renderWithSlot()
      vi.unstubAllGlobals()
    }
  })
})