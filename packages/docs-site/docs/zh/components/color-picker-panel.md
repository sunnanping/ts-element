---
page: TsColorPickerPanel
title: 颜色面板
prev: /guide/quick-start
---

# 颜色面板 · TsColorPickerPanel

> TypeScript 原生实现 of Element Plus `TsColorPickerPanel`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsColorPickerPanel } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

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

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `String` | '' | — | 当前选中颜色 */ |
| `presetColors` | `Array as PropType<string[]>` | () => PANEL_PRESET_COLORS | — | 预设色板 */ |
| `showAlpha` | `Boolean` | true | — | 是否展示 alpha 滑块 */ |
| `showPresets` | `Boolean` | true | — | 是否展示预设色板 */ |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |

## 插槽

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## 样式定制

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API 兼容性

本组件实现了 Element Plus 的 `TsColorPickerPanel` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/color-picker-panel.html) for upstream reference.
