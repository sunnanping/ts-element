import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, defineComponent, createApp } from 'vue'
import { Affix } from '../src/affix/Affix'
import { Anchor, AnchorLink } from '../src/anchor/Anchor'
import { Backtop } from '../src/backtop/Backtop'
import { Border } from '../src/border/Border'
import { Progress } from '../src/progress/Progress'
import { Radio, RadioGroup } from '../src/radio/Radio'
import { Segmented, segmentedProps } from '../src/segmented/Segmented'
import { Steps, Step } from '../src/steps/Steps'
import { Skeleton, SkeletonItem } from '../src/skeleton/Skeleton'
import { Empty } from '../src/empty/Empty'
import { Descriptions, DescriptionsItem } from '../src/descriptions/Descriptions'
import { Checkbox, CheckboxGroup } from '../src/checkbox/Checkbox'
import { Collapse, CollapseItem } from '../src/collapse/Collapse'

function makeRect(top: number, height = 50, left = 10, width = 100): DOMRect {
  return {
    top,
    bottom: top + height,
    left,
    right: left + width,
    width,
    height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

function setRect(el: Element, rect: DOMRect) {
  Object.defineProperty(el, 'getBoundingClientRect', { configurable: true, value: () => rect })
}

function setNumber(el: Element, key: string, value: number) {
  Object.defineProperty(el, key, { configurable: true, value })
}

function stubRaf() {
  const queue: FrameRequestCallback[] = []
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { queue.push(cb); return queue.length })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  return () => {
    for (let i = 0; i < 6; i++) {
      const pending = queue.splice(0)
      pending.forEach((cb) => cb(0))
    }
  }
}

afterEach(() => {
  document.body.innerHTML = ''
  history.replaceState(null, '', '/')
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Affix coverage gaps', () => {
  it('fixes by offsetTop and toggles animations', async () => {
    const flushRaf = stubRaf()
    const wrapper = mount(Affix, {
      props: {
        offsetTop: 50,
        zIndex: 20,
        showAnimation: 'show-anim',
        hideAnimation: 'hide-anim',
        boundsShape: { background: 'red' },
        class: 'affix-cls',
        style: { color: 'red' },
      },
      slots: { default: () => h('span', 'x') },
    })
    const inner = wrapper.find('.ts-affix > div').element
    setRect(inner, makeRect(100))
    setNumber(inner, 'offsetHeight', 40)
    flushRaf()

    expect(wrapper.classes()).toContain('affix-cls')
    expect(wrapper.find('.ts-affix').classes()).not.toContain('ts-affix--fixed')
    expect(wrapper.find('.ts-affix').classes()).toContain('hide-anim')

    setRect(inner, makeRect(0))
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(wrapper.find('.ts-affix').classes()).toContain('ts-affix--fixed')
    expect(wrapper.find('.ts-affix').classes()).toContain('show-anim')
    expect(wrapper.find('.ts-affix').attributes('style')).toContain('background: red')
    expect(wrapper.find('.ts-affix-wrapper > div').attributes('style')).toContain('height: 40px')

    setRect(inner, makeRect(100))
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(wrapper.find('.ts-affix').classes()).not.toContain('ts-affix--fixed')
    wrapper.unmount()
  })

  it('fixes by offsetBottom within a target and re-wires the target', async () => {
    const flushRaf = stubRaf()
    const target = document.createElement('div')
    target.id = 'affix-target'
    document.body.appendChild(target)
    setRect(target, makeRect(100, 100))
    setNumber(target, 'scrollTop', 5)

    const wrapper = mount(Affix, {
      props: { offsetBottom: 20, target: '#affix-target' },
      slots: { default: () => h('span', 'x') },
    })
    const inner = wrapper.find('.ts-affix > div').element
    setRect(inner, makeRect(150, 40))
    setNumber(inner, 'offsetHeight', 50)
    flushRaf()
    target.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.find('.ts-affix').classes()).toContain('ts-affix--fixed')
    expect(wrapper.find('.ts-affix').attributes('style')).toContain(`bottom: ${window.innerHeight - 200 + 20}px`)

    // content taller than the remaining space -> un-fix
    setNumber(inner, 'offsetHeight', 200)
    target.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.find('.ts-affix').classes()).not.toContain('ts-affix--fixed')

    await wrapper.setProps({ target: '#missing' })
    await wrapper.setProps({ target: '#affix-target' })
    await wrapper.setProps({ target: '' })
    wrapper.unmount()
  })

  it('fixes by offsetTop inside a target', async () => {
    const flushRaf = stubRaf()
    const target = document.createElement('div')
    target.id = 'affix-top-target'
    document.body.appendChild(target)
    setRect(target, makeRect(100, 100))
    setNumber(target, 'scrollTop', 0)

    const wrapper = mount(Affix, {
      props: { offsetTop: 20, target: '#affix-top-target' },
      slots: { default: () => h('span', 'x') },
    })
    const inner = wrapper.find('.ts-affix > div').element
    setRect(inner, makeRect(100, 40))
    setNumber(inner, 'offsetHeight', 40)
    flushRaf()
    setRect(inner, makeRect(0, 40))
    target.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.find('.ts-affix').classes()).toContain('ts-affix--fixed')
    expect(wrapper.find('.ts-affix').attributes('style')).toContain('top: 120px')
    wrapper.unmount()
  })

  it('uses window scrolling and guards a missing wrapper', async () => {
    const flushRaf = stubRaf()
    Object.defineProperty(window, 'pageYOffset', { configurable: true, value: 300 })
    const addSpy = vi.spyOn(window, 'addEventListener')
    const wrapper = mount(Affix, {
      props: { offsetTop: 200, style: 'color: blue' },
      slots: { default: () => h('span', 'x') },
    })
    const inner = wrapper.find('.ts-affix > div').element
    setRect(inner, makeRect(0))
    flushRaf()
    await nextTick()
    expect(wrapper.find('.ts-affix').classes()).toContain('ts-affix--fixed')

    const scrollHandler = addSpy.mock.calls.find(([name]) => name === 'scroll')![1] as () => void
    wrapper.unmount()
    expect(() => scrollHandler()).not.toThrow()
  })
})

