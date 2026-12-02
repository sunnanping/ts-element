import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, Fragment, type VNode } from 'vue'
import { Form, FormItem } from '../src/form/Form'
import { InfiniteScroll } from '../src/infinite-scroll/InfiniteScroll'
import { Splitter, SplitterPane } from '../src/splitter/Splitter'
import { Message, showMessage, message, closeAll } from '../src/message/index'
import {
  alert,
  confirm,
  prompt,
  _syncInputValue,
} from '../src/messagebox/index'
import { showNotification, notification, closeAllNotifications } from '../src/notification/index'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

async function flush(times = 10) {
  for (let i = 0; i < times; i++) {
    await Promise.resolve()
    await nextTick()
  }
}

function clickButton(label: string) {
  const button = Array.from(document.querySelectorAll('.ts-message-box__btns button')).find(
    (b) => b.textContent === label
  ) as HTMLButtonElement
  button.click()
}

function formCtxOf(wrapper: ReturnType<typeof mount>): any {
  const provides = (wrapper.vm as any).$.provides as Record<symbol, any>
  for (const key of Object.getOwnPropertySymbols(provides)) {
    const value = provides[key]
    if (value && typeof value.validateField === 'function') return value
  }
  return undefined
}

describe('Form gaps', () => {
  it('validates arrays, strings, all fields and cleans up fields', async () => {
    let slotProps: any
    const wrapper = mount(Form, {
      props: {
        model: { a: '' },
        rules: { a: [{ required: true, message: 'required-a' }] },
        labelWidth: 100,
        labelSuffix: ':',
      },
      slots: {
        default: () => h(FormItem, { prop: 'a', label: 'A' }, {
          default: (sp: any) => {
            slotProps = sp
            return 'content'
          },
        }),
      },
    })
    expect(wrapper.find('.ts-form-item__label').text()).toBe('A:')
    expect(wrapper.find('.ts-form-item__label').attributes('style')).toContain('width: 100px')

    const ctx = formCtxOf(wrapper)
    expect(ctx).toBeTruthy()
    expect(await ctx.validateField(['a'])).toBe(false)
    expect(await ctx.validateField('a')).toBe(false)
    expect(await ctx.validateField()).toBe(false)
    expect(await ctx.validate()).toBe(false)
    ctx.resetFields()
    ctx.clearValidate()

    expect(await slotProps.validate()).toBe(false)
    await nextTick()
    expect(wrapper.find('.ts-form-item__error').text()).toBe('required-a')
    const field = ctx.fields[0]
    expect(field.validateStatus).toBe('error')
    expect(field.validateMessage).toBe('required-a')
    wrapper.unmount()
  })

  it('validates successfully and falls back to empty messages', async () => {
    const valid = mount(Form, {
      props: { model: { a: 'ok' }, rules: { a: [{ required: true }] } },
      slots: { default: () => h(FormItem, { prop: 'a', label: 'A' }) },
    })
    expect(await formCtxOf(valid).validate()).toBe(true)
    expect(valid.find('.ts-form-item').classes()).toContain('ts-form-item--success')

    const invalid = mount(Form, {
      props: { model: { a: '' }, rules: { a: [{ required: true }] } },
      slots: { default: () => h(FormItem, { prop: 'a' }) },
    })
    expect(await formCtxOf(invalid).validate()).toBe(false)
    await nextTick()
    expect(invalid.find('.ts-form-item__error').text()).toBe('is required')
  })

  it('renders labels with label slots and inherited suffixes', () => {
    const wrapper = mount(Form, {
      props: { model: { a: '', b: '' }, labelSuffix: '*' },
      slots: {
        default: () => [
          h(FormItem, { prop: 'a', label: 'A' }),
          h(FormItem, { prop: 'b' }, { label: () => h('span', 'B') }),
        ],
      },
    })
    expect(wrapper.findAll('.ts-form-item__label')[0].text()).toBe('A*')
    expect(wrapper.findAll('.ts-form-item__label')[1].text()).toBe('B')
  })

  it('supports single-rule objects, empty rules and standalone items', async () => {
    let singleProps: any
    const single = mount(FormItem, {
      props: { prop: 'a', rules: { required: true, message: 'req' } as never },
      slots: {
        default: (sp: any) => {
          singleProps = sp
          return 'x'
        },
      },
    })
    expect(await singleProps.validate()).toBe(false)
    await nextTick()
    expect(single.find('.ts-form-item__error').text()).toBe('req')

    let emptyProps: any
    const empty = mount(FormItem, {
      slots: {
        default: (sp: any) => {
          emptyProps = sp
          return 'x'
        },
      },
    })
    expect(await emptyProps.validate()).toBe(true)
    expect(empty.find('.ts-form-item__label').exists()).toBe(false)
    expect(empty.classes()).toBeTruthy()

    const slotLabel = mount(FormItem, {
      slots: { label: () => h('span', 'slot-label'), default: () => 'x' },
    })
    expect(slotLabel.find('.ts-form-item__label').text()).toBe('slot-label')

    const typed = mount(FormItem, {
      props: { label: 'L', labelWidth: '80px', inlineMessage: true },
    })
    expect(typed.find('.ts-form-item__label').attributes('style')).toContain('width: 80px')
    const numbered = mount(FormItem, { props: { label: 'L', labelWidth: 120 } })
    expect(numbered.find('.ts-form-item__label').attributes('style')).toContain('width: 120px')
    const error = mount(FormItem)
    await error.setProps({ error: 'boom' })
    expect(error.find('.ts-form-item__error').text()).toBe('boom')
  })
})

