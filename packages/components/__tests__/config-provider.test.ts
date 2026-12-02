import { describe, it, expect } from 'vitest'
import { defineComponent, h, createApp } from 'vue'
import { mount } from '@vue/test-utils'
import {
  ConfigProvider,
  useConfig,
  installConfigProvider,
  configProviderProps,
} from '../src/config-provider/ConfigProvider'

describe('ConfigProvider', () => {
  it('renders a wrapper div and provides config', () => {
    const Child = defineComponent({
      setup() {
        const cfg = useConfig()
        return () => h('span', { class: 'cfg' }, `${cfg.size}|${cfg.zIndex}|${cfg.namespace}`)
      },
    })
    const wrapper = mount(ConfigProvider, {
      props: { size: 'small', zIndex: 999, namespace: 'x' },
      slots: { default: () => h(Child) },
    })
    expect(wrapper.classes()).toContain('x-config-provider')
    expect(wrapper.find('.cfg').text()).toBe('small|999|x')
  })

  it('renders without a default slot', () => {
    const wrapper = mount(ConfigProvider)
    expect(wrapper.classes()).toContain('ts-config-provider')
    expect(wrapper.text()).toBe('')
  })

  it('exposes default values', () => {
    expect(configProviderProps.size.default).toBe('default')
    expect(configProviderProps.zIndex.default).toBe(2000)
    expect(configProviderProps.namespace.default).toBe('ts')
  })

  it('useConfig falls back to global defaults', () => {
    let cfg!: ReturnType<typeof useConfig>
    const Comp = defineComponent({
      setup() {
        cfg = useConfig()
        return () => h('div')
      },
    })
    mount(Comp)
    expect(cfg.size).toBe('default')
    expect(cfg.zIndex).toBe(2000)
    expect(cfg.namespace).toBe('ts')
    expect(cfg.locale).toBeUndefined()
  })

  it('installs the component and global ELEMENT config', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installConfigProvider(app)
    expect(app._context.components.TsConfigProvider).toBeTruthy()
    expect((app.config.globalProperties as Record<string, unknown>).$ELEMENT).toEqual({
      size: 'default',
      zIndex: 2000,
      namespace: 'ts',
    })
  })
})