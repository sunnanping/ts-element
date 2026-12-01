---
page: TsDescriptions
title: 描述列表
prev: /guide/quick-start
---

# 描述列表 · TsDescriptions

> TypeScript 原生实现 of Element Plus `TsDescriptions`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsDescriptions } from 'ts-element'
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
  <TsDescriptions></TsDescriptions>
</template>

<script setup>
import { TsDescriptions } from 'ts-element'

// 描述列表 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `border` | `Boolean` | false | — |  |
| `column` | `Number` | 3 | — |  |
| `direction` | `PropType<DescriptionsDirection>` | 'horizontal' | — |  |
| `size` | `PropType<DescriptionsSize>` | 'medium' | — |  |
| `title` | `String` | '' | — |  |
| `extra` | `String` | '' | — |  |

## 事件

*暂无事件.*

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

本组件实现了 Element Plus 的 `TsDescriptions` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/descriptions.html) for upstream reference.
