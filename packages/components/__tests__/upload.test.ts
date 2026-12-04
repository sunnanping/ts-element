import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { h } from 'vue'
import { Upload } from '../src/upload/Upload'
import type { UploadFile, UploadRequestOptions } from '../src/upload/Upload'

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

interface FakeProgressEvent {
  lengthComputable: boolean
  loaded: number
  total: number
}

class FakeXHR {
  static instances: FakeXHR[] = []
  upload: { onprogress: ((e: FakeProgressEvent) => void) | null } = { onprogress: null }
  method = ''
  url = ''
  headers: Record<string, string> = {}
  body: FormData | null = null
  status = 200
  readyState = 1
  responseText = '{"ok":true}'
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  onabort: (() => void) | null = null
  aborted = false

  constructor() {
    FakeXHR.instances.push(this)
  }

  open(method: string, url: string) {
    this.method = method
    this.url = url
    this.readyState = 1
  }

  setRequestHeader(key: string, value: string) {
    this.headers[key] = value
  }

  send(body: FormData) {
    this.body = body
  }

  abort() {
    this.aborted = true
    this.readyState = 4
    this.onabort?.()
  }

  respond(status = 200) {
    this.status = status
    this.onload?.()
  }
}

const selectFile = async (wrapper: ReturnType<typeof mount>, file: File) => {
  const input = wrapper.find('input[type="file"]') as unknown as {
    element: HTMLInputElement
    trigger: (event: string) => Promise<void>
  }
  Object.defineProperty(input.element, 'files', {
    value: [file] as unknown as FileList,
    configurable: true,
  })
  await input.trigger('change')
}

// fake timer 环境下排空微任务队列（flushPromises 依赖 setTimeout，会被冻结）
const drainMicrotasks = async (times = 12) => {
  for (let i = 0; i < times; i += 1) await Promise.resolve()
}

