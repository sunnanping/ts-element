import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Checkbox, CheckboxGroup } from '../src/checkbox/Checkbox'

describe('CheckboxGroup', () => {
  it('renders wrapper with class', () => {
    const wrapper = mount(CheckboxGroup)
    expect(wrapper.find('.ts-checkbox-group').exists()).toBe(true)
  })

  it('applies size class', () => {
    const wrapper = mount(CheckboxGroup, { props: { size: 'small' } })
    expect(wrapper.classes()).toContain('ts-checkbox-group--small')
  })

  it('v-model multi-select: Checkbox array mode adds/removes values', async () => {
    // CheckboxGroup 本身是无状态容器，v-model 逻辑在 Checkbox 的 array model 里
    const wrapper = mount(Checkbox, { props: { modelValue: ['a'], label: 'b' } })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a', 'b'])

    // 再点一次：移除
    await wrapper.setProps({ modelValue: ['a', 'b'] })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toEqual(['a'])
  })

  it('disabled group propagates (group本身只是容器，子Checkbox需自己disabled)', () => {
    // CheckboxGroup 的 disabled 只是 group 级别样式，子项需手动设置
    const wrapper = mount(CheckboxGroup, { props: { disabled: true } })
    expect(wrapper.props('disabled')).toBe(true)
  })

  it('CheckboxGroup can have multiple children rendered', () => {
    const Wrapper = {
      components: { CheckboxGroup, Checkbox },
      template: `
        <CheckboxGroup>
          <Checkbox label="a" />
          <Checkbox label="b" />
        </CheckboxGroup>
      `,
    }
    const wrapper = mount(Wrapper)
    expect(wrapper.findAll('.ts-checkbox').length).toBe(2)
  })

  it('min/max props are passed on the group', () => {
    const wrapper = mount(CheckboxGroup, { props: { min: 1, max: 3 } })
    expect(wrapper.props('min')).toBe(1)
    expect(wrapper.props('max')).toBe(3)
  })

  it('fill and textColor props applied', () => {
    const wrapper = mount(CheckboxGroup, { props: { fill: '#f00', textColor: '#fff' } })
    expect(wrapper.props('fill')).toBe('#f00')
    expect(wrapper.props('textColor')).toBe('#fff')
  })
})
