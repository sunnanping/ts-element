import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { PageHeader } from '../src/page-header/PageHeader'

describe('PageHeader', () => {
  it('renders title', () => {
    const wrapper = mount(PageHeader, { props: { title: 'My Page' } })
    expect(wrapper.find('.ts-page-header__title').text()).toBe('My Page')
  })

  it('renders content text', () => {
    const wrapper = mount(PageHeader, { props: { content: 'Page description' } })
    expect(wrapper.find('.ts-page-header__content').text()).toBe('Page description')
  })

  it('renders breadcrumb items', () => {
    const wrapper = mount(PageHeader, {
      props: {
        title: 'Title',
        breadcrumb: [
          { text: 'Home', href: '/' },
          { text: 'List' },
          { text: 'Detail' },
        ],
      },
    })
    const items = wrapper.findAll('.ts-page-header__breadcrumb-item')
    expect(items.length).toBe(3)
    expect(items[0].text()).toBe('Home')
    // items[0] should be an anchor since it has href
    expect(items[0].element.tagName.toLowerCase()).toBe('a')
    expect(items[1].element.tagName.toLowerCase()).toBe('span')
  })

  it('emits back when back icon is clicked', async () => {
    const wrapper = mount(PageHeader, { props: { title: 'T' } })
    await wrapper.find('.ts-page-header__back').trigger('click')
    expect(wrapper.emitted('back')).toBeTruthy()
  })

  it('renders subtitle and tags', () => {
    const wrapper = mount(PageHeader, {
      props: {
        title: 'Main',
        subtitle: 'Sub',
        tags: [{ text: 'Beta', color: 'blue' }],
      },
    })
    expect(wrapper.find('.ts-page-header__subtitle').text()).toBe('Sub')
    expect(wrapper.find('.ts-page-header__tag').text()).toBe('Beta')
  })

  it('hides left section when hidden prop is true', () => {
    const wrapper = mount(PageHeader, {
      props: { title: 'T', content: 'desc', hidden: true },
    })
    // hidden=true 时不应渲染 breadcrumb 和 back
    expect(wrapper.find('.ts-page-header__breadcrumb').exists()).toBe(false)
    expect(wrapper.find('.ts-page-header__back').exists()).toBe(false)
    // content 仍应渲染
    expect(wrapper.find('.ts-page-header__content').exists()).toBe(true)
  })

  it('renders extra content on the right', () => {
    const wrapper = mount(PageHeader, {
      props: { title: 'T', extra: 'Extra Button' },
    })
    expect(wrapper.find('.ts-page-header__extra').text()).toContain('Extra Button')
  })
})
