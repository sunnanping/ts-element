---
page: TsSelectV2
title: select-v2
prev: /guide/quick-start
---

# select-v2 · TsSelectV2

> TypeScript 原生实现 of Element Plus `TsSelectV2`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsSelectV2 } from 'ts-element-ui'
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
  <TsSelectV2></TsSelectV2>
</template>

<script setup>
import { TsSelectV2 } from 'ts-element-ui'

// select-v2 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `height` | `Number` | 274 | — | 下拉面板高度（px） */ |
| `itemHeight` | `Number` | 34 | — | 每项高度（px） */ |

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

本组件实现了 Element Plus 的 `TsSelectV2` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/select-v2.html) for upstream reference.
