import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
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
})
