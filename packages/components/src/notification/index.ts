import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch } from 'vue'
import { isClient } from '@ts-element-ui/utils'

export type NotificationType = 'success' | 'warning' | 'info' | 'error'
export type NotificationPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'

export interface NotificationOptions {
  title?: string
  message?: string
  type?: NotificationType
  icon?: string
  duration?: number
  showClose?: boolean
  offset?: number
  position?: NotificationPosition
  zIndex?: number
  customClass?: string
  dangerouslyUseHTMLString?: boolean
  grouping?: boolean
  repeatNum?: number
  onClick?: () => void
  onClose?: () => void
}

interface NotificationItem {
  id: number
  title: string
  message: string
  type: NotificationType
  duration: number
  showClose: boolean
  offset: number
  position: NotificationPosition
  zIndex: number
  customClass: string
  visible: boolean
}

let notifId = 0
const items: NotificationItem[] = []

/**
 * Notification 组件 - 函数式调用
 */
export function showNotification(options: NotificationOptions | string): { close: () => void } {
  if (!isClient) {
    return { close: () => void 0 }
  }
  const opts: NotificationOptions = typeof options === 'string' ? { message: options } : options

  const id = ++notifId
  const item: NotificationItem = {
    id,
    title: opts.title ?? '',
    message: opts.message ?? '',
    type: opts.type ?? 'info',
    duration: opts.duration ?? 4500,
    showClose: opts.showClose ?? true,
    offset: opts.offset ?? 0,
    position: opts.position ?? 'top-right',
    zIndex: opts.zIndex ?? 2000 + id,
    customClass: opts.customClass ?? '',
    visible: true,
  }

  items.push(item)

  if (item.duration > 0) {
    setTimeout(() => closeNotification(id), item.duration)
  }

  return { close: () => closeNotification(id) }
}

export function closeNotification(id: number) {
  const idx = items.findIndex(i => i.id === id)
  if (idx !== -1) items.splice(idx, 1)
}

export function closeAllNotifications() {
  items.splice(0, items.length)
}

const notifTypeMap: Record<NotificationType, string> = {
  success: 'Success',
  warning: 'Warning',
  info: 'Info',
  error: 'Error',
}

export const notification = Object.assign(showNotification, {
  success: (msg: string | NotificationOptions, opts?: NotificationOptions) =>
    showNotification(typeof msg === 'string' ? { message: msg, type: 'success', ...opts } : { ...msg, type: 'success' }),
  warning: (msg: string | NotificationOptions, opts?: NotificationOptions) =>
    showNotification(typeof msg === 'string' ? { message: msg, type: 'warning', ...opts } : { ...msg, type: 'warning' }),
  info: (msg: string | NotificationOptions, opts?: NotificationOptions) =>
    showNotification(typeof msg === 'string' ? { message: msg, type: 'info', ...opts } : { ...msg, type: 'info' }),
  error: (msg: string | NotificationOptions, opts?: NotificationOptions) =>
    showNotification(typeof msg === 'string' ? { message: msg, type: 'error', ...opts } : { ...msg, type: 'error' }),
  closeAll: closeAllNotifications,
})

export function installNotification(app: App) {
  app.config.globalProperties.$notify = notification
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $notify: typeof notification
  }
}

export { items as notificationItems }
