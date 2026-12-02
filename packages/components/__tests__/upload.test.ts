import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Upload } from '../src/upload/Upload'

describe('Upload', () => {
  it('renders a button trigger', () => {
    const wrapper = mount(Upload)
    expect(wrapper.find('button.ts-upload-btn').exists()).toBe(true)
  })

  it('renders drag trigger when drag is true', () => {
    const wrapper = mount(Upload, { props: { drag: true } })
    expect(wrapper.find('.ts-upload-dragger').exists()).toBe(true)
  })

  it('applies multiple attribute on hidden input', () => {
    const wrapper = mount(Upload, { props: { multiple: true } })
    const input = wrapper.find('input[type="file"]')
    expect(input.attributes('multiple')).toBeDefined()
  })

  it('applies accept attribute on hidden input', () => {
    const wrapper = mount(Upload, { props: { accept: 'image/*' } })
    const input = wrapper.find('input[type="file"]')
    expect(input.attributes('accept')).toBe('image/*')
  })

  it('shows file list when showFileList is true', () => {
    const wrapper = mount(Upload, { props: { showFileList: true } })
    expect(wrapper.find('.ts-upload-list').exists()).toBe(true)
  })

  it('emits change when file is selected', async () => {
    const wrapper = mount(Upload, { props: { autoUpload: false } })
    const input = wrapper.find('input[type="file"]') as any
    const file = new File(['hello'], 'test.txt', { type: 'text/plain' })
    const files = [file] as unknown as FileList
    Object.defineProperty(input.element, 'files', { value: files })
    await input.trigger('change')
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('renders file list item and removes a file', async () => {
    const wrapper = mount(Upload, { props: { autoUpload: false } })
    const input = wrapper.find('input[type="file"]') as any
    Object.defineProperty(input.element, 'files', {
      value: [new File(['a'], 'a.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    expect(wrapper.findAll('.ts-upload-list__item').length).toBe(1)
    expect(wrapper.text()).toContain('a.txt')
    await wrapper.find('.ts-upload-list__remove').trigger('click')
    expect(wrapper.emitted('remove')).toBeTruthy()
    expect(wrapper.findAll('.ts-upload-list__item').length).toBe(0)
  })

  it('emits exceed when limit is reached', async () => {
    const wrapper = mount(Upload, { props: { autoUpload: false, limit: 1 } })
    const input = wrapper.find('input[type="file"]') as any
    Object.defineProperty(input.element, 'files', {
      value: [new File(['a'], 'a.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    Object.defineProperty(input.element, 'files', {
      value: [new File(['b'], 'b.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    expect(wrapper.emitted('exceed')).toBeTruthy()
    expect(wrapper.findAll('.ts-upload-list__item').length).toBe(1)
  })

  it('handles drop and dragover in drag mode', async () => {
    const wrapper = mount(Upload, { props: { drag: true, autoUpload: false } })
    const draggerEl = wrapper.find('.ts-upload-dragger').element as HTMLElement
    draggerEl.dispatchEvent(new Event('dragover', { bubbles: true, cancelable: true }))
    const file = new File(['x'], 'drop.txt')
    const dropEvent = new Event('drop', { bubbles: true, cancelable: true }) as any
    dropEvent.dataTransfer = { files: [file] }
    draggerEl.dispatchEvent(dropEvent)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('change')).toBeTruthy()
    expect(wrapper.text()).toContain('drop.txt')
  })

  it('clicks the hidden input when trigger is clicked', async () => {
    const wrapper = mount(Upload, { props: { autoUpload: false }, attachTo: document.body })
    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click')
    await wrapper.find('button.ts-upload-btn').trigger('click')
    expect(clickSpy).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('uploads automatically and emits progress/success', async () => {
    const xhrMock: any = {
      upload: {},
      open: vi.fn(),
      setRequestHeader: vi.fn(),
      send: vi.fn(),
      abort: vi.fn(),
      readyState: 1,
      status: 200,
      responseText: '{"ok":true}',
    }
    const OriginalXhr = globalThis.XMLHttpRequest
    ;(globalThis as any).XMLHttpRequest = vi.fn(() => xhrMock)

    const wrapper = mount(Upload, { props: { action: '/upload' } })
    const input = wrapper.find('input[type="file"]') as any
    Object.defineProperty(input.element, 'files', {
      value: [new File(['a'], 'a.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    expect(xhrMock.send).toHaveBeenCalled()

    xhrMock.upload.onprogress({ lengthComputable: true, loaded: 50, total: 100 })
    xhrMock.onload()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('progress')).toBeTruthy()
    expect(wrapper.emitted('success')).toBeTruthy()
    expect(wrapper.emitted('success')?.[0][0]).toEqual({ ok: true })

    ;(globalThis as any).XMLHttpRequest = OriginalXhr
  })

  it('emits error when upload fails', async () => {
    const xhrMock: any = {
      upload: {},
      open: vi.fn(),
      setRequestHeader: vi.fn(),
      send: vi.fn(),
      abort: vi.fn(),
      readyState: 1,
      status: 500,
      responseText: '',
    }
    const OriginalXhr = globalThis.XMLHttpRequest
    ;(globalThis as any).XMLHttpRequest = vi.fn(() => xhrMock)

    const wrapper = mount(Upload, { props: { action: '/upload' } })
    const input = wrapper.find('input[type="file"]') as any
    Object.defineProperty(input.element, 'files', {
      value: [new File(['a'], 'a.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    xhrMock.onload()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('error')).toBeTruthy()
    expect((wrapper.emitted('error')?.[0][0] as Error).message).toContain('HTTP 500')
    expect(wrapper.find('.ts-upload-list__icon').text()).toBe('✗')

    ;(globalThis as any).XMLHttpRequest = OriginalXhr
  })

  it('aborts in-flight uploads on unmount', async () => {
    const xhrMock: any = {
      upload: {},
      open: vi.fn(),
      setRequestHeader: vi.fn(),
      send: vi.fn(),
      abort: vi.fn(),
      readyState: 1,
      status: 200,
      responseText: '',
    }
    const OriginalXhr = globalThis.XMLHttpRequest
    ;(globalThis as any).XMLHttpRequest = vi.fn(() => xhrMock)

    const wrapper = mount(Upload, { props: { action: '/upload' } })
    const input = wrapper.find('input[type="file"]') as any
    Object.defineProperty(input.element, 'files', {
      value: [new File(['a'], 'a.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    expect(xhrMock.send).toHaveBeenCalled()

    wrapper.unmount()
    expect(xhrMock.abort).toHaveBeenCalledTimes(1)
    ;(globalThis as any).XMLHttpRequest = OriginalXhr
  })

  it('cleans up on unmount without throwing', async () => {
    const xhrMock: any = {
      upload: {},
      open: vi.fn(),
      setRequestHeader: vi.fn(),
      send: vi.fn(),
      abort: vi.fn(),
      readyState: 1,
      status: 200,
      responseText: '',
    }
    const OriginalXhr = globalThis.XMLHttpRequest
    ;(globalThis as any).XMLHttpRequest = vi.fn(() => xhrMock)

    const wrapper = mount(Upload, { props: { action: '/upload' } })
    const input = wrapper.find('input[type="file"]') as any
    Object.defineProperty(input.element, 'files', {
      value: [new File(['a'], 'a.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    wrapper.unmount()
    expect(wrapper.exists()).toBe(false)
    ;(globalThis as any).XMLHttpRequest = OriginalXhr
  })

  it('sends headers and data, tolerates non-JSON responses and renders success icons', async () => {
    const xhrMock: any = {
      upload: {},
      open: vi.fn(),
      setRequestHeader: vi.fn(),
      send: vi.fn(),
      abort: vi.fn(),
      readyState: 1,
      status: 200,
      responseText: 'plain-text',
    }
    const OriginalXhr = globalThis.XMLHttpRequest
    ;(globalThis as any).XMLHttpRequest = vi.fn(() => xhrMock)

    const wrapper = mount(Upload, {
      props: { action: '/upload', headers: { Authorization: 'token' }, data: { a: 1, b: null } },
    })
    const input = wrapper.find('input[type="file"]') as any
    Object.defineProperty(input.element, 'files', {
      value: [new File(['a'], 'a.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    expect(xhrMock.setRequestHeader).toHaveBeenCalledWith('Authorization', 'token')

    xhrMock.upload.onprogress({ lengthComputable: true, loaded: 40, total: 100 })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-upload-list__percent').text()).toBe('40%')

    xhrMock.onload()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('success')?.[0][0]).toBe('plain-text')
    expect(wrapper.find('.ts-upload-list__icon').text()).toBe('✓')
    ;(globalThis as any).XMLHttpRequest = OriginalXhr
  })

  it('emits error on network failure', async () => {
    const xhrMock: any = {
      upload: {},
      open: vi.fn(),
      setRequestHeader: vi.fn(),
      send: vi.fn(),
      abort: vi.fn(),
      readyState: 1,
      status: 0,
      responseText: '',
    }
    const OriginalXhr = globalThis.XMLHttpRequest
    ;(globalThis as any).XMLHttpRequest = vi.fn(() => xhrMock)

    const wrapper = mount(Upload, { props: { action: '/upload' } })
    const input = wrapper.find('input[type="file"]') as any
    Object.defineProperty(input.element, 'files', {
      value: [new File(['a'], 'a.txt')] as unknown as FileList,
      configurable: true,
    })
    await input.trigger('change')
    xhrMock.onerror()
    await wrapper.vm.$nextTick()
    expect((wrapper.emitted('error')?.[0][0] as Error).message).toBe('Network Error')
    ;(globalThis as any).XMLHttpRequest = OriginalXhr
  })

  it('hides the file list and renders custom trigger slots', () => {
    const hidden = mount(Upload, { props: { showFileList: false } })
    expect(hidden.find('.ts-upload-list').exists()).toBe(false)

    const custom = mount(Upload, { slots: { default: () => h('span', 'custom') } })
    expect(custom.find('.ts-upload-btn').text()).toBe('custom')

    const dragCustom = mount(Upload, {
      props: { drag: true },
      slots: { default: () => h('span', 'drag-custom') },
    })
    expect(dragCustom.find('.ts-upload-dragger').text()).toBe('drag-custom')
  })
})
