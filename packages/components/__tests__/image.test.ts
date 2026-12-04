import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Image } from '../src/image/Image'

describe('Image', () => {
  it('renders wrapper', () => {
    const wrapper = mount(Image, { props: { src: 'a.png' } })
    expect(wrapper.find('.ts-image').exists()).toBe(true)
  })

  it('shows error state when no src', async () => {
    const wrapper = mount(Image)
    await nextTick()
    expect(wrapper.find('.ts-image__error').exists()).toBe(true)
    expect(wrapper.classes()).toContain('ts-image--error')
  })

  it('renders img element when src provided', () => {
    const wrapper = mount(Image, { props: { src: 'a.png', alt: 'pic' } })
    const img = wrapper.find('.ts-image__inner')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('a.png')
    expect(img.attributes('alt')).toBe('pic')
  })

  it('shows placeholder while loading', () => {
    const wrapper = mount(Image, { props: { src: 'a.png' } })
    expect(wrapper.find('.ts-image__placeholder').exists()).toBe(true)
    expect(wrapper.classes()).toContain('ts-image--loading')
  })

  it('emits load and removes placeholder', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png' } })
    await wrapper.find('.ts-image__inner').trigger('load')
    expect(wrapper.emitted('load')).toBeTruthy()
    await nextTick()
    expect(wrapper.find('.ts-image__placeholder').exists()).toBe(false)
  })

  it('emits error on img error', async () => {
    const wrapper = mount(Image, { props: { src: 'bad.png' } })
    await wrapper.find('.ts-image__inner').trigger('error')
    expect(wrapper.emitted('error')).toBeTruthy()
    await nextTick()
    expect(wrapper.find('.ts-image__error').exists()).toBe(true)
  })

  it('applies width and height styles', () => {
    const wrapper = mount(Image, { props: { src: 'a.png', width: 100, height: '50px' } })
    const style = wrapper.find('.ts-image').attributes('style')
    expect(style).toContain('width: 100px')
    expect(style).toContain('height: 50px')
  })

  it('applies fit to img', () => {
    const wrapper = mount(Image, { props: { src: 'a.png', fit: 'contain' } })
    const style = wrapper.find('.ts-image__inner').attributes('style')
    expect(style).toContain('object-fit: contain')
  })

  it('opens preview on click and emits show', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png', teleported: false } })
    await wrapper.find('.ts-image__inner').trigger('click')
    expect(wrapper.emitted('show')).toBeTruthy()
    await nextTick()
    expect(wrapper.find('.ts-image-preview').exists()).toBe(true)
  })

  it('closes preview via close button', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png', teleported: false } })
    await wrapper.find('.ts-image__inner').trigger('click')
    await nextTick()
    await wrapper.find('.ts-image-preview__close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
    await nextTick()
    expect(wrapper.find('.ts-image-preview').exists()).toBe(false)
  })

  it('renders arrows and indicator for multiple preview images', async () => {
    const wrapper = mount(Image, {
      props: { src: 'a.png', previewSrcList: ['a.png', 'b.png', 'c.png'], teleported: false },
    })
    await wrapper.find('.ts-image__inner').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-image-preview__arrow--prev').exists()).toBe(true)
    expect(wrapper.find('.ts-image-preview__arrow--next').exists()).toBe(true)
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('1 / 3')
  })

  it('navigates preview with next and prev arrows', async () => {
    const wrapper = mount(Image, {
      props: { src: 'a.png', previewSrcList: ['a.png', 'b.png', 'c.png'], teleported: false },
    })
    await wrapper.find('.ts-image__inner').trigger('click')
    await nextTick()
    await wrapper.find('.ts-image-preview__arrow--next').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('2 / 3')
    await wrapper.find('.ts-image-preview__arrow--prev').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-image-preview__indicator').text()).toBe('1 / 3')
  })

  it('closes preview on mask click when hideOnClickModal', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png', hideOnClickModal: true, teleported: false } })
    await wrapper.find('.ts-image__inner').trigger('click')
    await nextTick()
    await wrapper.find('.ts-image-preview__mask').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('loads src directly when lazy is true and IntersectionObserver is unavailable', () => {
    // jsdom 未实现 IntersectionObserver，走降级路径
    expect(typeof (globalThis as unknown as { IntersectionObserver?: unknown }).IntersectionObserver)
      .toBe('undefined')
    const wrapper = mount(Image, { props: { src: 'lazy.png', lazy: true } })
    const img = wrapper.find('.ts-image__inner')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('lazy.png')
  })

  it('defers src until observed intersecting when IntersectionObserver exists', async () => {
    const callbacks: IntersectionObserverCallback[] = []
    class MockIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        callbacks.push(cb)
      }
      observe() { /* noop */ }
      unobserve() { /* noop */ }
      disconnect() { /* noop */ }
      takeRecords(): IntersectionObserverEntry[] { return [] }
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)

    const wrapper = mount(Image, { props: { src: 'lazy.png', lazy: true } })
    expect(wrapper.find('.ts-image__inner').exists()).toBe(false)

    callbacks[0](
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    )
    await nextTick()
    expect(wrapper.find('.ts-image__inner').attributes('src')).toBe('lazy.png')

    wrapper.unmount()
    vi.unstubAllGlobals()
  })

  it('switches preview image with next arrow for multiple previewSrcList', async () => {
    const wrapper = mount(Image, {
      props: { src: 'a.png', previewSrcList: ['a.png', 'b.png'], teleported: false },
    })
    await wrapper.find('.ts-image__inner').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-image-preview__img').attributes('src')).toBe('a.png')
    await wrapper.find('.ts-image-preview__arrow--next').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-image-preview__img').attributes('src')).toBe('b.png')
  })

  it('zooms and rotates inside preview', async () => {
    const wrapper = mount(Image, {
      props: { src: 'a.png', previewSrcList: ['a.png', 'b.png'], teleported: false },
    })
    await wrapper.find('.ts-image__inner').trigger('click')
    await nextTick()
    await wrapper.find('.ts-image-preview__zoom-in').trigger('click')
    expect(wrapper.find('.ts-image-preview__scale').text()).toBe('125%')
    expect(wrapper.find('.ts-image-preview__img').attributes('style')).toContain('scale(1.25)')
    await wrapper.find('.ts-image-preview__rotate-right').trigger('click')
    expect(wrapper.find('.ts-image-preview__img').attributes('style')).toContain('rotate(90deg)')
  })

  it('closes preview on Escape key', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png', teleported: false } })
    await wrapper.find('.ts-image__inner').trigger('click')
    await nextTick()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.emitted('close')).toBeTruthy()
    expect(wrapper.find('.ts-image-preview').exists()).toBe(false)
  })

  it('teleports preview to body by default', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png' }, attachTo: document.body })
    await wrapper.find('.ts-image__inner').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-image-preview').exists()).toBe(false)
    expect(document.body.querySelector('.ts-image-preview')).not.toBeNull()
    wrapper.unmount()
  })
})