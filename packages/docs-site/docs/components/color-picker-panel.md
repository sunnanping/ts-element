---
page: TsColorPickerPanel
title: 颜色面板
prev: /guide/quick-start
---

# 颜色面板 · TsColorPickerPanel

> TypeScript-first implementation of Element Plus `TsColorPickerPanel`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsColorPickerPanel } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

:::demo
```vue
<template>
  <TsColorPickerPanel></TsColorPickerPanel>
</template>

<script setup>
import { TsColorPickerPanel } from 'ts-element-ui'

// 颜色面板 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `String` | '' | — | 当前选中颜色 */ |
| `presetColors` | `Array as PropType<string[]>` | () => PANEL_PRESET_COLORS | — | 预设色板 */ |
| `showAlpha` | `Boolean` | true | — | 是否展示 alpha 滑块 */ |
| `showPresets` | `Boolean` | true | — | 是否展示预设色板 */ |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |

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

This component implements the Element Plus `TsColorPickerPanel` API. See the [Element Plus docs](https://element-plus.org/en-US/component/color-picker-panel.html) for upstream reference.
