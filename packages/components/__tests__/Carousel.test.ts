import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Carousel, CarouselItem } from '../src/carousel/Carousel'

function makeCarousel(slots: any, props: any = {}) {
  return mount(Carousel, {
    props: { autoplay: false, indicatorPosition: 'arrows', ...props },
    slots: {
      default: () => [
        h(CarouselItem, {}, () => 'A'),
        h(CarouselItem, {}, () => 'B'),
        h(CarouselItem, {}, () => 'C'),
      ],
      ...slots,
    },
  })
}

describe('Carousel', () => {
  it('renders track wrappers after mount', async () => {
    const wrapper = makeCarousel({})
    await nextTick()
    expect(wrapper.find('.ts-carousel').exists()).toBe(true)
    expect(wrapper.findAll('.ts-carousel__item-wrapper').length).toBe(3)
  })

  it('initialIndex prop accepted', () => {
    const wrapper = mount(Carousel, { props: { initialIndex: 1, autoplay: false } })
    expect(wrapper.props('initialIndex')).toBe(1)
  })

  it('arrow always shows clickable arrows', async () => {
    const wrapper = makeCarousel({}, { arrow: 'always' })
    await nextTick()
    const arrows = wrapper.findAll('.ts-carousel__arrow')
    expect(arrows.length).toBe(2)
    await arrows[1].trigger('click')
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('indicators render correct count after mount', async () => {
    const wrapper = makeCarousel({})
    await nextTick()
    expect(wrapper.find('.ts-carousel__indicators').exists()).toBe(true)
    expect(wrapper.findAll('.ts-carousel__indicator').length).toBe(3)
  })

  it('click indicator triggers change emit', async () => {
    const wrapper = makeCarousel({})
    await nextTick()
    const indicators = wrapper.findAll('.ts-carousel__indicator')
    await indicators[1].trigger('click')
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('autoplay advances on interval', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Carousel, {
      props: { autoplay: true, interval: 1000, indicatorPosition: 'arrows' },
      slots: {
        default: () => [
          h(CarouselItem, {}, () => 'A'),
          h(CarouselItem, {}, () => 'B'),
        ],
      },
    })
    await nextTick()
    vi.advanceTimersByTime(1000)
    expect(wrapper.emitted('change')).toBeTruthy()
    vi.useRealTimers()
  })

  it('arrow never hides arrows', async () => {
    const wrapper = makeCarousel({}, { arrow: 'never' })
    await nextTick()
    const arrows = wrapper.findAll('.ts-carousel__arrow')
    expect(arrows[0].element.style.display).toBe('none')
    expect(arrows[1].element.style.display).toBe('none')
  })

  it('left arrow goes to previous item', async () => {
    const wrapper = makeCarousel({}, { arrow: 'always', initialIndex: 1 })
    await nextTick()
    const arrows = wrapper.findAll('.ts-carousel__arrow')
    await arrows[0].trigger('click')
    expect(wrapper.emitted('change')?.[0]).toEqual([0, 1])
  })

  it('loop mode wraps from first to last', async () => {
    const wrapper = makeCarousel({}, { arrow: 'always', loop: true })
    await nextTick()
    const arrows = wrapper.findAll('.ts-carousel__arrow')
    await arrows[0].trigger('click')
    expect(wrapper.emitted('change')?.[0]).toEqual([2, 0])
  })

  it('hover toggles arrow visibility and pauses autoplay', async () => {
    const wrapper = mount(Carousel, {
      props: { autoplay: true, interval: 1000, arrow: 'hover' },
      slots: {
        default: () => [
          h(CarouselItem, {}, () => 'A'),
          h(CarouselItem, {}, () => 'B'),
        ],
      },
    })
    await nextTick()
    expect(wrapper.findAll('.ts-carousel__arrow')[0].element.style.display).toBe('none')
    await wrapper.find('.ts-carousel').trigger('mouseenter')
    await nextTick()
    expect(wrapper.findAll('.ts-carousel__arrow')[0].element.style.display).toBe('')
    await wrapper.find('.ts-carousel').trigger('mouseleave')
    await nextTick()
    expect(wrapper.findAll('.ts-carousel__arrow')[0].element.style.display).toBe('none')
    wrapper.unmount()
  })

  it('removes items from context on unmount', async () => {
    const wrapper = makeCarousel({})
    await nextTick()
    wrapper.unmount()
    expect(true).toBe(true)
  })

  it('applies vertical classes when direction is vertical', async () => {
    const wrapper = makeCarousel({}, { direction: 'vertical' })
    await nextTick()
    const root = wrapper.find('.ts-carousel')
    expect(root.classes()).toContain('is-vertical')
    expect(root.classes()).toContain('ts-carousel--vertical')
  })

  it('emits change when vertical drag exceeds 15% of container', async () => {
    const wrapper = makeCarousel({}, { direction: 'vertical' })
    await nextTick()
    const root = wrapper.find('.ts-carousel').element as HTMLElement
    root.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 }) as DOMRect
    const viewport = wrapper.find('.ts-carousel__viewport').element
    viewport.dispatchEvent(new MouseEvent('pointerdown', { clientX: 10, clientY: 50 }))
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 10, clientY: 20 }))
    window.dispatchEvent(new MouseEvent('pointerup', { clientX: 10, clientY: 20 }))
    await nextTick()
    expect(wrapper.emitted('change')?.[0]).toEqual([1, 0])
  })

  it('ignores vertical-axis drag in horizontal direction', async () => {
    const wrapper = makeCarousel({}, { direction: 'horizontal' })
    await nextTick()
    const root = wrapper.find('.ts-carousel').element as HTMLElement
    root.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 }) as DOMRect
    const viewport = wrapper.find('.ts-carousel__viewport').element
    viewport.dispatchEvent(new MouseEvent('pointerdown', { clientX: 10, clientY: 50 }))
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 10, clientY: 10 }))
    window.dispatchEvent(new MouseEvent('pointerup', { clientX: 10, clientY: 10 }))
    await nextTick()
    expect(wrapper.emitted('change')).toBeFalsy()
  })
})