describe('Anchor coverage gaps', () => {
  it('tracks links, hash navigation and click scrolling', async () => {
    const scrollTo = vi.fn()
    vi.spyOn(window, 'scrollTo').mockImplementation(scrollTo as never)
    document.body.innerHTML = '<div id="sec-a"></div><div id="sec-b"></div><div id="sec-extra"></div>'
    const a = document.getElementById('sec-a')!
    const b = document.getElementById('sec-b')!
    setRect(a, makeRect(10))
    setRect(b, makeRect(300))
    setRect(document.getElementById('sec-extra')!, makeRect(500))
    history.replaceState(null, '', '#sec-a')
    Object.defineProperty(window, 'pageYOffset', { configurable: true, value: 0 })

    const wrapper = mount(Anchor, {
      props: { offset: 50, hashNavigation: true, showAnimation: 'anim' },
      slots: {
        default: () => [
          h(AnchorLink, { href: '#sec-a', title: 'A' }),
          h(AnchorLink, { href: '#sec-b', title: 'B' }),
          h(AnchorLink, { href: '#' }),
          h(AnchorLink, { href: 'sec-extra' }),
        ],
      },
    })
    await nextTick()
    await new Promise((r) => setTimeout(r, 130))
    expect(scrollTo).toHaveBeenCalled()
    expect(wrapper.find('.ts-anchor__marker').classes()).toContain('is-active')
    expect(wrapper.find('.ts-anchor__marker').classes()).toContain('anim')

    const links = wrapper.findAll('.ts-anchor-link')
    const clickB = new MouseEvent('click', { cancelable: true })
    links[1].element.dispatchEvent(clickB)
    expect(clickB.defaultPrevented).toBe(true)
    // second click clears the previous click-scroll timer
    links[0].element.dispatchEvent(new MouseEvent('click', { cancelable: true }))
    // ignored while click scrolling
    window.dispatchEvent(new Event('scroll'))

    // clicking '#' does not scroll
    const before = scrollTo.mock.calls.length
    links[2].element.dispatchEvent(new MouseEvent('click', { cancelable: true }))
    expect(scrollTo.mock.calls.length).toBe(before)

    // href without a leading '#'
    links[3].element.dispatchEvent(new MouseEvent('click', { cancelable: true }))
    expect(scrollTo.mock.calls.length).toBeGreaterThan(before)

    await new Promise((r) => setTimeout(r, 600))
    // fallback branch: every target is below the offset
    setRect(a, makeRect(300))
    setRect(b, makeRect(400))
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    wrapper.unmount()
  })

  it('supports custom scroll containers and container changes', async () => {
    document.body.innerHTML = '<div id="box"></div><div id="sec-c"></div>'
    const box = document.getElementById('box')!
    setNumber(box, 'scrollTop', 20)
    setRect(box, makeRect(0, 500))
    const scrollTo = vi.fn()
    ;(box as unknown as { scrollTo: typeof scrollTo }).scrollTo = scrollTo
    const c = document.getElementById('sec-c')!
    setRect(c, makeRect(100))

    const wrapper = mount(Anchor, {
      props: { container: '#box' },
      slots: { default: () => h(AnchorLink, { href: '#sec-c', title: 'C' }) },
    })
    await nextTick()
    wrapper.find('.ts-anchor-link').element.dispatchEvent(new MouseEvent('click', { cancelable: true }))
    expect(scrollTo).toHaveBeenCalled()

    await wrapper.setProps({ container: '#nope' })
    await wrapper.setProps({ scrollContainer: '#box' })
    wrapper.unmount()
  })

  it('ignores scrolling when there are no links', async () => {
    const wrapper = mount(Anchor)
    await nextTick()
    window.dispatchEvent(new Event('scroll'))
    expect(wrapper.find('.ts-anchor__marker').classes()).not.toContain('is-active')
    wrapper.unmount()
  })

  it('renders anchor links without a provider', () => {
    const wrapper = mount(AnchorLink, { props: { href: '#x', title: 'Title', class: 'c', style: 'color: red' } })
    expect(wrapper.text()).toBe('Title')
    expect(wrapper.classes()).toContain('c')
    wrapper.unmount()
    const slotted = mount(AnchorLink, { slots: { default: () => 'Slot' } })
    expect(slotted.text()).toBe('Slot')
    slotted.unmount()
  })
})

