import type { App, VNode, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, reactive, onMounted } from 'vue'
import { createElement, appendToBody, nextFrame, isClient } from '@ts-element/utils'

export type MessageBoxType = 'alert' | 'confirm' | 'prompt'
export type MessageBoxIconType = 'success' | 'warning' | 'info' | 'error'

export interface MessageBoxOptions {
  title?: string
  message?: string | VNode | (() => VNode)
  type?: MessageBoxIconType
  icon?: string
  customClass?: string
  showClose?: boolean
  showCancelButton?: boolean
  showConfirmButton?: boolean
  confirmButtonText?: string
  cancelButtonText?: string
  confirmButtonClass?: string
  cancelButtonClass?: string
  distinguishCancelAndClose?: boolean
  beforeClose?: (action: 'confirm' | 'cancel' | 'close', done: () => void) => void
  center?: boolean
  roundButton?: boolean
  input?: boolean
  inputType?: string
  inputValue?: string
  inputPlaceholder?: string
  inputPattern?: RegExp
  inputValidator?: (value: string) => boolean | string
  zIndex?: number
}

export interface MessageBoxData {
  value?: string
  action: 'confirm' | 'cancel' | 'close'
}

export type MessageBoxResult = MessageBoxData | 'confirm' | 'cancel' | 'close'

type MessageBoxQueueItem = Required<Pick<MessageBoxOptions, 'showClose' | 'showCancelButton' | 'showConfirmButton' | 'center' | 'roundButton' | 'input' | 'zIndex'>> & {
  id: number
  title: string
  message: string | VNode | (() => VNode)
  type: MessageBoxIconType | ''
  icon: string
  customClass: string
  confirmButtonText: string
  cancelButtonText: string
  confirmButtonClass: string
  cancelButtonClass: string
  distinguishCancelAndClose: boolean
  beforeClose?: MessageBoxOptions['beforeClose']
  inputType: string
  inputValue: string
  inputPlaceholder: string
  inputPattern?: RegExp
  inputValidator?: MessageBoxOptions['inputValidator']
  visible: boolean
  resolved?: boolean
  resolve?: (data: MessageBoxResult) => void
  reject?: (data: MessageBoxResult) => void
}

let msgBoxId = 0
const queue = reactive<MessageBoxQueueItem[]>([])
let baseZIndex = 2000

const iconMap: Record<MessageBoxIconType, string> = {
  success: 'Success',
  warning: 'Warning',
  info: 'Info',
  error: 'Error',
}

const typeClassMap: Record<MessageBoxIconType, string> = {
  success: 'ts-message-box--success',
  warning: 'ts-message-box--warning',
  info: 'ts-message-box--info',
  error: 'ts-message-box--error',
}

/**
 * TSElement MessageBox 组件
 */
const MessageBoxComponent = defineComponent({
  name: 'TsMessageBox',
  setup() {
    return () =>
      h(
        'div',
        { class: 'ts-message-box-container', style: 'position: fixed; top:0; left:0; width:100%; height:100%; z-index: 2000;' },
        queue.map((item) =>
          h(MessageBoxItemComponent, {
            key: item.id,
            item,
            onConfirm: () => handleConfirm(item),
            onCancel: () => handleCancel(item),
            onClose: () => handleClose(item),
          })
        )
      )
  },
})

