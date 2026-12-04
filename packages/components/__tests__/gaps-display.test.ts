import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Image } from '../src/image/Image'
import { PageHeader } from '../src/page-header/PageHeader'
import { Timeline, TimelineItem } from '../src/timeline/Timeline'
import { Carousel, CarouselItem } from '../src/carousel/Carousel'
import { Typography, Text, Title, Paragraph, TypographyLink } from '../src/typography/Typography'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('Image gaps', () => {
  it('applies numeric width and height and falls back on missing src', async () => {
    const wrapper = mount(Image, {
      props: { width: 120, height: 80, src: '', alt: 'a', fit: 'contain' },
    })
    expect(wrapper.attributes('style')).toContain('width: 120px')
    expect(wrapper.attributes('style')).toContain('height: 80px')
    await nextTick()
    expect(wrapper.find('.ts-image__error').exists()).toBe(true)
    await wrapper.find('.ts-image__error').trigger('click')
    expect(wrapper.emitted('show')).toBeFalsy()
  })

  it('supports string dimensions', () => {
    const wrapper = mount(Image, { props: { width: '50%', height: '50%', src: '/a.png' } })
    expect(wrapper.attributes('style')).toContain('width: 50%')
    expect(wrapper.attributes('style')).toContain('height: 50%')
  })

  it('supports placeholder and error slots', async () => {
    const loading = mount(Image, {
      slots: { placeholder: () => h('span', 'loading-slot') },
    })
    expect(loading.find('.ts-image__placeholder').text()).toBe('loading-slot')
    const error = mount(Image, {
      props: { src: '/a.png' },
      slots: { error: () => h('span', 'error-slot') },
    })
    await error.find('img').trigger('error')
    expect(error.find('.ts-image__error').text()).toBe('error-slot')
  })

  it('resets state when src changes', async () => {
    const wrapper = mount(Image, { props: { src: '/a.png' } })
    await wrapper.find('img').trigger('load')
    expect(wrapper.emitted('load')).toBeTruthy()
    await wrapper.setProps({ src: '/b.png' })
    await nextTick()
    expect(wrapper.find('.ts-image__placeholder').exists()).toBe(true)
    await wrapper.find('img').trigger('error')
    expect(wrapper.emitted('error')).toBeTruthy()
  })

  it('opens preview from src and navigates with wrap-around', async () => {
    const wrapper = mount(Image, { props: { src: '/only.png', teleported: false } })
    await wrapper.find('img').trigger('load')
    await wrapper.find('img').trigger('click')
    expect(wrapper.emitted('show')).toBeTruthy()
    expect(wrapper.find('.ts-image-preview').exists()).toBe(true)
    // 单张图片不渲染左右箭头
    expect(wrapper.find('.ts-image-preview__arrow').exists()).toBe(false)

    await wrapper.setProps({ previewSrcList: ['/1.png', '/2.png'], initialIndex: 3 })
    await wrapper.find('img').trigger('click')
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('1 / 2')
    await wrapper.find('.ts-image-preview__arrow--prev').trigger('click')
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('2 / 2')
    await wrapper.find('.ts-image-preview__arrow--next').trigger('click')
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('1 / 2')
    // 非边界分支：index 1 -> 0 与 index 0 -> 1
    await wrapper.find('.ts-image-preview__arrow--prev').trigger('click')
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('2 / 2')
    await wrapper.find('.ts-image-preview__arrow--prev').trigger('click')
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('1 / 2')
    await wrapper.find('.ts-image-preview__arrow--next').trigger('click')
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('2 / 2')
  })

  it('respects hideOnClickModal and close button', async () => {
    const wrapper = mount(Image, { props: { src: '/a.png', hideOnClickModal: false, teleported: false } })
    await wrapper.find('img').trigger('load')
    await wrapper.find('img').trigger('click')
    await wrapper.find('.ts-image-preview__mask').trigger('click')
    expect(wrapper.find('.ts-image-preview').exists()).toBe(true)
    await wrapper.setProps({ hideOnClickModal: true })
    await wrapper.find('.ts-image-preview__mask').trigger('click')
    expect(wrapper.find('.ts-image-preview').exists()).toBe(false)
    await wrapper.find('img').trigger('click')
    await wrapper.find('.ts-image-preview__close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
    expect(wrapper.find('.ts-image-preview').exists()).toBe(false)
  })

  it('never opens preview when no sources exist', async () => {
    const wrapper = mount(Image, { props: { src: '' } })
    await wrapper.find('.ts-image').trigger('click')
    expect(wrapper.emitted('show')).toBeFalsy()
  })
})

describe('PageHeader gaps', () => {
  it('emits back on click and keyboard', async () => {
    const wrapper = mount(PageHeader)
    await wrapper.find('.ts-page-header__back').trigger('click')
    await wrapper.find('.ts-page-header__back').trigger('keydown', { key: 'Enter' })
    await wrapper.find('.ts-page-header__back').trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('back')).toHaveLength(3)
  })

  it('renders avatar from slot and prop', () => {
    const slot = mount(PageHeader, { slots: { avatar: () => h('span', 'avatar-slot') } })
    expect(slot.find('.ts-page-header__avatar').text()).toBe('avatar-slot')
    const prop = mount(PageHeader, { props: { avatar: '/a.png' } })
    expect(prop.find('.ts-page-header__avatar').exists()).toBe(true)
  })

  it('renders title, tags, subtitle and content slots', () => {
    const wrapper = mount(PageHeader, {
      props: {
        title: 'T',
        tags: [{ text: 'tag1', color: 'red' }, { text: 'tag2' }],
        subtitle: 'sub',
        content: 'content',
        extra: 'extra',
      },
    })
    expect(wrapper.find('.ts-page-header__title').text()).toBe('T')
    expect(wrapper.findAll('.ts-page-header__tag')).toHaveLength(2)
    expect(wrapper.find('.ts-page-header__subtitle').text()).toBe('sub')
    expect(wrapper.find('.ts-page-header__content').text()).toBe('content')
    expect(wrapper.find('.ts-page-header__extra').text()).toBe('extra')
  })

  it('renders slot variants for title, subtitle, content and extra', () => {
    const wrapper = mount(PageHeader, {
      slots: {
        title: () => h('span', 'title-slot'),
        subtitle: () => h('span', 'sub-slot'),
        default: () => h('span', 'content-slot'),
        extra: () => h('span', 'extra-slot'),
      },
    })
    expect(wrapper.find('.ts-page-header__title').text()).toBe('title-slot')
    expect(wrapper.find('.ts-page-header__subtitle').text()).toBe('sub-slot')
    expect(wrapper.find('.ts-page-header__content').text()).toBe('content-slot')
    expect(wrapper.find('.ts-page-header__extra').text()).toBe('extra-slot')
  })

  it('supports the content slot when default is absent and hidden mode', () => {
    const content = mount(PageHeader, {
      slots: { content: () => h('span', 'only-content') },
    })
    expect(content.find('.ts-page-header__content').text()).toBe('only-content')
    const hidden = mount(PageHeader, { props: { hidden: true, title: 'x', content: 'c' } })
    expect(hidden.find('.ts-page-header__left').exists()).toBe(false)
    expect(hidden.find('.ts-page-header__content').text()).toBe('c')
  })

  it('renders breadcrumbs with links and plain items', () => {
    const wrapper = mount(PageHeader, {
      props: {
        breadcrumb: [
          { text: 'home', href: '/home' },
          { text: 'current' },
        ],
      },
    })
    expect(wrapper.findAll('.ts-page-header__breadcrumb-item')).toHaveLength(2)
    expect(wrapper.find('a.ts-page-header__breadcrumb-item').attributes('href')).toBe('/home')
    expect(wrapper.findAll('.ts-page-header__breadcrumb-separator')).toHaveLength(1)
  })
})

