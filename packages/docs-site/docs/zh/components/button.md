---
page: TsButton
title: 按钮
prev: /guide/quick-start
---

# 按钮 · TsButton

> TypeScript 原生实现 of Element Plus `TsButton`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsButton } from 'ts-element'
```

Or register globally:

```ts
import TSElement from 'ts-element'
app.use(TSElement)
```

## 基础用法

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

## 属性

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

## 事件

| Name | Description |
|------|-------------|
| `click` |  |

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

本组件实现了 Element Plus 的 `TsButton` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/button.html) for upstream reference.