describe('InfiniteScroll gaps', () => {
  it('observes intersections, toggles enablement and tears down', async () => {
    let callback: ((entries: { isIntersecting: boolean }[]) => void) | undefined
    const observe = vi.fn()
    const disconnect = vi.fn()
    class IO {
      constructor(cb: typeof callback) {
        callback = cb
      }
      observe = observe
      disconnect = disconnect
    }
    vi.stubGlobal('IntersectionObserver', IO)
    const loadMore = vi.fn()
    const wrapper = mount(InfiniteScroll, {
      props: { loadMore },
      slots: { default: () => 'content' },
    })
    expect(observe).toHaveBeenCalled()
    callback!([{ isIntersecting: true }])
    expect(loadMore).toHaveBeenCalledTimes(1)
    callback!([{ isIntersecting: false }])
    expect(loadMore).toHaveBeenCalledTimes(1)

    await wrapper.setProps({ enabled: false })
    callback!([{ isIntersecting: true }])
    expect(loadMore).toHaveBeenCalledTimes(1)
    expect(disconnect).toHaveBeenCalled()
    await wrapper.setProps({ enabled: true })
    expect(observe.mock.calls.length).toBeGreaterThan(1)

    await wrapper.setProps({ complete: true })
    callback!([{ isIntersecting: true }])
    expect(loadMore).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.ts-infinite-scroll__complete').exists()).toBe(true)
    wrapper.unmount()
  })

  it('renders fallback and custom loading/complete slots', () => {
    vi.stubGlobal('IntersectionObserver', class {
      observe() {}
      disconnect() {}
    })
    const loading = mount(InfiniteScroll, { props: { loadMore: () => void 0 } })
    expect(loading.find('.ts-infinite-scroll__loading').text()).toBe('加载中...')
    const complete = mount(InfiniteScroll, {
      props: { loadMore: () => void 0, complete: true },
    })
    expect(complete.find('.ts-infinite-scroll__complete').text()).toBe('没有更多了')
    const slots = mount(InfiniteScroll, {
      props: { loadMore: () => void 0, complete: true },
      slots: {
        loading: () => h('span', 'loading-slot'),
        complete: () => h('span', 'done-slot'),
      },
    })
    expect(slots.find('.ts-infinite-scroll__complete').text()).toBe('done-slot')
    const loadingSlot = mount(InfiniteScroll, {
      props: { loadMore: () => void 0 },
      slots: { loading: () => h('span', 'loading-slot') },
    })
    expect(loadingSlot.find('.ts-infinite-scroll__loading').text()).toBe('loading-slot')
  })

  it('returns early when IntersectionObserver is unavailable', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'IntersectionObserver')
    delete (window as any).IntersectionObserver
    const wrapper = mount(InfiniteScroll, { props: { loadMore: () => void 0 } })
    expect(wrapper.find('.ts-infinite-scroll').exists()).toBe(true)
    if (descriptor) Object.defineProperty(window, 'IntersectionObserver', descriptor)
    else delete (window as any).IntersectionObserver
  })
})