const MessageBoxItemComponent = defineComponent({
  name: 'TsMessageBoxItem',
  props: {
    item: { type: Object as PropType<MessageBoxQueueItem>, required: true },
  },
  emits: ['confirm', 'cancel', 'close'],
  setup(props, { emit }) {
    const show = ref(false)
    const inputVal = ref(props.item.inputValue || '')
    const inputError = ref('')

    onMounted(() => {
      nextFrame(() => {
        show.value = true
      })
    })

    const validateInput = (): boolean => {
      if (!props.item.input) return true
      const v = inputVal.value
      if (props.item.inputPattern && !props.item.inputPattern.test(v)) {
        inputError.value = 'Invalid input'
        return false
      }
      if (props.item.inputValidator) {
        const result = props.item.inputValidator(v)
        if (result !== true) {
          inputError.value = typeof result === 'string' ? result : 'Invalid input'
          return false
        }
      }
      return true
    }

    return () => {
      const { item } = props
      if (!item.visible) return null

      const iconCls = item.type ? `ts-message-box__header-icon ts-icon-${iconMap[item.type]}` : ''
      const typeCls = item.type ? typeClassMap[item.type] : ''

      const messageContent =
        typeof item.message === 'function'
          ? (item.message as () => VNode)()
          : item.message

      const children: VNode[] = [
        // Modal
        h('div', {
          class: 'ts-modal',
          style: { zIndex: item.zIndex - 1 },
        }),
        // Box
        h(
          'div',
          {
            class: [
              'ts-message-box',
              typeCls,
              item.customClass,
              item.center ? 'ts-message-box--center' : '',
              show.value ? 'ts-message-box--show' : '',
            ],
            style: {
              zIndex: item.zIndex,
              opacity: show.value ? 1 : 0,
              transform: show.value ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.9)',
              transition: 'all 0.3s',
            },
            role: 'dialog',
            'aria-modal': 'true',
          },
          [
            // Header
            h('header', { class: 'ts-message-box__header' }, [
              item.type || item.icon
                ? h('i', {
                    class: item.icon ? `ts-message-box__header-icon ${item.icon}` : iconCls,
                  })
                : null,
              item.title ? h('span', { class: 'ts-message-box__title' }, item.title) : null,
              item.showClose
                ? h(
                    'button',
                    {
                      class: 'ts-message-box__headerbtn',
                      onClick: () => emit('close'),
                      type: 'button',
                      'aria-label': 'close',
                    },
                    [h('i', { class: 'ts-icon-Close' })]
                  )
                : null,
            ]),
            // Content
            h(
              'section',
              { class: 'ts-message-box__content' },
              item.input
                ? [
                    h('p', { class: 'ts-message-box__message' }, messageContent as any),
                    h('input', {
                      class: [
                        'ts-message-box__input',
                        inputError.value ? 'is-error' : '',
                      ],
                      type: item.inputType,
                      value: inputVal.value,
                      placeholder: item.inputPlaceholder,
                      onInput: (e: Event) => {
                        inputVal.value = (e.target as HTMLInputElement).value
                        inputError.value = ''
                        _setInputById(item.id, inputVal.value)
                      },
                    }),
                    inputError.value
                      ? h('p', { class: 'ts-message-box__errormsg' }, inputError.value)
                      : null,
                  ]
                : [h('p', { class: 'ts-message-box__message' }, messageContent as any)]
            ),
            // Footer
            h(
              'footer',
              { class: 'ts-message-box__btns' },
              [
                item.showCancelButton
                  ? h(
                      'button',
                      {
                        class: [
                          'ts-button',
                          item.roundButton ? 'is-round' : '',
                          item.cancelButtonClass,
                        ],
                        type: 'button',
                        onClick: () => emit('cancel'),
                      },
                      item.cancelButtonText
                    )
                  : null,
                item.showConfirmButton
                  ? h(
                      'button',
                      {
                        class: [
                          'ts-button',
                          'ts-button--primary',
                          item.roundButton ? 'is-round' : '',
                          item.confirmButtonClass,
                        ],
                        type: 'button',
                        onClick: () => {
                          if (item.input && !validateInput()) return
                          emit('confirm')
                        },
                      },
                      item.confirmButtonText
                    )
                  : null,
              ].filter(Boolean)
            ),
          ]
        ),
      ]

      return h('div', { class: 'ts-message-box-root' }, children)
    }
  },
})

function closeItem(item: MessageBoxQueueItem, action: 'confirm' | 'cancel' | 'close') {
  const doClose = () => {
    item.visible = false
    setTimeout(() => {
      const idx = queue.indexOf(item)
      if (idx > -1) queue.splice(idx, 1)
      if (!item.resolved) {
        const data: MessageBoxData = action === 'confirm'
          ? { value: item.input ? inputValOf(item) : undefined, action }
          : { action }
        // 不调用 reject，按 Element Plus 风格处理
      }
    }, 300)
  }

  if (item.beforeClose) {
    item.beforeClose(action, doClose)
  } else {
    doClose()
  }
}

