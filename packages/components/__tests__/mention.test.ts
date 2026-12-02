import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createApp, defineComponent } from 'vue'
import { Mention, MentionPanel, installMention } from '../src/mention/Mention'

describe('Mention', () => {
  it('renders textarea', () => {
    const wrapper = mount(Mention)
    expect(wrapper.find('textarea').exists()).toBe(true)
  })

  it('shows modelValue content', () => {
    const wrapper = mount(Mention, { props: { modelValue: 'hello @world' } })
    expect(wrapper.find('textarea').element.value).toBe('hello @world')
  })

  it('applies placeholder', () => {
    const wrapper = mount(Mention, { props: { placeholder: 'type here...' } })
    expect(wrapper.find('textarea').attributes('placeholder')).toBe('type here...')
  })

  it('supports disabled prop', () => {
    const wrapper = mount(Mention, { props: { disabled: true } })
    expect(wrapper.find('textarea').attributes('disabled')).toBeDefined()
  })

  it('emits update:modelValue on input', async () => {
    const wrapper = mount(Mention)
    const ta = wrapper.find('textarea')
    await ta.setValue('new value')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('installs on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installMention(app)
    expect(app._context.components.TsMention).toBeTruthy()
  })
})

describe('MentionPanel', () => {
  const options = [
    { label: 'Alice', value: 'alice' },
    { label: 'Bob', value: 'bob' },
  ]

  it('renders options and emits select', async () => {
    const wrapper = mount(MentionPanel, { props: { options } })
    const items = wrapper.findAll('.ts-mention-panel__item')
    expect(items).toHaveLength(2)
    await items[1].trigger('click')
    expect(wrapper.emitted('select')![0]).toEqual([options[1]])
  })

  it('defaults to an empty option list', () => {
    const wrapper = mount(MentionPanel)
    expect(wrapper.findAll('.ts-mention-panel__item')).toHaveLength(0)
  })
})
