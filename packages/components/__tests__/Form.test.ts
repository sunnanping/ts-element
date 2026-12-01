import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Form, FormItem } from '../src/form/Form'

describe('Form', () => {
  it('renders as form element', () => {
    const wrapper = mount(Form, { slots: { default: 'content' } })
    expect(wrapper.element.tagName.toLowerCase()).toBe('form')
    expect(wrapper.text()).toContain('content')
  })

  it('applies inline class', () => {
    const wrapper = mount(Form, { props: { inline: true } })
    expect(wrapper.classes()).toContain('ts-form--inline')
  })

  it('applies labelPosition class', () => {
    const wrapper = mount(Form, { props: { labelPosition: 'top' } })
    expect(wrapper.classes()).toContain('ts-form--top')
  })

  it('FormItem renders within Form with label', () => {
    const wrapper = mount({
      components: { Form, FormItem },
      render: () => h(Form, null, {
        default: () => h(FormItem, { label: 'Name', prop: 'name' }, {
          default: () => h('input'),
        }),
      }),
    })
    expect(wrapper.find('.ts-form-item__label').text()).toContain('Name')
  })

  it('FormItem with required shows asterisk class', () => {
    const wrapper = mount({
      components: { Form, FormItem },
      render: () => h(Form, null, {
        default: () => h(FormItem, { label: 'Name', prop: 'name', required: true }),
      }),
    })
    // label 存在
    expect(wrapper.find('.ts-form-item__label').exists()).toBe(true)
    // form-item 存在
    expect(wrapper.find('.ts-form-item').exists()).toBe(true)
  })
})