describe('Timeline gaps', () => {
  it('renders without children and reverse safely', () => {
    const reversed = mount(Timeline, { props: { reverse: true } })
    expect(reversed.find('.ts-timeline').exists()).toBe(true)
    const plain = mount(Timeline)
    expect(plain.find('.ts-timeline').exists()).toBe(true)
    const reversedWithChildren = mount(Timeline, {
      props: { reverse: true },
      slots: { default: () => [h(TimelineItem, { timestamp: 'a' }, () => 'a'), h(TimelineItem, { timestamp: 'b' }, () => 'b')] },
    })
    const items = reversedWithChildren.findAll('.ts-timeline-item')
    expect(items[0].text()).toContain('b')
  })

  it('applies node colors and hollow styles', () => {
    const filled = mount(Timeline, {
      slots: { default: () => h(TimelineItem, { color: 'red' }, () => 'x') },
    })
    expect(filled.find('.ts-timeline-item__node').attributes('style')).toContain('background')
    const hollow = mount(Timeline, {
      slots: { default: () => h(TimelineItem, { color: 'blue', hollow: true }, () => 'x') },
    })
    expect(hollow.find('.ts-timeline-item__node').attributes('style')).toContain('border')
  })

  it('renders timestamp prop, timestamp slot and dot slot', () => {
    const wrapper = mount(Timeline, {
      slots: {
        default: () => [
          h(TimelineItem, { timestamp: 'now' }, () => 'content'),
          h(TimelineItem, null, {
            timestamp: () => h('span', 'ts-slot'),
            dot: () => h('i', 'dot'),
          }),
          h(TimelineItem, () => 'plain'),
        ],
      },
    })
    expect(wrapper.findAll('.ts-timeline-item__timestamp').length).toBeGreaterThan(0)
    expect(wrapper.find('.ts-timeline-item__node').exists()).toBe(true)
  })

  it('renders horizontal placements top and bottom', () => {
    const top = mount(Timeline, {
      props: { direction: 'horizontal' },
      slots: {
        default: () => h(TimelineItem, { timestamp: 'top', placement: 'top' }, () => 'x'),
      },
    })
    expect(top.find('.ts-timeline-item__top').exists()).toBe(true)
    const bottom = mount(Timeline, {
      props: { direction: 'horizontal' },
      slots: {
        default: () => h(TimelineItem, { timestamp: 'bottom', placement: 'bottom' }, () => 'x'),
      },
    })
    expect(bottom.find('.ts-timeline-item__bottom').exists()).toBe(true)
    const none = mount(Timeline, {
      props: { direction: 'horizontal' },
      slots: { default: () => h(TimelineItem, null, () => 'x') },
    })
    expect(none.find('.ts-timeline-item--horizontal').exists()).toBe(true)
  })

  it('places timestamp on the left/right for vertical modes', () => {
    const right = mount(Timeline, {
      props: { mode: 'right' },
      slots: { default: () => h(TimelineItem, { timestamp: 't' }, () => 'x') },
    })
    expect(right.find('.ts-timeline-item__timestamp').exists()).toBe(true)
    const left = mount(Timeline, {
      props: { mode: 'left' },
      slots: { default: () => h(TimelineItem, { timestamp: 't' }, () => 'x') },
    })
    expect(left.find('.ts-timeline-item__timestamp').exists()).toBe(true)
  })
})

