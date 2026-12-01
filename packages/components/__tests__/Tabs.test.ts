import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Tabs, TabPane } from '../src/tabs/Tabs'

describe('Tabs', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders tablist with role', async () => {
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs>
          <TabPane name="a" label="Tab A">Content A</TabPane>
          <TabPane name="b" label="Tab B">Content B</TabPane>
        </Tabs>
      `,
    })
    await nextTick()
    expect(wrapper.find('[role="tablist"]').exists()).toBe(true)
    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs.length).toBe(2)
  })

  it('activates first tab by default', async () => {
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs>
          <TabPane name="a" label="A">A content</TabPane>
          <TabPane name="b" label="B">B content</TabPane>
        </Tabs>
      `,
    })
    await nextTick()
    const activePane = wrapper.find('.ts-tab-pane--active')
    expect(activePane.text()).toContain('A content')
  })

  it('switches tab on click', async () => {
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs v-model="active">
          <TabPane name="a" label="A">A content</TabPane>
          <TabPane name="b" label="B">B content</TabPane>
        </Tabs>
      `,
      data() { return { active: 'a' } },
    })
    await nextTick()
    const tabs = wrapper.findAll('[role="tab"]')
    await tabs[1].trigger('click')
    await nextTick()
    const activePane = wrapper.find('.ts-tab-pane--active')
    expect(activePane.text()).toContain('B content')
  })

  it('tabClick event emitted', async () => {
    const onTabClick = vi.fn()
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs @tab-click="onTabClick">
          <TabPane name="a" label="A">A</TabPane>
          <TabPane name="b" label="B">B</TabPane>
        </Tabs>
      `,
      methods: { onTabClick },
    })
    await nextTick()
    const tabs = wrapper.findAll('[role="tab"]')
    await tabs[1].trigger('click')
    expect(onTabClick).toHaveBeenCalled()
  })

  it('renders closable tabs', async () => {
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs closable>
          <TabPane name="a" label="A">A</TabPane>
          <TabPane name="b" label="B">B</TabPane>
        </Tabs>
      `,
    })
    await nextTick()
    const closes = wrapper.findAll('.ts-tabs__item-close')
    expect(closes.length).toBe(2)
  })

  it('click close removes tab', async () => {
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs closable>
          <TabPane name="a" label="A">A</TabPane>
          <TabPane name="b" label="B">B</TabPane>
        </Tabs>
      `,
    })
    await nextTick()
    const closes = wrapper.findAll('.ts-tabs__item-close')
    await closes[0].trigger('click', { stopPropagation: () => {} })
    await nextTick()
    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs.length).toBe(1)
  })

  it('renders addable button', async () => {
    const onTabAdd = vi.fn()
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs addable @tab-add="onTabAdd">
          <TabPane name="a" label="A">A</TabPane>
        </Tabs>
      `,
      methods: { onTabAdd },
    })
    await nextTick()
    const addBtn = wrapper.find('.ts-tabs__add')
    expect(addBtn.exists()).toBe(true)
    await addBtn.trigger('click')
    expect(onTabAdd).toHaveBeenCalled()
  })

  it('disabled tab does not activate', async () => {
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs>
          <TabPane name="a" label="A">A</TabPane>
          <TabPane name="b" label="B" disabled>B</TabPane>
        </Tabs>
      `,
    })
    await nextTick()
    const tabs = wrapper.findAll('[role="tab"]')
    await tabs[1].trigger('click')
    await nextTick()
    const activePane = wrapper.find('.ts-tab-pane--active')
    expect(activePane.text()).toContain('A')
  })

  it('tab has aria-controls pointing to tabpanel', async () => {
    const wrapper = mount({
      components: { Tabs, TabPane },
      template: `
        <Tabs>
          <TabPane name="a" label="A">A</TabPane>
        </Tabs>
      `,
    })
    await nextTick()
    const tab = wrapper.find('[role="tab"]')
    expect(tab.attributes('aria-controls')).toBe('ts-tabpanel-a')
    const pane = wrapper.find('[role="tabpanel"]')
    expect(pane.attributes('id')).toBe('ts-tabpanel-a')
  })
})
