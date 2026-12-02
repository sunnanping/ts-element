import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Container, Header, Aside, Main, Footer, Row, Col } from '../src/grid/Grid'
import { Icon } from '../src/icon/Icon'
import { Space } from '../src/space/Space'
import { Button } from '../src/button/Button'
import { Calendar } from '../src/calendar/Calendar'
import { DatePickerPanel } from '../src/date-picker-panel/DatePickerPanel'
import { ResizeObserver as TsResizeObserver } from '../src/resize-observer/ResizeObserver'
import { Scrollbar } from '../src/scrollbar/Scrollbar'
import { Tabs, TabPane } from '../src/tabs/Tabs'
import { Watermark } from '../src/watermark/Watermark'
import { Pagination } from '../src/pagination/Pagination'
import { InputTag } from '../src/input-tag/InputTag'
import { vInfiniteScroll } from '../src/directives/infinite-scroll'
import { vLoading } from '../src/directives/loading'

function binding(value: unknown, modifiers: Record<string, boolean> = {}): never {
  return { value, modifiers, oldValue: undefined, arg: undefined, instance: null, dir: null } as never
}

function defineNum(obj: object, key: string, value: number) {
  Object.defineProperty(obj, key, { configurable: true, value })
}

afterEach(() => {
  document.body.innerHTML = ''
  document.body.removeAttribute('style')
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Grid branch gaps', () => {
  it('renders every layout piece with slots', () => {
    const s = { default: () => h('span', 'x') }
    expect(mount(Container, { slots: s }).text()).toBe('x')
    expect(mount(Header, { slots: s }).text()).toBe('x')
    expect(mount(Aside, { slots: s }).text()).toBe('x')
    expect(mount(Main).text()).toBe('')
    expect(mount(Footer, { slots: s }).text()).toBe('x')
    expect(mount(Col, { slots: s }).text()).toBe('x')
  })

  it('supports string / number dimensions on Header, Aside and Footer', () => {
    expect(mount(Header, { props: { height: '70px' } }).attributes('style')).toContain('height: 70px')
    expect(mount(Aside, { props: { width: 240 } }).attributes('style')).toContain('width: 240px')
    expect(mount(Footer, { props: { height: 90 } }).attributes('style')).toContain('height: 90px')
  })

  it('renders an empty Row safely', () => {
    const wrapper = mount(Row)
    expect(wrapper.classes()).toContain('ts-row')
  })

  it('applies object responsive offset and plain number responsive', () => {
    const wrapper = mount(Col, { props: { xs: { offset: 3 }, md: 12 } })
    expect(wrapper.classes()).toContain('ts-col-xs-offset-3')
    expect(wrapper.classes()).toContain('ts-col-md-12')
  })
})

describe('Icon branch gaps', () => {
  it('renders empty inner svg for unknown or empty names', () => {
    const unknown = mount(Icon, { props: { name: 'NoSuchIcon' } })
    expect(unknown.find('svg').exists()).toBe(true)
    const empty = mount(Icon, { props: { name: '' } })
    expect(empty.classes()).not.toContain('ts-icon-')
  })
})

describe('Space branch gaps', () => {
  it('renders without slots and falls back for unknown sizes', () => {
    expect(mount(Space).findAll('.ts-space__item')).toHaveLength(0)
    const wrapper = mount(Space, {
      props: { size: 'huge' as never },
      slots: { default: () => [h('span', 'a'), h('span', 'b')] },
    })
    expect(wrapper.find('.ts-space__item').attributes('style')).toContain('12px')
  })
})