describe('Splitter gaps', () => {
  function mountSplitter(props: Record<string, unknown> = {}, slots?: Record<string, unknown>) {
    return mount(Splitter, {
      props,
      slots: slots ?? {
        default: () => [h(SplitterPane, { size: 0 }), h(SplitterPane, () => 'right')],
      },
    })
  }

  it('renders empty slots, symbol vnodes and panes without slots', () => {
    const empty = mount(Splitter)
    expect(empty.find('.ts-splitter').exists()).toBe(true)
    const filtered = mountSplitter({}, {
      default: () => [
        null as never,
        h(Fragment, null, [h('span', 'frag')]),
        h(SplitterPane, { min: 10 }),
      ],
    })
    expect(filtered.findAll('.ts-splitter-pane')).toHaveLength(1)
    expect(filtered.find('.ts-splitter-pane').text()).toBe('')
  })

  it('collapses panes from the bar and normalises size', async () => {
    const wrapper = mount(Splitter, {
      props: { collapseOnClickBar: true, layout: 'vertical' },
      slots: {
        default: () => [
          h(SplitterPane, { collapsible: true }, () => 'a'),
          h(SplitterPane, { collapsible: true }, () => 'b'),
          h(SplitterPane, { collapsible: true }, () => 'c'),
        ],
      },
    })
    expect(wrapper.findAll('.ts-splitter-bar')).toHaveLength(2)
    await wrapper.findAll('.ts-splitter-bar')[0].trigger('click')
    expect(wrapper.emitted('collapse')?.[0]).toEqual([1, true])
    await wrapper.findAll('.ts-splitter-bar')[1].trigger('click')
    expect(wrapper.emitted('collapse')?.[1]).toEqual([2, true])
    expect(wrapper.findAll('.ts-splitter-pane--collapsed').length).toBe(2)
    await wrapper.findAll('.ts-splitter-bar')[0].trigger('click')
    expect(wrapper.emitted('collapse')?.[2]).toEqual([1, false])
    wrapper.unmount()
  })

  it('renders a standalone pane with custom content', () => {
    const pane = mount(SplitterPane, {
      props: { size: 50 },
      slots: { default: () => h('span', 'standalone') },
    })
    expect(pane.find('.ts-splitter-pane').text()).toBe('standalone')
    pane.unmount()
  })

  it('drags dividers horizontally and vertically', async () => {
    const horizontal = mountSplitter()
    const container = horizontal.find('.ts-splitter').element as HTMLElement
    Object.defineProperty(container, 'clientWidth', { configurable: true, value: 200 })
    await horizontal.find('.ts-splitter-bar').trigger('mousedown', { clientX: 0 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 20 }))
    document.dispatchEvent(new MouseEvent('mouseup'))
    expect(horizontal.emitted('change')).toBeTruthy()
    expect(document.body.style.cursor).toBe('')

    const vertical = mountSplitter({ layout: 'vertical' })
    const containerV = vertical.find('.ts-splitter').element as HTMLElement
    Object.defineProperty(containerV, 'clientHeight', { configurable: true, value: 200 })
    await vertical.find('.ts-splitter-bar').trigger('mousedown', { clientY: 0 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientY: 20 }))
    document.dispatchEvent(new MouseEvent('mouseup'))
    expect(vertical.emitted('change')).toBeTruthy()
    horizontal.unmount()
    vertical.unmount()
  })

  it('ignores drags on non-resizable panes', async () => {
    const wrapper = mount(Splitter, {
      slots: {
        default: () => [h(SplitterPane), h(SplitterPane, { resizable: false })],
      },
    })
    await wrapper.find('.ts-splitter-bar').trigger('mousedown', { clientX: 0 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 10 }))
    document.dispatchEvent(new MouseEvent('mouseup'))
    expect(wrapper.emitted('change')).toBeFalsy()
  })
})