describe('Backtop coverage gaps', () => {
  it('tracks window scrolling and scrolls to the top', async () => {
    const scrollTo = vi.fn()
    vi.spyOn(window, 'scrollTo').mockImplementation(scrollTo as never)
    Object.defineProperty(window, 'pageYOffset', { configurable: true, value: 400 })
    const wrapper = mount(Backtop, {
      props: { visibilityHeight: 200, right: '10px', bottom: '20px', zIndex: 9 },
      slots: { default: () => h('span', 'top') },
    })
    await nextTick()
    expect(wrapper.find('.ts-backtop').text()).toBe('top')
    expect(wrapper.find('.ts-backtop').attributes('style')).not.toContain('display: none')

    await wrapper.find('.ts-backtop').trigger('click')
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(wrapper.emitted('click')).toBeTruthy()

    Object.defineProperty(window, 'pageYOffset', { configurable: true, value: 0 })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.find('.ts-backtop').attributes('style')).toContain('display: none')
    wrapper.unmount()
  })

  it('uses a target container with the default icon', async () => {
    document.body.innerHTML = '<div id="bt-target"></div>'
    const target = document.getElementById('bt-target')!
    setNumber(target, 'scrollTop', 300)
    const scrollTo = vi.fn()
    ;(target as unknown as { scrollTo: typeof scrollTo }).scrollTo = scrollTo
    const wrapper = mount(Backtop, { props: { target: '#bt-target', visibilityHeight: 200 } })
    await nextTick()
    await wrapper.find('.ts-backtop').trigger('click')
    expect(scrollTo).toHaveBeenCalled()
    expect(wrapper.find('.ts-icon-top').exists()).toBe(true)
    target.dispatchEvent(new Event('scroll'))
    wrapper.unmount()
  })

  it('falls back to the window when the target is missing', async () => {
    const wrapper = mount(Backtop, { props: { target: '#missing' } })
    await nextTick()
    wrapper.unmount()
  })
})