describe('Carousel gaps', () => {
  it('renders items without slots and ignores navigation when empty', async () => {
    const withItem = mount(Carousel, {
      props: { autoplay: false },
      slots: { default: () => h(CarouselItem) },
    })
    expect(withItem.html()).toContain('ts-carousel__item')
    withItem.unmount()
    const wrapper = mount(Carousel, { props: { loop: true, autoplay: false } })
    await wrapper.find('.ts-carousel__arrow--right').trigger('click')
    expect(wrapper.emitted('change')).toBeFalsy()
  })

  it('clamps navigation when loop is disabled', async () => {
    const wrapper = mount(Carousel, {
      props: { loop: false, autoplay: false, initialIndex: 1 },
      slots: {
        default: () => [h(CarouselItem, null, () => 'a'), h(CarouselItem, null, () => 'b')],
      },
    })
    await nextTick()
    const right = wrapper.find('.ts-carousel__arrow--right')
    await right.trigger('click')
    await right.trigger('click')
    expect(wrapper.findAll('.ts-carousel__indicator')).toHaveLength(2)
    expect(wrapper.findAll('.ts-carousel__indicator')[1].classes()).toContain('is-active')
  })

  it('supports indicator clicks, hover arrows and loop wrap', async () => {
    const wrapper = mount(Carousel, {
      props: { arrow: 'hover', autoplay: false },
      slots: {
        default: () => [
          h(CarouselItem, null, () => 'a'),
          h(CarouselItem, null, () => 'b'),
          h(CarouselItem, null, () => 'c'),
        ],
      },
    })
    await nextTick()
    expect(wrapper.find('.ts-carousel__arrow--left').attributes('style')).toContain('none')
    await wrapper.trigger('mouseenter')
    expect(wrapper.find('.ts-carousel__arrow--left').attributes('style')).not.toContain('none')
    await wrapper.trigger('mouseleave')
    await wrapper.findAll('.ts-carousel__indicator')[2].trigger('click')
    expect(wrapper.emitted('change')?.[0]).toEqual([2, 0])
    await wrapper.find('.ts-carousel__arrow--left').trigger('click')
    expect(wrapper.emitted('change')?.[1]).toEqual([1, 2])
  })

  it('hides indicators when position is none and supports always arrow', () => {
    const wrapper = mount(Carousel, { props: { indicatorPosition: 'none', arrow: 'always' } })
    expect(wrapper.find('.ts-carousel__indicators').exists()).toBe(false)
    expect(wrapper.find('.ts-carousel__arrow--left').exists()).toBe(true)
    const never = mount(Carousel, { props: { arrow: 'never' } })
    expect(never.find('.ts-carousel__arrow--left').attributes('style')).toContain('none')
  })

  it('autoplays, stops on hover and cleans up', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Carousel, {
      props: { autoplay: true, interval: 100 },
      slots: {
        default: () => [h(CarouselItem, null, () => 'a'), h(CarouselItem, null, () => 'b')],
      },
    })
    await nextTick()
    vi.advanceTimersByTime(150)
    expect(wrapper.emitted('change')).toBeTruthy()
    await wrapper.trigger('mouseenter')
    vi.advanceTimersByTime(150)
    wrapper.unmount()
    vi.useRealTimers()
  })
})

