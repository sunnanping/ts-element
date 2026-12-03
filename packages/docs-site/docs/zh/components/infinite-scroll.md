---
page: TsInfiniteScroll
title: 无限滚动
prev: /guide/quick-start
---

# 无限滚动 · TsInfiniteScroll

> TypeScript 原生实现 of Element Plus `TsInfiniteScroll`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsInfiniteScroll } from 'ts-element-ui'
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
  <TsInfiniteScroll></TsInfiniteScroll>
</template>

<script setup>
import { TsInfiniteScroll } from 'ts-element-ui'

// 无限滚动 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `loadMore` | `Function as PropType<() => void>` | — | ✅ | 加载更多函数 */ |
| `distance` | `Number` | 50 | — | 触发距离 px */ |
| `useCapture` | `Boolean` | false | — | 是否使用 capture */ |
| `enabled` | `Boolean` | true | — | 是否启用 */ |
| `complete` | `Boolean` | false | — | 是否已全部加载完 */ |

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

本组件实现了 Element Plus 的 `TsInfiniteScroll` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/infinite-scroll.html) for upstream reference.