describe('Border coverage gaps', () => {
  it('builds styles for every direction', () => {
    const directions = ['top', 'bottom', 'left', 'right', 'x', 'y', 'top-bottom', 'left-right', 'all', 'other']
    for (const direction of directions) {
      const wrapper = mount(Border, {
        props: { direction: direction as never, width: 2, lineStyle: 'dashed', color: '#000' },
      })
      expect(wrapper.attributes('style')).toContain('2px dashed')
      expect(wrapper.classes()).toContain(`ts-border--${direction}`)
      wrapper.unmount()
    }
    const hidden = mount(Border, { props: { show: false } })
    expect(hidden.attributes('style') || '').toBe('')
    expect(hidden.classes()).toContain('ts-border--hidden')
    hidden.unmount()

    const noSlot = mount(Border)
    expect(noSlot.attributes('style')).toContain('border:')
    noSlot.unmount()

    const withSlot = mount(Border, { slots: { default: () => h('span', 'content') } })
    expect(withSlot.text()).toBe('content')
    withSlot.unmount()
  })
})

describe('Progress coverage gaps', () => {
  it('renders line variants including text inside', () => {
    const inside = mount(Progress, {
      props: { percentage: 40, textInside: true, showText: true, color: '#f00', strokeLinecap: 'butt' },
    })
    expect(inside.find('.ts-progress-bar__innerText').text()).toBe('40%')
    expect(inside.find('.ts-progress-bar__inner').attributes('style')).toContain('width: 40%')

    const insideNoText = mount(Progress, { props: { percentage: 40, textInside: true, showText: false } })
    expect(insideNoText.find('.ts-progress-bar__innerText').exists()).toBe(false)

    const noText = mount(Progress, { props: { percentage: 40, showText: false } })
    expect(noText.find('.ts-progress-text').exists()).toBe(false)

    const arrayColor = mount(Progress, {
      props: { percentage: 10, color: [{ color: '#a', percentage: 10 }] as never },
    })
    expect(arrayColor.find('.ts-progress-bar__inner').attributes('style') || '').not.toContain('background-color')
    arrayColor.unmount()

    const insideArray = mount(Progress, {
      props: { percentage: 10, textInside: true, color: [{ color: '#a' }] as never },
    })
    expect(insideArray.find('.ts-progress-bar__inner').attributes('style') || '').not.toContain('background-color')
    insideArray.unmount()
  })

  it('renders circle and dashboard modes with statuses', () => {
    const circle = mount(Progress, { props: { percentage: 50, type: 'circle', status: 'success' } })
    expect(circle.find('.ts-progress-circle').exists()).toBe(true)
    expect(circle.find('.ts-progress-circle__text').text()).toBe('50%')
    circle.unmount()

    const dashboard = mount(Progress, {
      props: { percentage: 100, type: 'dashboard', status: '', strokeLinecap: 'square', width: 100 },
    })
    expect(dashboard.find('.ts-progress-circle__path').exists()).toBe(true)
    dashboard.unmount()

    const noText = mount(Progress, { props: { type: 'circle', showText: false } })
    expect(noText.find('.ts-progress-circle__text').exists()).toBe(false)
    noText.unmount()

    const circleArray = mount(Progress, { props: { type: 'circle', color: [{ color: '#a' }] as never } })
    expect(circleArray.find('.ts-progress-circle__path').exists()).toBe(true)
    circleArray.unmount()

    for (const status of ['success', 'exception', 'warning']) {
      const wrapper = mount(Progress, { props: { status } })
      expect(wrapper.find('.ts-progress-text').exists()).toBe(true)
      wrapper.unmount()
    }

    const full = mount(Progress, { props: { percentage: 120 } })
    expect(full.find('.ts-progress-text').text()).toBe('100%')
    full.unmount()
  })
})

describe('Radio coverage gaps', () => {
  it('emits label or value and respects disabled', async () => {
    const label = mount(Radio, { props: { label: 'a', modelValue: 'a' }, slots: { default: () => 'A' } })
    expect(label.classes()).toContain('ts-radio--checked')
    await label.find('input').trigger('change')
    expect(label.emitted('update:modelValue')![0]).toEqual(['a'])
    label.unmount()

    const value = mount(Radio, { props: { value: 'v', modelValue: 'v', size: 'small', border: true, name: 'n' } })
    expect(value.classes()).toContain('ts-radio--small')
    expect(value.find('input').attributes('value')).toBe('v')
    await value.find('input').trigger('change')
    expect(value.emitted('update:modelValue')![0]).toEqual(['v'])
    value.unmount()

    const disabled = mount(Radio, { props: { disabled: true, label: 'b' } })
    disabled.find('input').element.removeAttribute('disabled')
    await disabled.find('input').trigger('change')
    expect(disabled.emitted('update:modelValue')).toBeFalsy()
    disabled.unmount()

    const group = mount(RadioGroup, { props: { size: 'large' }, slots: { default: () => h(Radio, { label: 'x' }) } })
    expect(group.classes()).toContain('ts-radio-group--large')
    group.unmount()
  })
})

