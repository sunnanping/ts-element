---
page: TsTabPane
title: 标签页
prev: /guide/quick-start
---

# 标签页 · TsTabPane

> TypeScript-first implementation of Element Plus `TsTabPane`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTabPane } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Tabs" source="<TsTabs v-model='active'><TsTabPane label='One' name='one'>...</TsTabPane></TsTabs>">
  <TsTabs v-model="active">
    <TsTabPane label="Tab One" name="one">Content of tab one</TsTabPane>
    <TsTabPane label="Tab Two" name="two">Content of tab two</TsTabPane>
  </TsTabs>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const active = ref('one')
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — |  |
| `type` | `PropType<TabsType>` | '' | — |  |
| `closable` | `Boolean` | false | — |  |
| `addable` | `Boolean` | false | — |  |
| `tabPosition` | `PropType<'top' \| 'right' \| 'bottom' \| 'left'>` | 'top' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `tabClick` |  |
| `tabRemove` |  |
| `tabAdd` |  |

## Slots

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## Style Customization

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API Compatibility

This component implements the Element Plus `TsTabPane` API. See the [Element Plus docs](https://element-plus.org/en-US/component/tabs.html) for upstream reference.