describe('Upload chunked', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
    FakeXHR.instances = []
  })

  it('splits file into ceil(size/chunkSize) chunks and sends a merge request', async () => {
    vi.stubGlobal('XMLHttpRequest', FakeXHR)
    const wrapper = mount(Upload, { props: { action: '/upload', chunked: true, chunkSize: 10 } })
    await selectFile(wrapper, new File([new Uint8Array(25)], 'big.bin'))
    await flushPromises()

    // 25 字节 / 10 = 3 个分片
    expect(FakeXHR.instances.length).toBe(1)
    const first = FakeXHR.instances[0]
    expect(first.body?.get('chunkIndex')).toBe('0')
    expect(first.body?.get('chunkTotal')).toBe('3')
    expect(first.body?.get('fileName')).toBe('big.bin')
    expect(first.body?.get('fileSize')).toBe('25')
    expect(first.body?.get('file')).toBeInstanceOf(Blob)
    expect(first.headers['X-Chunk-Index']).toBe('0')
    expect(first.headers['X-Chunk-Total']).toBe('3')

    first.respond(200)
    await flushPromises()
    expect(FakeXHR.instances.length).toBe(2)
    expect(FakeXHR.instances[1].body?.get('chunkIndex')).toBe('1')
    expect(FakeXHR.instances[1].headers['X-Chunk-Index']).toBe('1')

    FakeXHR.instances[1].respond(200)
    await flushPromises()
    const third = FakeXHR.instances[2]
    expect(third.body?.get('chunkIndex')).toBe('2')

    third.respond(200)
    await flushPromises()
    const merge = FakeXHR.instances[3]
    expect(merge.body?.get('merge')).toBe('true')
    expect(merge.body?.get('fileName')).toBe('big.bin')
    expect(merge.body?.get('chunkTotal')).toBe('3')

    merge.respond(200)
    await flushPromises()
    expect(wrapper.emitted('success')).toBeTruthy()
    expect(wrapper.find('.ts-upload-list__icon').text()).toBe('✓')
  })

  it('aggregates progress across completed chunks and the current chunk', async () => {
    vi.stubGlobal('XMLHttpRequest', FakeXHR)
    const wrapper = mount(Upload, { props: { action: '/upload', chunked: true, chunkSize: 10 } })
    await selectFile(wrapper, new File([new Uint8Array(20)], 'two.bin'))
    await flushPromises()

    // 第一片上传 5/10 字节：0 + 5 = 5 / 20 = 25%
    FakeXHR.instances[0].upload.onprogress?.({ lengthComputable: true, loaded: 5, total: 10 })
    await flushPromises()
    // 第二片上报 5 字节：已完成 10 + 5 = 15 / 20 = 75%
    FakeXHR.instances[0].respond(200)
    await flushPromises()
    FakeXHR.instances[1].upload.onprogress?.({ lengthComputable: true, loaded: 5, total: 10 })
    await flushPromises()

    const percents = (wrapper.emitted('progress') ?? []).map(
      (args) => (args[0] as { percent: number }).percent
    )
    expect(percents).toEqual([25, 75])
    expect(wrapper.find('.ts-upload-list__percent').text()).toBe('75%')

    FakeXHR.instances[1].respond(200)
    await flushPromises()
    FakeXHR.instances[2].respond(200)
    await flushPromises()
    expect(wrapper.emitted('success')).toBeTruthy()
  })

  it('retries a failed chunk with exponential backoff (500ms, 1000ms)', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('XMLHttpRequest', FakeXHR)
    const wrapper = mount(Upload, {
      props: { action: '/upload', chunked: true, chunkSize: 10, maxRetries: 2 },
    })
    await selectFile(wrapper, new File([new Uint8Array(10)], 'retry.bin'))
    await drainMicrotasks()

    // 第一次失败，等待 500ms 后重试
    FakeXHR.instances[0].respond(500)
    await drainMicrotasks()
    expect(FakeXHR.instances.length).toBe(1)
    await vi.advanceTimersByTimeAsync(499)
    expect(FakeXHR.instances.length).toBe(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(FakeXHR.instances.length).toBe(2)

    // 第二次失败，等待 1000ms 后重试
    FakeXHR.instances[1].respond(500)
    await drainMicrotasks()
    await vi.advanceTimersByTimeAsync(999)
    expect(FakeXHR.instances.length).toBe(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(FakeXHR.instances.length).toBe(3)

    // 第三次成功，触发合并请求
    FakeXHR.instances[2].respond(200)
    await drainMicrotasks()
    expect(FakeXHR.instances.length).toBe(4)
    expect(FakeXHR.instances[3].body?.get('merge')).toBe('true')
    FakeXHR.instances[3].respond(200)
    await drainMicrotasks()
    expect(wrapper.emitted('success')).toBeTruthy()
  })

  it('marks the file as fail after retries exceed maxRetries', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('XMLHttpRequest', FakeXHR)
    const wrapper = mount(Upload, {
      props: { action: '/upload', chunked: true, chunkSize: 10, maxRetries: 1 },
    })
    await selectFile(wrapper, new File([new Uint8Array(10)], 'fail.bin'))
    await drainMicrotasks()

    FakeXHR.instances[0].respond(500)
    await drainMicrotasks()
    await vi.advanceTimersByTimeAsync(500)
    expect(FakeXHR.instances.length).toBe(2)

    // 重试仍失败，超过 maxRetries
    FakeXHR.instances[1].respond(500)
    await drainMicrotasks()

    expect(wrapper.emitted('error')).toBeTruthy()
    expect(wrapper.find('.ts-upload-list__item').classes()).toContain('is-fail')
    expect(wrapper.find('.ts-upload-list__icon').text()).toBe('✗')
    // 不再发起后续分片或合并请求
    expect(FakeXHR.instances.length).toBe(2)
  })

  it('abort(file) interrupts the current chunk and stops later chunks', async () => {
    vi.stubGlobal('XMLHttpRequest', FakeXHR)
    const wrapper = mount(Upload, { props: { action: '/upload', chunked: true, chunkSize: 10 } })
    await selectFile(wrapper, new File([new Uint8Array(25)], 'abort.bin'))
    await flushPromises()

    const file = (wrapper.emitted('change')?.[0]?.[0] ?? null) as UploadFile | null
    expect(file).not.toBeNull()
    expect(FakeXHR.instances.length).toBe(1)

    ;(
      wrapper.vm as unknown as { abort: (f: UploadFile) => void }
    ).abort(file as UploadFile)
    await flushPromises()

    expect(FakeXHR.instances[0].aborted).toBe(true)
    // 后续分片与 merge 请求都不应再发出
    expect(FakeXHR.instances.length).toBe(1)
    expect(wrapper.emitted('success')).toBeFalsy()
  })

  it('uses custom httpRequest with highest priority over chunked upload', async () => {
    vi.stubGlobal('XMLHttpRequest', FakeXHR)
    const httpRequest = vi.fn(() => ({ abort: vi.fn() }) as unknown as XMLHttpRequest)
    const wrapper = mount(Upload, {
      props: { action: '/upload', chunked: true, httpRequest },
    })
    await selectFile(wrapper, new File([new Uint8Array(25)], 'custom.bin'))
    await flushPromises()

    expect(httpRequest).toHaveBeenCalledTimes(1)
    expect(FakeXHR.instances.length).toBe(0)
    const options = (httpRequest.mock.calls as unknown as [UploadRequestOptions][])[0][0]
    options.onSuccess({ ok: true })
    await flushPromises()
    expect(wrapper.emitted('success')?.[0][0]).toEqual({ ok: true })
  })
})