describe('Typography gaps', () => {
  it('renders containers/titles/paragraphs without slots', () => {
    expect(mount(Typography).find('.ts-typography').exists()).toBe(true)
    expect(mount(Title).text()).toBe('')
    expect(mount(Paragraph).text()).toBe('')
    const typed = mount(Paragraph, { props: { type: 'danger', rows: 2 } })
    expect(typed.classes()).toContain('ts-typography-paragraph--danger')
    expect(typed.attributes('style')).toContain('-webkit-line-clamp: 2')
  })

  it('renders slots and typed titles/containers', () => {
    const container = mount(Typography, {
      props: { type: 'info', direction: 'horizontal' },
      slots: { default: () => h('span', 'body') },
    })
    expect(container.classes()).toContain('ts-typography--info')
    expect(container.text()).toBe('body')

    const title = mount(Title, {
      props: { type: 'danger', level: 2 },
      slots: { default: () => 'heading' },
    })
    expect(title.element.tagName).toBe('H2')
    expect(title.classes()).toContain('ts-typography-title--danger')
    expect(title.text()).toBe('heading')

    const paragraph = mount(Paragraph, { slots: { default: () => 'para' } })
    expect(paragraph.text()).toBe('para')

    const text = mount(Text, { slots: { default: () => 'text' } })
    expect(text.text()).toBe('text')
  })

  it('renders text variants', () => {
    const wrapper = mount(Text, {
      props: {
        type: 'warning',
        size: 'large',
        truncate: true,
        lineClamp: 2,
        disabled: true,
        delete: true,
        mark: true,
        strong: true,
        italic: true,
        underline: true,
      },
    })
    expect(wrapper.classes()).toContain('ts-typography-text--warning')
    expect(wrapper.attributes('style')).toContain('-webkit-line-clamp: 2')
    const block = mount(Text, { props: { tag: 'div', lineClamp: 3 } })
    expect(block.attributes('style')).not.toContain('inline-block')
  })

  it('renders link as anchor, and as span when disabled or without href', async () => {
    const anchor = mount(TypographyLink, {
      props: { href: '/x', target: '_blank' },
      slots: { default: () => 'link' },
    })
    expect(anchor.find('a').attributes('href')).toBe('/x')
    expect(anchor.find('a').attributes('target')).toBe('_blank')

    const disabled = mount(TypographyLink, {
      props: { href: '/x', disabled: true },
      slots: { default: () => 'link' },
    })
    expect(disabled.find('span').attributes('role')).toBe('link')
    expect(disabled.find('span').attributes('aria-disabled')).toBe('true')
    const event = new MouseEvent('click', { cancelable: true })
    disabled.find('span').element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)

    const noHref = mount(TypographyLink, { slots: { default: () => 'plain' } })
    expect(noHref.find('span').exists()).toBe(true)
    expect(noHref.find('span').attributes('aria-disabled')).toBeUndefined()
  })
})