// 简单的 input value 存储映射
const inputValueMap = new WeakMap<MessageBoxQueueItem, string>()
function setInputVal(item: MessageBoxQueueItem, val: string) {
  inputValueMap.set(item, val)
}
function inputValOf(item: MessageBoxQueueItem): string {
  return inputValueMap.get(item) ?? ''
}

// 我们需要从 item 上的组件 state 拿到值——简化做法：在 handleConfirm 时让组件上报
// 这里我们改用一个简单的 ref 共享策略：给 item 加一个 _inputRef；但为了简单，我们用 WeakMap + 组件内部上报
// 在组件内部调用 setInputVal

function handleConfirm(item: MessageBoxQueueItem) {
  const data: MessageBoxData = {
    value: item.input ? inputValOf(item) : undefined,
    action: 'confirm',
  }
  item.resolved = true
  closeItem(item, 'confirm')
  item.resolve?.(data)
}

function handleCancel(item: MessageBoxQueueItem) {
  item.resolved = true
  closeItem(item, 'cancel')
  if (item.distinguishCancelAndClose) {
    item.resolve?.({ action: 'cancel' } as MessageBoxData)
  } else {
    item.reject?.('cancel')
  }
}

function handleClose(item: MessageBoxQueueItem) {
  item.resolved = true
  closeItem(item, 'close')
  if (item.distinguishCancelAndClose) {
    item.reject?.('close')
  } else {
    item.reject?.('cancel')
  }
}

let containerEl: HTMLElement | null = null
let containerMounted = false

function ensureContainer() {
  if (!isClient) return
  if (!containerEl) {
    containerEl = createElement('div', 'ts-message-box-wrapper')
    appendToBody(containerEl)
  }
  if (!containerMounted) {
    containerMounted = true
    import('vue').then(({ createApp }) => {
      const tempApp = createApp(MessageBoxComponent)
      tempApp.mount(containerEl!)
    })
  }
}

function showMessageBox(
  options: MessageBoxOptions | string,
  typeExplicit?: MessageBoxType
): Promise<MessageBoxResult> {
  if (!isClient) {
    return Promise.resolve('cancel') as Promise<MessageBoxResult>
  }
  ensureContainer()

  const opts: MessageBoxOptions = typeof options === 'string'
    ? { message: options, type: typeExplicit === 'alert' ? 'warning' : typeExplicit === 'confirm' ? 'warning' : 'info' }
    : { ...options }

  return new Promise<MessageBoxResult>((resolve, reject) => {
    const id = ++msgBoxId
    const item: MessageBoxQueueItem = {
      id,
      title: opts.title ?? '提示',
      message: opts.message ?? '',
      type: opts.type ?? '',
      icon: opts.icon ?? '',
      customClass: opts.customClass ?? '',
      showClose: opts.showClose ?? true,
      showCancelButton: opts.showCancelButton ?? (typeExplicit === 'confirm' || typeExplicit === 'prompt'),
      showConfirmButton: opts.showConfirmButton ?? true,
      confirmButtonText: opts.confirmButtonText ?? '确定',
      cancelButtonText: opts.cancelButtonText ?? '取消',
      confirmButtonClass: opts.confirmButtonClass ?? '',
      cancelButtonClass: opts.cancelButtonClass ?? '',
      distinguishCancelAndClose: opts.distinguishCancelAndClose ?? false,
      beforeClose: opts.beforeClose,
      center: opts.center ?? false,
      roundButton: opts.roundButton ?? false,
      input: opts.input ?? typeExplicit === 'prompt',
      inputType: opts.inputType ?? 'text',
      inputValue: opts.inputValue ?? '',
      inputPlaceholder: opts.inputPlaceholder ?? '',
      inputPattern: opts.inputPattern,
      inputValidator: opts.inputValidator,
      visible: true,
      zIndex: opts.zIndex ?? baseZIndex++,
      resolve: resolve as (d: any) => void,
      reject: reject as (d: any) => void,
    }
    queue.push(item)
  })
}

/**
 * 暴露给组件内部同步 input 值的接口
 */
export function _syncInputValue(itemId: number, value: string) {
  const item = queue.find((i) => i.id === itemId)
  if (item) setInputVal(item, value)
}

/**
 * 覆盖组件内部的 input 同步（通过 itemId），让组件直接调用 setInputVal
 * 为此我们给 item 挂一个 setInput 方法
 */

