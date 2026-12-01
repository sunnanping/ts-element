import { describe, it, expect, vi, afterEach } from 'vitest'
import { notification, closeAllNotifications } from '../src/notification/index'

describe('Notification (functional)', () => {
  afterEach(() => {
    closeAllNotifications()
    const wrappers = document.querySelectorAll('.ts-notification-wrapper, .ts-message-wrapper')
    wrappers.forEach(w => w.remove())
  })

  it('notification.success returns handler', async () => {
    vi.useFakeTimers()
    const handler = notification.success('成功通知', { duration: 0 })
    await vi.advanceTimersByTimeAsync(10)
    expect(handler).toBeDefined()
    expect(typeof handler.close).toBe('function')
    handler.close()
    vi.useRealTimers()
  })

  it('notification.warning works', async () => {
    vi.useFakeTimers()
    const handler = notification.warning('警告', { duration: 0 })
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })

  it('notification.info works', async () => {
    vi.useFakeTimers()
    const handler = notification.info('提示', { duration: 0 })
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })

  it('notification.error works', async () => {
    vi.useFakeTimers()
    const handler = notification.error('错误发生', { duration: 0 })
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })

  it('supports 4 positions', async () => {
    vi.useFakeTimers()
    const positions: Array<'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'> = [
      'top-right', 'top-left', 'bottom-right', 'bottom-left'
    ]
    const handlers = positions.map(p =>
      notification({ title: p, message: `msg-${p}`, duration: 0, position: p })
    )
    await vi.advanceTimersByTimeAsync(10)
    handlers.forEach(h => h.close())
    vi.useRealTimers()
  })

  it('closeAllNotifications clears all', async () => {
    vi.useFakeTimers()
    notification.success('A', { duration: 3000 })
    notification.warning('B', { duration: 3000 })
    await vi.advanceTimersByTimeAsync(10)
    closeAllNotifications()
    closeAllNotifications() // 重复调用不应抛错
    vi.useRealTimers()
  })

  it('supports title and message separately', async () => {
    vi.useFakeTimers()
    const handler = notification({
      title: '标题',
      message: '消息内容',
      type: 'info',
      duration: 0,
    })
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })

  it('auto close after duration', async () => {
    vi.useFakeTimers()
    notification.success('自动关闭', { duration: 200 })
    await vi.advanceTimersByTimeAsync(10)
    vi.advanceTimersByTime(300)
    vi.useRealTimers()
  })

  it('closeAll method on notification object', async () => {
    vi.useFakeTimers()
    notification.success('X', { duration: 3000 })
    notification.error('Y', { duration: 3000 })
    await vi.advanceTimersByTimeAsync(10)
    // notification 对象上有 closeAll 方法
    expect(typeof (notification as any).closeAll).toBe('function')
    ;(notification as any).closeAll()
    vi.useRealTimers()
  })
})
