---
page: TsButton
title: 按钮
prev: /guide/quick-start
---

# 按钮 · TsButton

> TypeScript-first implementation of Element Plus `TsButton`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsButton } from 'ts-element'
```

Or register globally:

```ts
import TSElement from 'ts-element'
app.use(TSElement)
```

## Basic Usage

:::demo
```vue
<template>
  <TsButton>Default</TsButton>
  <TsButton type="primary">Primary</TsButton>
  <TsButton type="success">Success</TsButton>
  <TsButton type="warning">Warning</TsButton>
  <TsButton type="danger">Danger</TsButton>
</template>

<script setup>
import { TsButton } from 'ts-element'
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `type` | `PropType<ButtonType>` | 'default' | — | 按钮类型 */ |
| `size` | `PropType<ButtonSize>` | 'default' | — | 按钮尺寸 */ |
| `plain` | `Boolean` | false | — | 是否朴素按钮 */ |
| `round` | `Boolean` | false | — | 是否圆角按钮 */ |
| `circle` | `Boolean` | false | — | 是否圆形按钮 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `loading` | `Boolean` | false | — | 是否加载中 */ |
| `icon` | `[String` | '' | — | 图标（SVG 组件名或字符串） */ |
| `class` | `[String` | '' | — | 自定义类名 */ |
| `style` | `[String` | '' | — | 自定义样式 */ |
| `nativeType` | `PropType<'button' \| 'submit' \| 'reset'>` | 'button' | — | 原生 type 属性 */ |
| `text` | `Boolean` | false | — | 是否显示文字（仅 circle 模式） */ |

## Emits

| Name | Description |
|------|-------------|
| `click` |  |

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

This component implements the Element Plus `TsButton` API. See the [Element Plus docs](https://element-plus.org/en-US/component/button.html) for upstream reference.
