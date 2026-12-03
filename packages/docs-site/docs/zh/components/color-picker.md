---
page: TsColorPicker
title: 颜色选择
prev: /guide/quick-start
---

# 颜色选择 · TsColorPicker

> TypeScript 原生实现 of Element Plus `TsColorPicker`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsColorPicker } from 'ts-element-ui'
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
  <TsColorPicker></TsColorPicker>
</template>

<script setup>
import { TsColorPicker } from 'ts-element-ui'

// 颜色选择 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `String` | '' | — |  |
| `showAlpha` | `Boolean` | false | — |  |
| `colorFormat` | `PropType<ColorFormat>` | 'hex' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `size` | `PropType<ColorPickerSize>` | 'default' | — |  |
| `popperClass` | `String` | '' | — |  |
| `predefine` | `Array as PropType<string[]>` | () => PRESET_COLORS | — |  |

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

本组件实现了 Element Plus 的 `TsColorPicker` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/color-picker.html) for upstream reference.