describe('Button branch gaps', () => {
  it('ignores clicks when disabled and loading together', async () => {
    const wrapper = mount(Button, { props: { disabled: true, loading: true } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()
    // 原生 button 的 disabled 会拦截事件，移除属性后才能触达组件内守卫
    wrapper.element.removeAttribute('disabled')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()

    const loading = mount(Button, { props: { loading: true } })
    loading.element.removeAttribute('disabled')
    await loading.trigger('click')
    expect(loading.emitted('click')).toBeFalsy()

    const enabled = mount(Button, { props: { disabled: false, loading: false } })
    await enabled.trigger('click')
    expect(enabled.emitted('click')).toHaveLength(1)
  })
})

describe('Calendar branch gaps', () => {
  it('jumps to a new truthy month value', async () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2024-05' } })
    await wrapper.setProps({ modelValue: '2024-07' })
    expect(wrapper.find('.ts-calendar__title').text()).toBe('2024-07')
  })
})

describe('DatePickerPanel branch gaps', () => {
  it('accepts Date values at init and when updated', async () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: new Date(2024, 4, 10) } })
    expect(wrapper.find('.ts-dp-panel__title').text()).toContain('5 月')
    await wrapper.setProps({ modelValue: new Date(2024, 8, 3) })
    expect(wrapper.find('.ts-dp-panel__title').text()).toContain('9 月')
    await wrapper.setProps({ modelValue: undefined as never })
  })
})

describe('ResizeObserver branch gaps', () => {
  it('observes and re-observes on prop changes', async () => {
    let cb!: (entries: { target: Element }[]) => void
    const observe = vi.fn()
    const disconnect = vi.fn()
    class RO {
      constructor(fn: (entries: { target: Element }[]) => void) {
        cb = fn
      }
      observe = observe
      disconnect = disconnect
    }
    vi.stubGlobal('ResizeObserver', RO)
    const onResize = vi.fn()
    const wrapper = mount(TsResizeObserver, {
      props: { onResize, box: 'content-box' },
      slots: { default: () => h('span', 'x') },
    })
    await nextTick()
    expect(observe).toHaveBeenCalled()
    cb([{ target: wrapper.element }])
    expect(onResize).toHaveBeenCalled()

    await wrapper.setProps({ box: 'border-box' })
    await nextTick()
    expect(disconnect).toHaveBeenCalled()

    await wrapper.setProps({ disabled: true })
    await nextTick()
    await wrapper.setProps({ disabled: false })
    await nextTick()
    expect(observe.mock.calls.length).toBeGreaterThan(1)
    wrapper.unmount()
  })
})

describe('Scrollbar branch gaps', () => {
  it('positions a horizontal-only thumb', async () => {
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { fn(0); return 1 })
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    const wrapper = mount(Scrollbar, { slots: { default: 'content' } })
    const wrap = wrapper.find('.ts-scrollbar__wrap').element
    defineNum(wrap, 'clientHeight', 100)
    defineNum(wrap, 'clientWidth', 100)
    defineNum(wrap, 'scrollHeight', 100)
    defineNum(wrap, 'scrollWidth', 400)
    await wrapper.find('.ts-scrollbar__wrap').trigger('scroll')
    await nextTick()
    expect(wrapper.find('.ts-scrollbar__bar--horizontal').exists()).toBe(true)
    wrapper.unmount()
  })

  it('ignores mousemove after unmounting mid-drag', async () => {
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { fn(0); return 1 })
    const wrapper = mount(Scrollbar)
    const wrap = wrapper.find('.ts-scrollbar__wrap').element
    defineNum(wrap, 'clientHeight', 100)
    defineNum(wrap, 'scrollHeight', 400)
    await wrapper.find('.ts-scrollbar__wrap').trigger('scroll')
    await nextTick()
    await wrapper.find('.ts-scrollbar__thumb').trigger('mousedown', { clientY: 0 })
    wrapper.unmount()
    expect(() => document.dispatchEvent(new MouseEvent('mousemove', { clientY: 30 }))).not.toThrow()
  })
})

describe('Tabs branch gaps', () => {
  it('renders without slots', async () => {
    const wrapper = mount(Tabs)
    await nextTick()
    expect(wrapper.findAll('[role="tab"]')).toHaveLength(0)
  })

  it('honours per-pane closable overrides and a custom type', async () => {
    const wrapper = mount(
      {
        render: () =>
          h(Tabs, { closable: true, type: 'card' }, () => [
            h(TabPane, { name: 'a', label: 'A', closable: true }),
            h(TabPane, { name: 'b', label: 'B', closable: false }),
          ]),
      },
      {}
    )
    await nextTick()
    expect(wrapper.findAll('.ts-tabs__item-close')).toHaveLength(1)
    expect(wrapper.find('.ts-tabs').classes()).toContain('ts-tabs--card')
  })
})

