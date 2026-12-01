---
page: TsEmpty
title: 空状态
prev: /guide/quick-start
---

# 空状态 · TsEmpty

> TypeScript 原生实现 of Element Plus `TsEmpty`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsEmpty } from 'ts-element'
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
  <TsEmpty></TsEmpty>
</template>

<script setup>
import { TsEmpty } from 'ts-element'

// 空状态 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `description` | `String` | '暂无数据' | — |  |
| `image` | `[String` | 'default' | — |  |
| `imageSize` | `[Number` | undefined | — |  |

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

本组件实现了 Element Plus 的 `TsEmpty` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/empty.html) for upstream reference.