describe('Message gaps', () => {
  it('renders, positions and closes messages', async () => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })
    mount(Message)
    const first = showMessage({ message: 'first', duration: 0 })
    const second = showMessage({
      message: () => h('span', 'second'),
      duration: 0,
      type: 'success',
      showClose: true,
    })
    await flush()
    expect(document.querySelectorAll('.ts-message').length).toBeGreaterThanOrEqual(2)
    expect(document.querySelector('.ts-message--show')).toBeTruthy()
    const closeIcon = document.querySelector('.ts-message__close') as HTMLElement
    closeIcon.click()
    await flush()

    first.close()
    await flush()
    first.close()
    showMessage({ duration: 0 })
    message.success({ message: 's', duration: 0 })
    message.warning({ message: 'w', duration: 0 })
    message.info({ message: 'i', duration: 0 })
    message.error({ message: 'e', duration: 0 })
    await flush()
    expect(document.querySelectorAll('.ts-message').length).toBeGreaterThanOrEqual(3)
    second.close()
    closeAll()
    await flush()
  })

  it('auto closes timed messages and supports string/default options', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })
    mount(Message)
    showMessage('plain-string')
    showMessage({ message: 'default-duration' })
    message.success('s', { duration: 0 })
    message.warning('w')
    message.info('i')
    message.error('e')
    await flush()
    const before = document.querySelectorAll('.ts-message').length
    expect(before).toBeGreaterThan(0)
    vi.advanceTimersByTime(4000)
    await flush()
    expect(document.querySelectorAll('.ts-message').length).toBeLessThan(before)
    closeAll()
    await flush()
  })
})

describe('Notification gaps', () => {
  it('fills defaults and supports object/string quick methods', async () => {
    const plain = showNotification({})
    expect(plain.close).toBeTypeOf('function')
    const str = showNotification('text')
    expect(str.close).toBeTypeOf('function')
    notification.success({ message: 's' })
    notification.warning({ message: 'w' })
    notification.info({ message: 'i' })
    notification.error({ message: 'e' })
    notification.success('s')
    notification.warning('w')
    notification.info('i')
    notification.error('e')
    const closable = showNotification('close-me')
    closable.close()
    const missing = showNotification('unknown')
    missing.close()
    missing.close()
    notification.closeAll()
    closeAllNotifications()
  })
})