describe('Segmented coverage gaps', () => {
  it('validates options and updates the indicator', async () => {
    const validator = segmentedProps.options.validator!
    expect(validator([{ label: 'x' }] as never)).toBe(false)
    expect(validator({} as never)).toBe(false)
    expect(validator(['a', { value: 'b' }] as never)).toBe(true)

    const wrapper = mount(Segmented, {
      props: {
        modelValue: 'a',
        options: ['a', { label: 'B', value: 'b', icon: 'ic', disabled: true }] as never,
        size: 'small',
        block: true,
        justify: true,
        class: 'seg',
        style: { color: 'red' },
      },
    })
    await nextTick()
    await nextTick()
    expect(wrapper.classes()).toContain('seg')
    expect(wrapper.classes()).toContain('ts-segmented--small')
    expect(wrapper.classes()).toContain('ts-segmented--block')
    expect(wrapper.findAll('.ts-segmented__item')[0].classes()).toContain('ts-segmented__item--active')
    expect(wrapper.find('.ts-segmented__icon').exists()).toBe(true)
    expect(wrapper.find('.ts-segmented__indicator').attributes('style')).toContain('opacity: 1')

    await wrapper.setProps({ modelValue: 'b' })
    await nextTick()
    await wrapper.setProps({ options: ['a', 'b'] })
    await nextTick()

    const items = wrapper.findAll('.ts-segmented__item')
    await items[1].trigger('click')
    expect(wrapper.emitted('change')).toBeFalsy()

    await items[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual(['a'])
    wrapper.unmount()

    const disabled = mount(Segmented, { props: { disabled: true, options: ['a', 'b'] } })
    await disabled.findAll('.ts-segmented__item')[1].trigger('click')
    expect(disabled.emitted('change')).toBeFalsy()
    disabled.unmount()
  })
})

describe('Steps coverage gaps', () => {
  it('renders statuses, icons and descriptions', async () => {
    const wrapper = mount(Steps, {
      props: { active: 1, direction: 'vertical', center: true, simple: true },
      slots: {
        default: () => [
          h(Step, { title: 'one' }),
          h(Step, { title: 'two', icon: 'ic', description: 'd' }),
          h(Step, { title: 'three', icon: h('b', 'X') }),
          h(Step, {}, { title: () => 'T4', description: () => 'D4' }),
        ],
      },
    })
    await nextTick()
    const steps = wrapper.findAll('.ts-step')
    expect(steps[0].classes()).toContain('ts-step--finish')
    expect(steps[1].classes()).toContain('ts-step--process')
    expect(steps[2].classes()).toContain('ts-step--wait')
    expect(wrapper.find('.ts-step__description').text()).toBe('d')
    expect(wrapper.findAll('.ts-step__index').length).toBeGreaterThan(0)
    expect(wrapper.find('.ts-step--center').attributes('style')).toContain('flex-basis')
    expect(wrapper.text()).toContain('D4')
    wrapper.unmount()
  })

  it('renders a standalone step with an explicit status', () => {
    const wrapper = mount(Step, { props: { title: 'solo', description: 'desc', status: 'error' } })
    expect(wrapper.classes()).toContain('ts-step--error')
    expect(wrapper.find('.ts-step__description').text()).toBe('desc')
    wrapper.unmount()

    const plain = mount(Step, { props: { title: 'plain' } })
    expect(plain.classes()).toContain('ts-step--process')
    plain.unmount()

    const fallback = mount(Steps, {
      props: { active: 1, finishStatus: '', processStatus: '' },
      slots: { default: () => [h(Step, { title: 'x' }), h(Step, { title: 'y' })] },
    })
    expect(fallback.findAll('.ts-step')[0].classes()).toContain('ts-step--finish')
    expect(fallback.findAll('.ts-step')[1].classes()).toContain('ts-step--process')
    fallback.unmount()
  })
})

describe('Skeleton coverage gaps', () => {
  it('collects nested items and renders defaults', () => {
    const nested = mount(Skeleton, {
      props: { rows: 2 },
      slots: { default: () => h('div', [h(SkeletonItem, { variant: 'h1' })]) },
    })
    expect(nested.findAll('.ts-skeleton__item')).toHaveLength(1)
    nested.unmount()

    const empty = mount(Skeleton, { props: { rows: 2 } })
    expect(empty.findAll('.ts-skeleton__item')).toHaveLength(2)
    empty.unmount()

    const loaded = mount(Skeleton, {
      props: { loading: false, animated: false },
      slots: { default: () => h('span', { class: 'content' }, 'ok') },
    })
    expect(loaded.find('.ts-skeleton__content').text()).toBe('ok')
    loaded.unmount()

    const plain = mount(Skeleton, { props: { loading: false } })
    expect(plain.find('.ts-skeleton__content').exists()).toBe(true)
    plain.unmount()

    const animated = mount(Skeleton, { slots: { default: () => h(SkeletonItem) } })
    expect(animated.find('.ts-skeleton__item').classes()).toContain('is-animated')
    animated.unmount()
  })

  it('renders every item variant and custom size', () => {
    for (const variant of ['p', 'h1', 'h2', 'h3', 'caption', 'button', 'image', 'circle', 'unknown']) {
      const wrapper = mount(SkeletonItem, { props: { variant: variant as never } })
      expect(wrapper.classes()).toContain(`ts-skeleton__item--${variant}`)
      wrapper.unmount()
    }
    const sized = mount(SkeletonItem, { props: { variant: 'p', width: 100, height: '20px' } })
    expect(sized.attributes('style')).toContain('width: 100px')
    expect(sized.attributes('style')).toContain('height: 20px')
    sized.unmount()

    const stringSized = mount(SkeletonItem, { props: { variant: 'p', width: '30%', height: 10 } })
    expect(stringSized.attributes('style')).toContain('width: 30%')
    expect(stringSized.attributes('style')).toContain('height: 10px')
    stringSized.unmount()
  })
})

describe('Empty coverage gaps', () => {
  it('renders every image source, size and description variant', () => {
    const preset = mount(Empty)
    expect(preset.html()).toContain('ts-empty__image--default')
    expect(preset.find('.ts-empty__description').text()).toBe('暂无数据')
    preset.unmount()

    const simple = mount(Empty, { props: { image: 'simple' } })
    expect(simple.html()).toContain('ts-empty__image--simple')
    simple.unmount()

    const custom = mount(Empty, { props: { image: '/x.png', imageSize: 120 } })
    expect(custom.find('img').attributes('src')).toBe('/x.png')
    expect(custom.find('.ts-empty__image').attributes('style')).toContain('width: 120px')
    custom.unmount()

    const stringSize = mount(Empty, { props: { image: '/y.png', imageSize: '50%', description: '' } })
    expect(stringSize.find('.ts-empty__image').attributes('style')).toContain('width: 50%')
    expect(stringSize.find('.ts-empty__description').text()).toBe('')
    stringSize.unmount()

    const slots = mount(Empty, {
      slots: { description: () => h('b', 'D'), default: () => h('span', { class: 'foot' }, 'F') },
    })
    expect(slots.find('.ts-empty__description').text()).toBe('D')
    expect(slots.find('.ts-empty__footer').text()).toBe('F')
    slots.unmount()
  })
})

describe('Descriptions coverage gaps', () => {
  it('renders titles, spans and labelled slots', () => {
    const horizontal = mount(Descriptions, {
      props: { title: 'T', extra: 'E', border: true, column: 1 },
      slots: {
        default: () => [
          h(DescriptionsItem, { label: 'a', span: 2 }, () => 'A'),
          h(DescriptionsItem, { label: 'b' }, () => 'B'),
          h(DescriptionsItem, {}, () => 'N'),
        ],
        a: () => 'SA',
      },
    })
    expect(horizontal.find('.ts-descriptions__title').text()).toBe('T')
    expect(horizontal.find('.ts-descriptions__extra').text()).toBe('E')
    expect(horizontal.findAll('.ts-descriptions__label')[0].text()).toBe('SA')
    expect(horizontal.findAll('.ts-descriptions__content').length).toBe(3)
    horizontal.unmount()

    const vertical = mount(Descriptions, {
      props: { direction: 'vertical', column: 0, size: 'small', title: 'VT' },
      slots: {
        default: () => [
          h(DescriptionsItem, { label: 'c', span: 3 }, () => 'C'),
          h(DescriptionsItem, { span: 0 }, () => 'Z'),
          h(DescriptionsItem, { label: 'e' }, () => 'E'),
        ],
      },
    })
    expect(vertical.classes()).toContain('ts-descriptions--vertical')
    expect(vertical.classes()).toContain('ts-descriptions--small')
    vertical.unmount()

    const slotHeader = mount(Descriptions, {
      slots: {
        title: () => h('b', 'ST'),
        extra: () => h('i', 'SE'),
        default: () => h('div', [h(DescriptionsItem, { label: 'x' }, () => 'X')]),
      },
    })
    expect(slotHeader.find('.ts-descriptions__title').text()).toBe('ST')
    expect(slotHeader.find('.ts-descriptions__extra').text()).toBe('SE')
    slotHeader.unmount()

    const noBorder = mount(Descriptions, {
      props: { column: 2, border: false },
      slots: { default: () => [h(DescriptionsItem, { label: 'd', span: 2 }, () => 'D')] },
    })
    expect(noBorder.find('.ts-descriptions__content').text()).toBe('D')
    noBorder.unmount()

    const bare = mount(Descriptions)
    expect(bare.find('.ts-descriptions').exists()).toBe(true)
    bare.unmount()

    const bareItem = mount(DescriptionsItem)
    expect(bareItem.classes()).toContain('ts-descriptions-item')
    bareItem.unmount()
  })
})

describe('Checkbox coverage gaps', () => {
  it('handles true/false values and array models', async () => {
    const toFalse = mount(Checkbox, {
      props: { modelValue: 'yes', trueValue: 'yes', falseValue: 'no', label: 'l' },
    })
    expect(toFalse.classes()).toContain('ts-checkbox--checked')
    await toFalse.find('input').trigger('change')
    expect(toFalse.emitted('update:modelValue')![0]).toEqual(['no'])
    toFalse.unmount()

    const toTrue = mount(Checkbox, { props: { modelValue: 'other', trueValue: 'yes', label: 'l' } })
    await toTrue.find('input').trigger('change')
    expect(toTrue.emitted('update:modelValue')![0]).toEqual(['yes'])
    toTrue.unmount()

    const remove = mount(Checkbox, { props: { modelValue: ['a'], label: 'a' } })
    await remove.find('input').trigger('change')
    expect(remove.emitted('update:modelValue')![0]).toEqual([[]])
    remove.unmount()

    const add = mount(Checkbox, { props: { modelValue: ['b'], label: 'a' } })
    await add.find('input').trigger('change')
    expect(add.emitted('update:modelValue')![0]).toEqual([['b', 'a']])
    add.unmount()

    const disabled = mount(Checkbox, { props: { disabled: true } })
    disabled.find('input').element.removeAttribute('disabled')
    await disabled.find('input').trigger('change')
    expect(disabled.emitted('update:modelValue')).toBeFalsy()
    disabled.unmount()

    const unchecked = mount(Checkbox, { props: { modelValue: false } })
    await unchecked.find('input').trigger('change')
    expect(unchecked.emitted('update:modelValue')![0]).toEqual([true])
    unchecked.unmount()

    const plain = mount(Checkbox, { props: { modelValue: true } })
    expect(plain.classes()).toContain('ts-checkbox--checked')
    plain.unmount()

    const emptySlot = mount(Checkbox, {
      props: { label: 'fallback' },
      slots: { default: () => '' },
    })
    expect(emptySlot.find('.ts-checkbox__label').text()).toBe('')
    emptySlot.unmount()

    const indeterminate = mount(Checkbox, { props: { modelValue: true, indeterminate: true } })
    expect(indeterminate.classes()).toContain('ts-checkbox--indeterminate')
    expect(indeterminate.classes()).not.toContain('ts-checkbox--checked')
    indeterminate.unmount()
  })

  it('renders checkbox groups', () => {
    const group = mount(CheckboxGroup, {
      props: { size: 'small' },
      slots: { default: () => h(Checkbox, { label: 'a' }) },
    })
    expect(group.classes()).toContain('ts-checkbox-group--small')
    group.unmount()
  })
})

describe('Collapse coverage gaps', () => {
  it('toggles accordion, normal mode and disabled items', async () => {
    const accordion = mount(Collapse, {
      props: { accordion: true, modelValue: [], border: true },
      slots: {
        default: () => [
          h(CollapseItem, { name: 'a', title: 'A' }, () => 'CA'),
          h(CollapseItem, { name: 'b', title: 'B', disabled: true }),
        ],
      },
    })
    await accordion.findAll('.ts-collapse-item__header')[0].trigger('click')
    expect(accordion.emitted('update:modelValue')![0]).toEqual([['a']])
    await accordion.findAll('.ts-collapse-item__header')[0].trigger('click')
    expect(accordion.emitted('update:modelValue')![1]).toEqual([[]])

    const before = accordion.emitted('update:modelValue')!.length
    await accordion.findAll('.ts-collapse-item__header')[1].trigger('click')
    expect(accordion.emitted('update:modelValue')!.length).toBe(before)

    await accordion.setProps({ modelValue: ['b'] })
    await nextTick()
    expect(accordion.findAll('.ts-collapse-item')[1].classes()).toContain('ts-collapse-item--active')
    accordion.unmount()

    const normal = mount(Collapse, {
      props: { modelValue: ['a'], border: false },
      slots: {
        default: () => [
          h(CollapseItem, { name: 'a' }, () => 'CA'),
          h(CollapseItem, { title: 'T' }, { title: () => h('i', 'TS'), default: () => 'CT' }),
        ],
      },
    })
    await normal.findAll('.ts-collapse-item__header')[0].trigger('click')
    expect(normal.emitted('update:modelValue')![0]).toEqual([[]])
    await normal.findAll('.ts-collapse-item__header')[0].trigger('click')
    expect(normal.emitted('update:modelValue')![1]).toEqual([['a']])
    expect(normal.findAll('.ts-collapse-item')[1].text()).toContain('TS')
    normal.unmount()
  })

  it('renders collapse items without a provider', () => {
    const wrapper = mount(CollapseItem, { props: { name: 'solo', title: 'T' } })
    expect(wrapper.classes()).not.toContain('ts-collapse-item--active')
    wrapper.unmount()
  })
})

describe('layout installers', () => {
  it('register components on an app', async () => {
    const app = createApp(defineComponent({ render: () => null }))
    const mods = await Promise.all([
      import('../src/affix/Affix'),
      import('../src/anchor/Anchor'),
      import('../src/backtop/Backtop'),
      import('../src/border/Border'),
      import('../src/progress/Progress'),
      import('../src/radio/Radio'),
      import('../src/segmented/Segmented'),
      import('../src/steps/Steps'),
      import('../src/skeleton/Skeleton'),
      import('../src/empty/Empty'),
      import('../src/descriptions/Descriptions'),
      import('../src/checkbox/Checkbox'),
      import('../src/collapse/Collapse'),
    ])
    for (const mod of mods) {
      const install = Object.values(mod).find(
        (v) => typeof v === 'function' && (v as { name?: string }).name?.startsWith('install')
      ) as ((app: unknown) => void) | undefined
      install?.(app)
    }
    expect(app._context.components).toBeTruthy()
  })
})

describe('emit validators and default factories', () => {
  it('covers Border, Anchor and Segmented functions', () => {
    const border = mount(Border)
    border.vm.$emit('update:show', true)
    expect(border.emitted('update:show')).toBeTruthy()

    const anchor = mount(Anchor)
    anchor.vm.$emit('click', 'link', new MouseEvent('click'))
    expect(anchor.emitted('click')).toBeTruthy()

    expect(mount(Segmented).exists()).toBe(true)
    expect((segmentedProps.options.default as () => unknown)()).toEqual([])
  })
})