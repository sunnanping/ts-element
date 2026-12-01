import type { VNode, App, AppContext } from 'vue'
import { defineComponent, h, ref, reactive, onMounted } from 'vue'
import { createElement, appendToBody, nextFrame, isClient } from '@ts-element/utils'

export type MessageType = 'success' | 'warning' | 'info' | 'error'
export type MessagePosition = 'top' | 'bottom'

export interface MessageOptions {
  message?: string | VNode | (() => VNode)
  type?: MessageType
  icon?: string
  duration?: number
  showClose?: boolean
  center?: boolean
  dangerouslyUseHTMLString?: boolean
  customClass?: string
  offset?: number
  zIndex?: number
  grouping?: boolean
  repeatNum?: number
}

export interface MessageHandler {
  close: () => void
}

interface MessageItem extends Required<Pick<MessageOptions, 'type' | 'duration' | 'showClose' | 'offset' | 'zIndex'>> {
  id: number
  message: string | VNode
  customClass: string
  visible: boolean
  top: number
}

let messageId = 0
const items = reactive<MessageItem[]>([])
const gap = 16
const baseOffset = 20
let baseZIndex = 2000

/**
 * TSElement Message 组件 - 函数式调用
 */
export const Message = defineComponent({
  name: 'TsMessage',
  setup() {
    const containerStyle = 'top: 0; left: 50%; transform: translateX(-50%); position: fixed; z-index: 2000;'
    return () =>
      h(
        'div',
        { class: 'ts-message-container', role: 'alert', 'aria-live': 'polite', style: containerStyle },
        items.map(item =>
          h(MessageItemComponent, {
            key: item.id,
            item,
            onClose: () => close(item.id),
          })
        )
      )
  },
})

const MessageItemComponent = defineComponent({
  name: 'TsMessageItem',
  props: {
    item: { type: Object as () => MessageItem, required: true },
  },
  emits: ['close'],
  setup(props, { emit }) {
    const show = ref(false)

    onMounted(() => {
      nextFrame(() => {
        show.value = true
      })
      const item = props.item
      if (item.duration > 0) {
        setTimeout(() => {
          close(item.id)
        }, item.duration)
      }
    })

    return () => {
      const { item } = props
      return h(
        'div',
        {
          class: [
            'ts-message',
            `ts-message--${item.type}`,
            item.customClass,
            show.value ? 'ts-message--show' : '',
          ],
          style: {
            top: `${item.top}px`,
            zIndex: item.zIndex,
            opacity: show.value ? 1 : 0,
            transform: show.value ? 'translateY(0)' : 'translateY(-20px)',
            transition: 'all 0.3s',
          },
          role: 'alert',
        },
        [
          h('i', { class: `ts-message__icon ts-icon-${messageTypeMap[item.type]}` }),
          h('span', { class: 'ts-message__content' }, item.message),
          item.showClose
            ? h(
                'i',
                {
                  class: 'ts-message__close ts-icon-Close',
                  onClick: () => emit('close'),
                  role: 'button',
                  tabindex: 0,
                  'aria-label': 'close',
                }
              )
            : null,
        ]
      )
    }
  },
})

const messageTypeMap: Record<MessageType, string> = {
  success: 'Success',
  warning: 'Warning',
  info: 'Info',
  error: 'Error',
}

/**
 * 关闭指定消息
 */
function close(id: number) {
  const index = items.findIndex(i => i.id === id)
  if (index === -1) return
  const removed = items.splice(index, 1)[0]
  // 重新计算后续位置
  let prevTop = baseOffset
  items.forEach((item, i) => {
    if (i === 0) {
      item.top = baseOffset
    } else {
      const prevItem = items[i - 1]
      prevTop = prevItem.top + 60 + gap
      item.top = prevTop
    }
  })
  void removed
}

/**
 * 清理所有消息
 */
export function closeAll(): void {
  items.splice(0, items.length)
}

/**
 * 创建消息容器（确保 DOM 上有 container）
 */
let containerEl: HTMLElement | null = null
let containerMounted = false

function ensureContainer() {
  if (!isClient) return
  if (!containerEl) {
    containerEl = createElement('div', 'ts-message-wrapper')
    appendToBody(containerEl)
  }
  if (!containerMounted) {
    containerMounted = true
    import('vue').then(({ createApp }) => {
      const tempApp = createApp(Message)
      tempApp.mount(containerEl!)
    })
  }
}

/**
 * 主调用函数
 */
export function showMessage(options: MessageOptions | string): MessageHandler {
  if (!isClient) {
    return { close: () => void 0 }
  }
  ensureContainer()

  const opts: MessageOptions = typeof options === 'string' ? { message: options } : options

  const id = ++messageId
  const type = opts.type ?? 'info'
  const duration = opts.duration ?? 3000
  const showClose = opts.showClose ?? false
  const offset = opts.offset ?? baseOffset
  const customClass = opts.customClass ?? ''
  const zIndex = opts.zIndex ?? baseZIndex++

  // 计算 top 位置
  let top = offset
  if (items.length > 0) {
    const lastItem = items[items.length - 1]
    top = lastItem.top + 60 + gap
  }

  const item: MessageItem = {
    id,
    message: typeof opts.message === 'function' ? opts.message() : (opts.message ?? ''),
    type,
    duration,
    showClose,
    offset,
    zIndex,
    customClass,
    visible: true,
    top,
  }

  items.push(item)

  return {
    close: () => close(id),
  }
}

// 快捷方法
export const message = Object.assign(showMessage, {
  success: (msg: string | MessageOptions, opts?: MessageOptions) =>
    showMessage(typeof msg === 'string' ? { message: msg, type: 'success', ...opts } : { ...msg, type: 'success' }),
  warning: (msg: string | MessageOptions, opts?: MessageOptions) =>
    showMessage(typeof msg === 'string' ? { message: msg, type: 'warning', ...opts } : { ...msg, type: 'warning' }),
  info: (msg: string | MessageOptions, opts?: MessageOptions) =>
    showMessage(typeof msg === 'string' ? { message: msg, type: 'info', ...opts } : { ...msg, type: 'info' }),
  error: (msg: string | MessageOptions, opts?: MessageOptions) =>
    showMessage(typeof msg === 'string' ? { message: msg, type: 'error', ...opts } : { ...msg, type: 'error' }),
  closeAll,
})

export function installMessage(app: App) {
  app.config.globalProperties.$message = message
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $message: typeof message
  }
}

export default message