describe('Watermark branch gaps', () => {
  const ctx = {
    translate: vi.fn(),
    rotate: vi.fn(),
    fillText: vi.fn(),
    fillStyle: '',
    font: '',
    textAlign: '',
    textBaseline: '',
  }
  function mockCanvas() {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,x')
  }

  it('reacts to class tampering and child mutations', async () => {
    mockCanvas()
    const wrapper = mount(Watermark, { props: { content: 'c', global: true } })
    await nextTick()
    const layer = document.querySelector('.ts-watermark-fullscreen') as HTMLElement
    // 保留原有 class 以触达 attributeName === 'class' 分支
    layer.classList.add('extra')
    await new Promise((r) => setTimeout(r, 0))
    // childList mutation
    document.body.appendChild(document.createElement('span'))
    await new Promise((r) => setTimeout(r, 0))
    expect(document.querySelector('.ts-watermark-fullscreen')).not.toBeNull()
    wrapper.unmount()
  })
})

describe('Pagination branch gaps', () => {
  it('guards prev at the first page and next at the last page', async () => {
    const first = mount(Pagination, { props: { total: 100, currentPage: 1, layout: 'prev, next' } })
    first.find('.ts-pagination__prev').element.removeAttribute('disabled')
    await first.find('.ts-pagination__prev').trigger('click')
    expect(first.emitted('prevClick')).toBeFalsy()
    first.unmount()

    const last = mount(Pagination, { props: { total: 100, currentPage: 10, layout: 'prev, next' } })
    last.find('.ts-pagination__next').element.removeAttribute('disabled')
    await last.find('.ts-pagination__next').trigger('click')
    expect(last.emitted('nextClick')).toBeFalsy()
  })
})

describe('InputTag branch gaps', () => {
  it('treats non-array model values as empty', () => {
    const wrapper = mount(InputTag, { props: { modelValue: 'nope' as never } })
    expect(wrapper.findAll('.ts-input-tag__item')).toHaveLength(0)
  })

  it('ignores keydown and clear while disabled', async () => {
    const wrapper = mount(InputTag, {
      props: { modelValue: ['a'], disabled: true, clearable: true },
    })
    // 原生 disabled 输入框会吞掉 trigger，直接派发事件触达组件内守卫
    wrapper.find('input').element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    await wrapper.find('.ts-input-tag__clear').trigger('click')
    expect(wrapper.emitted('add')).toBeFalsy()
    expect(wrapper.emitted('clear')).toBeFalsy()
  })
})

describe('vInfiniteScroll branch gaps', () => {
  it('walks past non-scrollable parents to a scrollable grandparent', () => {
    const grand = document.createElement('div')
    grand.style.overflowY = 'scroll'
    const mid = document.createElement('div')
    const child = document.createElement('div')
    grand.appendChild(mid)
    mid.appendChild(child)
    document.body.appendChild(grand)
    const fn = vi.fn()
    vInfiniteScroll.mounted!(child, binding(fn))
    grand.dispatchEvent(new Event('scroll'))
    expect(fn).toHaveBeenCalled()
    vInfiniteScroll.unmounted!(child)
  })

  it('defaults missing modifiers to an empty object', () => {
    const el = document.createElement('div')
    el.style.overflowY = 'auto'
    const fn = vi.fn()
    ;(vInfiniteScroll as unknown as { mounted: Function }).mounted(el, {
      value: fn,
      modifiers: undefined,
      oldValue: undefined,
      arg: undefined,
      instance: null,
      dir: null,
    })
    el.dispatchEvent(new Event('scroll'))
    vInfiniteScroll.unmounted!(el)
  })
})

describe('vLoading branch gaps', () => {
  it('creates a mask from a true boolean value without options', () => {
    const target = document.createElement('div')
    document.body.appendChild(target)
    vLoading.mounted!(target, binding(true))
    expect(document.body.querySelector('.ts-loading-mask')).not.toBeNull()
    vLoading.unmounted!(target)
  })
})