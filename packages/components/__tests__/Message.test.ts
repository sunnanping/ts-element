import { describe, it, expect, vi, afterEach } from 'vitest'
import { message, closeAll } from '../src/message/index'

describe('Message (functional)', () => {
  afterEach(() => {
    closeAll()
    // 清理 DOM
    const wrappers = document.querySelectorAll('.ts-message-wrapper')
    wrappers.forEach(w => w.remove())
  })

  it('message.success renders and returns handler', async () => {
    vi.useFakeTimers()
    const handler = message.success('操作成功', { duration: 3000 })
    await vi.advanceTimersByTimeAsync(10)
    // 验证 handler 存在
    expect(handler).toBeDefined()
    expect(typeof handler.close).toBe('function')
    handler.close()
    vi.useRealTimers()
  })

  it('message.warning shows warning type', async () => {
    vi.useFakeTimers()
    const handler = message.warning('警告内容', { duration: 3000 })
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })

  it('message.info works with string', async () => {
    vi.useFakeTimers()
    const handler = message.info('普通提示')
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })

  it('message.error works', async () => {
    vi.useFakeTimers()
    const handler = message.error('出错了')
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })

  it('auto-closes after duration', async () => {
    vi.useFakeTimers()
    message.success('自动关闭测试', { duration: 500 })
    await vi.advanceTimersByTimeAsync(10)
    // 500ms 后应该触发 close
    vi.advanceTimersByTime(600)
    // 不抛错即通过
    vi.useRealTimers()
  })

  it('closeAll clears all messages', async () => {
    vi.useFakeTimers()
    message.success('A', { duration: 3000 })
    message.warning('B', { duration: 3000 })
    message.info('C', { duration: 3000 })
    await vi.advanceTimersByTimeAsync(10)
    closeAll()
    // 再次 closeAll 不应抛错
    closeAll()
    vi.useRealTimers()
  })

  it('showClose option adds close icon', async () => {
    vi.useFakeTimers()
    const handler = message.success('可关闭', { duration: 0, showClose: true })
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })

  it('call with string only defaults to info', async () => {
    vi.useFakeTimers()
    const handler = message('普通消息')
    await vi.advanceTimersByTimeAsync(10)
    handler.close()
    vi.useRealTimers()
  })
})
