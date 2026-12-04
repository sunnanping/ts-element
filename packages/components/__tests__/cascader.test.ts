import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Cascader } from '../src/cascader/Cascader'

const sampleOptions = [
  {
    label: '中国', value: 'china',
    children: [
      { label: '北京', value: 'beijing' },
      { label: '上海', value: 'shanghai' },
    ],
  },
  { label: '美国', value: 'usa' },
]

describe('Cascader', () => {
  it('renders wrapper with placeholder', () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions } })
    expect(wrapper.find('.ts-cascader').exists()).toBe(true)
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('请选择')
  })

  it('displays selected path when modelValue is provided', () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, modelValue: ['china', 'beijing'] },
    })
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('中国')
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('北京')
  })

  it('applies disabled class', () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions, disabled: true } })
    expect(wrapper.classes()).toContain('ts-cascader--disabled')
  })

  it('opens popper on click', async () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions } })
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(false)
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(true)
  })

  it('shows clear icon when clearable and has value', () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, modelValue: ['china', 'beijing'], clearable: true },
    })
    expect(wrapper.find('.ts-cascader__clear').exists()).toBe(true)
  })

  it('supports filterable prop', () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, filterable: true },
    })
    // filterable prop passes without error
    expect(wrapper.find('.ts-cascader').exists()).toBe(true)
  })

  it('expands to the next column on hover/click and selects a leaf', async () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    await nextTick()

    const firstLevel = wrapper.findAll('.ts-cascader__menu')[0].findAll('.ts-cascader__menu-item')
    await firstLevel[0].trigger('mouseenter')
    await firstLevel[0].trigger('click')
    await nextTick()

    const menus = wrapper.findAll('.ts-cascader__menu')
    expect(menus.length).toBe(2)
    const second = menus[1].findAll('.ts-cascader__menu-item')
    await second[0].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['china', 'beijing']])
    expect(wrapper.emitted('change')?.[0]).toEqual([['china', 'beijing']])
    expect(wrapper.emitted('select')?.[0]).toEqual(['beijing'])
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(false)
  })

  it('emits scalar value when emitPath is false', async () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, emitPath: false },
    })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    const items = wrapper.findAll('.ts-cascader__menu-item')
    // 美国是叶子节点
    await items[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['usa'])
  })

  it('clears value via clear icon', async () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, modelValue: ['china', 'beijing'], clearable: true },
    })
    await wrapper.find('.ts-cascader__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
    expect(wrapper.emitted('change')?.[0]).toEqual([[]])
  })

  it('resolves scalar modelValue to full path', () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, modelValue: 'beijing' },
    })
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('北京')
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('中国')
  })

  it('closes popper when clicking outside', async () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(false)
  })

  it('does not select disabled option', async () => {
    const options = [
      { label: 'A', value: 'a', disabled: true },
      { label: 'B', value: 'b' },
    ]
    const wrapper = mount(Cascader, { props: { options } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    const items = wrapper.findAll('.ts-cascader__menu-item')
    await items[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('filters flattened paths and selects a result', async () => {
    const options = [
      {
        label: '浙江',
        value: 'zhejiang',
        children: [
          {
            label: '杭州',
            value: 'hangzhou',
            children: [
              { label: '西湖', value: 'xihu' },
              { label: '余杭', value: 'yuhang' },
            ],
          },
        ],
      },
      { label: '江苏', value: 'jiangsu', children: [{ label: '南京', value: 'nanjing' }] },
    ]
    const wrapper = mount(Cascader, { props: { options, filterable: true } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')

    const input = wrapper.find('.ts-cascader__search-input')
    expect(input.exists()).toBe(true)

    await input.setValue('杭')
    expect(wrapper.findAll('.ts-cascader__search-item')).toHaveLength(2)

    await input.setValue('西湖')
    const results = wrapper.findAll('.ts-cascader__search-item')
    expect(results).toHaveLength(1)
    expect(results[0].text()).toBe('浙江 / 杭州 / 西湖')

    await results[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['zhejiang', 'hangzhou', 'xihu']])
    expect(wrapper.emitted('select')?.[0]).toEqual(['xihu'])
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(false)
  })

  it('lazy loads children and shows loading state', async () => {
    let resolveChildren: ((children: { label: string; value: string }[]) => void) | undefined
    const lazyLoad = vi.fn((_node, resolve: (children: { label: string; value: string }[]) => void) => {
      resolveChildren = resolve
    })
    const options = [{ label: '浙江', value: 'zhejiang', isLeaf: false }]
    const wrapper = mount(Cascader, {
      props: { options, lazy: true, lazyLoad },
    })

    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    const first = wrapper.findAll('.ts-cascader__menu-item')[0]
    await first.trigger('click')
    await nextTick()

    expect(lazyLoad).toHaveBeenCalledTimes(1)
    expect(wrapper.findAll('.ts-cascader__menu-item')[0].classes()).toContain('is-loading')

    resolveChildren?.([{ label: '杭州', value: 'hangzhou' }])
    await nextTick()

    const menus = wrapper.findAll('.ts-cascader__menu')
    expect(menus).toHaveLength(2)
    const child = menus[1].findAll('.ts-cascader__menu-item')[0]
    await child.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['zhejiang', 'hangzhou']])
  })
})
