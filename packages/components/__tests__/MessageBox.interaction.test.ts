import { describe, it, expect } from 'vitest'
import { nextTick } from 'vue'
import { alert, confirm, prompt } from '../src/messagebox/index'

async function flush(times = 12) {
  for (let i = 0; i < times; i++) {
    await Promise.resolve()
    await nextTick()
  }
}

function query<T extends Element>(selector: string): T | null {
  return document.querySelector(selector) as T | null
}

describe('MessageBox interactions', () => {
  it('confirm resolves with action confirm', async () => {
    const p = confirm('确定吗？')
    await flush()
    const confirmBtn = query<HTMLButtonElement>('.ts-message-box__btns .ts-button--primary')
    expect(confirmBtn).toBeTruthy()
    confirmBtn!.click()
    await flush()
    await expect(p).resolves.toEqual({ value: undefined, action: 'confirm' })
  })

  it('cancel rejects with cancel', async () => {
    const p = confirm('取消吗？')
    await flush()
    const cancelBtn = query<HTMLButtonElement>('.ts-message-box__btns .ts-button')
    expect(cancelBtn).toBeTruthy()
    cancelBtn!.click()
    await flush()
    await expect(p).rejects.toBe('cancel')
  })

  it('close button rejects with cancel', async () => {
    const p = alert('关闭吗？')
    await flush()
    const closeBtn = query<HTMLButtonElement>('.ts-message-box__headerbtn')
    expect(closeBtn).toBeTruthy()
    closeBtn!.click()
    await flush()
    await expect(p).rejects.toBe('cancel')
  })

  it('distinguishes cancel action from close action', async () => {
    const p = alert({ message: '区分', distinguishCancelAndClose: true, showCancelButton: true })
    await flush()
    query<HTMLButtonElement>('.ts-message-box__btns .ts-button')!.click()
    await flush()
    await expect(p).resolves.toEqual({ action: 'cancel' })

    const p2 = alert({ message: '区分2', distinguishCancelAndClose: true })
    await flush()
    query<HTMLButtonElement>('.ts-message-box__headerbtn')!.click()
    await flush()
    await expect(p2).rejects.toBe('close')
  })

  it('validates prompt input before confirming', async () => {
    const p = prompt({
      message: '请输入姓名',
      inputValidator: (v: string) => (v.trim() ? true : '姓名不能为空'),
    })
    await flush()
    const input = query<HTMLInputElement>('.ts-message-box__input')
    expect(input).toBeTruthy()

    // 空值：显示错误，不关闭
    query<HTMLButtonElement>('.ts-message-box__btns .ts-button--primary')!.click()
    await flush()
    expect(query('.ts-message-box__errormsg')?.textContent).toContain('姓名不能为空')

    // 输入合法值后确认
    input!.value = 'Alice'
    input!.dispatchEvent(new Event('input'))
    await flush()
    expect(query('.ts-message-box__errormsg')).toBeFalsy()
    query<HTMLButtonElement>('.ts-message-box__btns .ts-button--primary')!.click()
    await flush()
    await expect(p).resolves.toEqual({ value: 'Alice', action: 'confirm' })
  })

  it('supports inputPattern validation', async () => {
    const p = prompt({
      message: '请输入数字',
      inputPattern: /^\d+$/,
      inputValidator: undefined,
    })
    await flush()
    const input = query<HTMLInputElement>('.ts-message-box__input')!
    input.value = 'abc'
    input.dispatchEvent(new Event('input'))
    await flush()
    query<HTMLButtonElement>('.ts-message-box__btns .ts-button--primary')!.click()
    await flush()
    expect(query('.ts-message-box__errormsg')?.textContent).toContain('Invalid input')

    input.value = '123'
    input.dispatchEvent(new Event('input'))
    await flush()
    query<HTMLButtonElement>('.ts-message-box__btns .ts-button--primary')!.click()
    await flush()
    await expect(p).resolves.toEqual({ value: '123', action: 'confirm' })
  })

  it('runs beforeClose hook before closing', async () => {
    let calledWith = ''
    const p = confirm({
      message: 'beforeClose',
      beforeClose: (action, done) => {
        calledWith = action
        done()
      },
    })
    await flush()
    query<HTMLButtonElement>('.ts-message-box__btns .ts-button--primary')!.click()
    await flush()
    expect(calledWith).toBe('confirm')
    await expect(p).resolves.toEqual({ value: undefined, action: 'confirm' })
  })
})