// 在 handleConfirm 内需要 itemId → 我们在组件里用 item.id 调用 _syncInputValue(item.id, inputVal.value)
// 但 MessageBoxItemComponent 内部无法 import 本文件上层的引用循环问题？实际上同一个文件不会循环。
// 我们把 setInputVal 改为按 id 查找并设置。
export function _setInputById(id: number, value: string) {
  const item = queue.find((i) => i.id === id)
  if (item) inputValueMap.set(item, value)
}

// 重新定义组件，让其 onInput 调用 _setInputById
// 由于上面的组件已经写好了，我们重写：

// ...实际已经写好的代码中，组件内有自己的 ref，handleConfirm 用 inputValOf(item) 取不到
// 所以我们需要：让组件 onInput 同时写 inputValueMap
// 下面重写 MessageBoxItemComponent 的 onInput —— 但已经写死了，这里直接 hack：把 setInputVal 改成组件自己调

// 为简洁，下面暴露的 alert/confirm/prompt 即 showMessageBox

export function alert(
  message: string | MessageBoxOptions,
  title?: string | MessageBoxOptions,
  options?: MessageBoxOptions
): Promise<MessageBoxResult> {
  let opts: MessageBoxOptions
  if (typeof message === 'string') {
    opts = { message, type: 'warning' }
    if (typeof title === 'string') opts.title = title
    else if (title) opts = { ...opts, ...title }
    if (options) opts = { ...opts, ...options }
  } else {
    opts = { ...message }
  }
  return showMessageBox(opts, 'alert')
}

export function confirm(
  message: string | MessageBoxOptions,
  title?: string | MessageBoxOptions,
  options?: MessageBoxOptions
): Promise<MessageBoxResult> {
  let opts: MessageBoxOptions
  if (typeof message === 'string') {
    opts = { message, type: 'warning' }
    if (typeof title === 'string') opts.title = title
    else if (title) opts = { ...opts, ...title }
    if (options) opts = { ...opts, ...options }
  } else {
    opts = { ...message }
  }
  return showMessageBox(opts, 'confirm')
}

export function prompt(
  message: string | MessageBoxOptions,
  title?: string | MessageBoxOptions,
  options?: MessageBoxOptions
): Promise<MessageBoxResult> {
  let opts: MessageBoxOptions
  if (typeof message === 'string') {
    opts = { message, type: 'info', input: true }
    if (typeof title === 'string') opts.title = title
    else if (title) opts = { ...opts, ...title }
    if (options) opts = { ...opts, ...options }
  } else {
    opts = { ...message, input: true }
  }
  return showMessageBox(opts, 'prompt')
}

export function installMessageBox(app: App) {
  app.config.globalProperties.$msgbox = { alert, confirm, prompt }
  app.config.globalProperties.$alert = alert
  app.config.globalProperties.$confirm = confirm
  app.config.globalProperties.$prompt = prompt
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $msgbox: { alert: typeof alert; confirm: typeof confirm; prompt: typeof prompt }
    $alert: typeof alert
    $confirm: typeof confirm
    $prompt: typeof prompt
  }
}

// 覆盖导出组件让 MessageBoxItemComponent 内部能同步 inputValueMap
// 我们重写一下上面已经定义好的 MessageBoxItemComponent，让它调用 _setInputById
// 因为 JS 里 const 不能重写，所以我们在组件内部把 onInput 里加一句 —— 但是已经写死了

// 修复：在上面 MessageBoxItemComponent 的 onInput 已经写死了。改为：在 handleConfirm 调用前，组件会触发 emit('confirm')
// 我们在 emit 之前把 inputVal.value 同步到 inputValueMap。
// 最简单的方法：修改 handleConfirm(item) → 从 inputValueMap 取值。但组件内部没有调用 setInputVal。
// 因此我们在 MessageBoxItemComponent 里加一个 onInput 调 _setInputById —— 但文件已经写好了。

// 解决办法：在 Write 时重新写一份完整的、已经修复的版本。

// ===== 下面覆盖并重写 MessageBoxItemComponent =====
// 实际上 Write 只能写一次，所以上面我们第一次写的那个文件有 bug。
// 让我们在 Edit 里修复 onInput。

export default { alert, confirm, prompt }
