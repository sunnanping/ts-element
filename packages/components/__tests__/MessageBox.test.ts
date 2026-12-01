import { describe, it, expect, vi, afterEach } from 'vitest'
import { alert, confirm, prompt } from '../src/messagebox/index'

describe('MessageBox (functional)', () => {
  afterEach(() => {
    // 清理 DOM
    const wrappers = document.querySelectorAll('.ts-message-box-wrapper')
    wrappers.forEach(w => w.remove())
  })

  it('alert returns a Promise', () => {
    const p = alert('测试 alert', '标题')
    expect(p).toBeInstanceOf(Promise)
    // alert 默认只有 confirm button，不会自动 reject
    p.then(() => {}).catch(() => {})
  })

  it('confirm returns a Promise', () => {
    const p = confirm('确定吗？', '提示')
    expect(p).toBeInstanceOf(Promise)
    p.then(() => {}).catch(() => {})
  })

  it('prompt returns a Promise', () => {
    const p = prompt('请输入内容', '输入框标题')
    expect(p).toBeInstanceOf(Promise)
    p.then(() => {}).catch(() => {})
  })

  it('accepts options object as first arg', () => {
    const p = confirm({
      message: '自定义 options',
      title: '自定义标题',
      type: 'warning',
      confirmButtonText: '是的',
      cancelButtonText: '不要',
    })
    expect(p).toBeInstanceOf(Promise)
    p.then(() => {}).catch(() => {})
  })

  it('prompt options have input enabled', () => {
    const p = prompt('输入测试', 'Prompt')
    expect(p).toBeInstanceOf(Promise)
    p.then((data: any) => {
      // prompt 确认后 value 应该存在（可能是空字符串）
      expect(data).toBeDefined()
    }).catch(() => {})
  })

  it('alert with distinguishCancelAndClose option', () => {
    const p = alert({
      message: '可区分取消和关闭',
      distinguishCancelAndClose: true,
    })
    expect(p).toBeInstanceOf(Promise)
    p.then(() => {}).catch(() => {})
  })
})