describe('MessageBox gaps', () => {
  it('renders alert options, custom icons and rounded cancel', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })
    const promise = alert({
      message: () => h('span', 'fn-message'),
      center: true,
      icon: 'MyIcon',
      title: '',
      showClose: false,
      showCancelButton: true,
      showConfirmButton: false,
      roundButton: true,
    })
    await flush()
    const box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.classList.contains('ts-message-box--center')).toBe(true)
    expect(box.classList.contains('ts-message-box--show')).toBe(true)
    expect(box.querySelector('.ts-message-box__title')).toBeNull()
    expect(box.querySelector('.ts-message-box__headerbtn')).toBeNull()
    expect(box.querySelector('.ts-message-box__header-icon.MyIcon')).toBeTruthy()
    const cancel = Array.from(box.querySelectorAll('button')).find(
      (b) => b.textContent === '取消'
    ) as HTMLButtonElement
    expect(cancel.classList.contains('is-round')).toBe(true)
    cancel.click()
    await expect(promise).rejects.toBe('cancel')
    vi.advanceTimersByTime(300)
    await flush()
  })

  it('confirms with rounded buttons and object titles', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })
    const promise = confirm('m', { title: 'T', roundButton: true })
    await flush()
    const box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__title')?.textContent).toBe('T')
    const ok = Array.from(box.querySelectorAll('button')).find(
      (b) => b.textContent === '确定'
    ) as HTMLButtonElement
    expect(ok.classList.contains('is-round')).toBe(true)
    ok.click()
    await expect(promise).resolves.toEqual({ value: undefined, action: 'confirm' })
    vi.advanceTimersByTime(300)
    await flush()
  })

  it('supports string titles, hidden buttons and empty options', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })
    const promise = alert('message', 'Title')
    await flush()
    let box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__title')?.textContent).toBe('Title')
    const close = box.querySelector('.ts-message-box__headerbtn') as HTMLButtonElement
    close.click()
    await expect(promise).rejects.toBe('cancel')
    vi.advanceTimersByTime(300)
    await flush()

    const noButtons = alert('x', undefined, {
      showConfirmButton: false,
      showCancelButton: false,
      title: 'ObjTitle',
    })
    await flush()
    box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelectorAll('.ts-message-box__btns button')).toHaveLength(0)
    ;(box.querySelector('.ts-message-box__headerbtn') as HTMLButtonElement).click()
    await expect(noButtons).rejects.toBe('cancel')
    vi.advanceTimersByTime(300)
    await flush()

    const empty = confirm({})
    await flush()
    box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__message')?.textContent).toBe('')
    ;(Array.from(box.querySelectorAll('button')).find((b) => b.textContent === '确定') as HTMLButtonElement).click()
    await expect(empty).resolves.toEqual({ value: undefined, action: 'confirm' })
    vi.advanceTimersByTime(300)
    await flush()
  })

  it('validates prompt input with sync and error messages', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })
    const promise = prompt('input', 'PromptTitle')
    await flush()
    const box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__title')?.textContent).toBe('PromptTitle')
    for (let i = 0; i <= 20; i++) _syncInputValue(i, 'synced')
    const ok = () =>
      Array.from(document.querySelectorAll('.ts-message-box__btns button')).find(
        (b) => b.textContent === '确定'
      ) as HTMLButtonElement
    ok().click()
    await expect(promise).resolves.toEqual({ value: 'synced', action: 'confirm' })
    vi.advanceTimersByTime(300)
    await flush()

    const validator = prompt('input', {
      inputValidator: (v: string) => (v === 'ok' ? true : v ? 'bad-value' : false),
    })
    await flush()
    const input = document.querySelector('.ts-message-box__input') as HTMLInputElement
    input.value = 'nope'
    input.dispatchEvent(new Event('input'))
    await nextTick()
    ok().click()
    await nextTick()
    expect(document.querySelector('.ts-message-box__errormsg')?.textContent).toBe('bad-value')
    input.value = ''
    input.dispatchEvent(new Event('input'))
    await nextTick()
    ok().click()
    await nextTick()
    expect(document.querySelector('.ts-message-box__errormsg')?.textContent).toBe('Invalid input')
    input.value = 'ok'
    input.dispatchEvent(new Event('input'))
    await nextTick()
    ok().click()
    await expect(validator).resolves.toEqual({ value: 'ok', action: 'confirm' })
    vi.advanceTimersByTime(300)
    await flush()
  })

  it('invokes beforeClose hooks and supports title overloads', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })

    const hook = vi.fn((_action: string, done: () => void) => done())
    const withHook = confirm('m', { title: 'HookTitle', beforeClose: hook })
    await flush()
    let box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__title')?.textContent).toBe('HookTitle')
    clickButton('确定')
    await expect(withHook).resolves.toEqual({ value: undefined, action: 'confirm' })
    expect(hook).toHaveBeenCalledWith('confirm', expect.any(Function))
    vi.advanceTimersByTime(300)
    await flush()

    const alertObjTitle = alert('a', { title: 'AlertObj', showConfirmButton: false })
    await flush()
    box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__title')?.textContent).toBe('AlertObj')
    ;(box.querySelector('.ts-message-box__headerbtn') as HTMLButtonElement).click()
    await expect(alertObjTitle).rejects.toBe('cancel')
    vi.advanceTimersByTime(300)
    await flush()

    const withOptions = confirm('c', undefined, { title: 'OptTitle', showCancelButton: false })
    await flush()
    box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__title')?.textContent).toBe('OptTitle')
    clickButton('确定')
    await expect(withOptions).resolves.toEqual({ value: undefined, action: 'confirm' })
    vi.advanceTimersByTime(300)
    await flush()

    const stringTitle = confirm('s', 'StringTitle')
    await flush()
    box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__title')?.textContent).toBe('StringTitle')
    clickButton('确定')
    await expect(stringTitle).resolves.toEqual({ value: undefined, action: 'confirm' })
    vi.advanceTimersByTime(300)
    await flush()
  })

  it('supports prompt options, patterns and default input fallback', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })

    const objPrompt = prompt({ message: 'obj', title: 'ObjPrompt', inputValue: 'init' })
    await flush()
    let box = document.querySelector('.ts-message-box') as HTMLElement
    expect(box.querySelector('.ts-message-box__title')?.textContent).toBe('ObjPrompt')
    expect(box.querySelector('.ts-message-box__message')?.textContent).toBe('obj')
    clickButton('确定')
    await expect(objPrompt).resolves.toEqual({ value: '', action: 'confirm' })
    vi.advanceTimersByTime(300)
    await flush()

    const patterned = prompt('pattern', undefined, { inputPattern: /^\d+$/ })
    await flush()
    box = document.querySelector('.ts-message-box') as HTMLElement
    const input = box.querySelector('.ts-message-box__input') as HTMLInputElement
    input.value = 'abc'
    input.dispatchEvent(new Event('input'))
    await nextTick()
    clickButton('确定')
    await nextTick()
    expect(document.querySelector('.ts-message-box__errormsg')?.textContent).toBe('Invalid input')
    input.value = '123'
    input.dispatchEvent(new Event('input'))
    await nextTick()
    clickButton('确定')
    await expect(patterned).resolves.toEqual({ value: '123', action: 'confirm' })
    vi.advanceTimersByTime(300)
    await flush()
  })

  it('distinguishes cancel from close', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })

    const cancelled = confirm('m', { distinguishCancelAndClose: true })
    await flush()
    clickButton('取消')
    await expect(cancelled).resolves.toEqual({ action: 'cancel' })
    vi.advanceTimersByTime(300)
    await flush()

    const closedBox = confirm('m', { distinguishCancelAndClose: true })
    await flush()
    const box = document.querySelector('.ts-message-box') as HTMLElement
    ;(box.querySelector('.ts-message-box__headerbtn') as HTMLButtonElement).click()
    await expect(closedBox).rejects.toBe('close')
    vi.advanceTimersByTime(300)
    await flush()
  })
})

describe('Functional API SSR guards', () => {
  it('returns no-op handlers and cancel results on the server', async () => {
    vi.resetModules()
    vi.stubGlobal('window', undefined)
    const freshMessage = await import('../src/message/index')
    const messageHandler = freshMessage.showMessage('ssr')
    expect(messageHandler.close).toBeTypeOf('function')
    messageHandler.close()

    const freshNotification = await import('../src/notification/index')
    const notificationHandler = freshNotification.showNotification('ssr')
    expect(notificationHandler.close).toBeTypeOf('function')
    notificationHandler.close()

    const freshMessageBox = await import('../src/messagebox/index')
    await expect(freshMessageBox.alert('ssr')).resolves.toBe('cancel')
    await expect(freshMessageBox.prompt('ssr')).resolves.toBe('cancel')
    vi.unstubAllGlobals()
  })
})