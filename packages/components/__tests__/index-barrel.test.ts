import { describe, it, expect } from 'vitest'
import { createApp } from 'vue'
import TsElement, { install } from '../src/index'
import * as Components from '../src/index'

describe('components index barrel', () => {
  it('exposes install and default export', () => {
    expect(typeof install).toBe('function')
    expect(typeof TsElement.install).toBe('function')
  })

  it('exports core components', () => {
    expect(Components.Button).toBeTruthy()
    expect(Components.Input).toBeTruthy()
    expect(Components.InputNumber).toBeTruthy()
    expect(Components.Autocomplete).toBeTruthy()
    expect(Components.TreeSelect).toBeTruthy()
    expect(Components.SelectV2).toBeTruthy()
    expect(Components.Typography).toBeTruthy()
    expect(Components.Statistic).toBeTruthy()
    expect(Components.Link).toBeTruthy()
    expect(Components.Drawer).toBeTruthy()
    expect(Components.Segmented).toBeTruthy()
  })

  it('exports layout and token components', () => {
    expect(Components.Border).toBeTruthy()
    expect(Components.Color).toBeTruthy()
    expect(Components.Collapse).toBeTruthy()
    expect(Components.Breadcrumb).toBeTruthy()
    expect(Components.TimeSelect).toBeTruthy()
    expect(Components.Backtop).toBeTruthy()
    expect(Components.Affix).toBeTruthy()
    expect(Components.Anchor).toBeTruthy()
    expect(Components.Row).toBeTruthy()
    expect(Components.Col).toBeTruthy()
  })

  it('registers components on a vue app', () => {
    const app = createApp({ render: () => null })
    install(app)
    const globalComponents = app._context.components
    expect(Object.keys(globalComponents).length).toBeGreaterThan(50)
    expect(globalComponents.TsButton || globalComponents.TsInput).toBeTruthy()
    expect(app.config.globalProperties.$message).toBeTruthy()
    expect(app.config.globalProperties.$notify).toBeTruthy()
  })
})