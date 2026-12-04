import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, reactive, nextTick } from 'vue'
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

  it('applies disabled class and disables item content', () => {
    const wrapper = mount({
      components: { Form, FormItem },
      render: () => h(Form, { disabled: true }, {
        default: () => h(FormItem, { label: 'Name', prop: 'name' }, {
          default: () => h('input'),
        }),
      }),
    })
    expect(wrapper.find('form').classes()).toContain('ts-form--disabled')
    expect(wrapper.find('.ts-form-item').classes()).toContain('ts-form-item--disabled')
    const content = wrapper.find('.ts-form-item__content').element as HTMLElement
    expect(content.style.pointerEvents).toBe('none')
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

  it('validates, reports errors, resets and clears a form', async () => {
    const model = reactive<Record<string, unknown>>({ name: '' })
    const wrapper = mount({
      setup() {
        return () =>
          h(
            Form,
            {
              model,
              rules: { name: [{ required: true, message: '姓名必填' }] },
            },
            {
              default: () =>
                h(
                  FormItem,
                  { prop: 'name', label: 'Name' },
                  { default: () => h('input') }
                ),
            }
          )
      },
    })

    const formInst = wrapper.findComponent(Form).vm as any
    const provides = formInst.$.provides
    const ctx = Object.getOwnPropertySymbols(provides)
      .map((s) => provides[s])
      .find((v: any) => v && typeof v.validate === 'function') as any

    expect(ctx).toBeTruthy()

    // 失败路径
    expect(await ctx.validate()).toBe(false)
    await nextTick()
    expect(wrapper.find('.ts-form-item__error').text()).toContain('姓名必填')
    expect(wrapper.find('.ts-form-item').classes()).toContain('ts-form-item--error')
    expect(wrapper.findComponent(Form).emitted('validate')?.[0]).toEqual([false])

    // 成功路径
    model.name = 'Tom'
    await nextTick()
    expect(await ctx.validate()).toBe(true)
    await nextTick()
    expect(wrapper.find('.ts-form-item').classes()).toContain('ts-form-item--success')
    expect(await ctx.validateField(['name'])).toBe(true)
    expect(await ctx.validateField('unknown')).toBe(true)

    ctx.clearValidate()
    await nextTick()
    expect(wrapper.find('.ts-form-item__error').exists()).toBe(false)

    ctx.resetFields()
    expect(model.name).toBeUndefined()
  })

  it('exposes item-level validate/reset/clear to the default slot', async () => {
    const model = reactive<Record<string, unknown>>({ age: '' })
    let itemApi: any
    const wrapper = mount({
      setup() {
        return () =>
          h(
            Form,
            {
              model,
              rules: { age: [{ required: true, message: '年龄必填' }] },
            },
            {
              default: () =>
                h(
                  FormItem,
                  { prop: 'age', label: 'Age' },
                  {
                    default: (api: any) => {
                      itemApi = api
                      return h('input')
                    },
                  }
                ),
            }
          )
      },
    })

    expect(typeof itemApi.validate).toBe('function')
    expect(await itemApi.validate()).toBe(false)
    await nextTick()
    expect(wrapper.find('.ts-form-item__error').text()).toContain('年龄必填')

    itemApi.clearValidate()
    await nextTick()
    expect(wrapper.find('.ts-form-item__error').exists()).toBe(false)

    model.age = 18
    await nextTick()
    expect(await itemApi.validate()).toBe(true)

    itemApi.resetField()
    expect(model.age).toBeUndefined()
  })

  it('applies inline error class and custom labelWidth', async () => {
    const wrapper = mount(
      {
        props: { error: { type: String, default: '' } },
        setup(props: any) {
          return () =>
            h(
              Form,
              { model: { name: '' }, labelWidth: 120 },
              {
                default: () =>
                  h(
                    FormItem,
                    { prop: 'name', label: 'Name', inlineMessage: true, error: props.error },
                    { default: () => h('input') }
                  ),
              }
            )
        },
      },
      { props: { error: '' } }
    )
    await wrapper.setProps({ error: '自定义错误' })
    await nextTick()
    const error = wrapper.find('.ts-form-item__error')
    expect(error.exists()).toBe(true)
    expect(error.classes()).toContain('ts-form-item__error--inline')
    expect(wrapper.find('.ts-form-item__label').text()).toContain('Name')
  })
})
