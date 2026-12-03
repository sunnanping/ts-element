---
page: TsTransfer
title: 穿梭框
prev: /guide/quick-start
---

# 穿梭框 · TsTransfer

> TypeScript 原生实现 of Element Plus `TsTransfer`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTransfer } from 'ts-element-ui'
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
  <TsTransfer></TsTransfer>
</template>

<script setup>
import { TsTransfer } from 'ts-element-ui'

// 穿梭框 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `data` | `Array as PropType<TransferItem[]>` | () => [] | — |  |
| `titles` | `Array as PropType<string[]>` | () => ['列表1' | — |  |
| `filterable` | `Boolean` | false | — |  |
| `filterPlaceholder` | `String` | '请输入搜索内容' | — |  |
| `filterMethod` | `Function as PropType<(query: string` | undefined | — |  |
| `targetOrder` | `PropType<TransferTargetOrder>` | 'original' | — |  |
| `leftDefaultChecked` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `rightDefaultChecked` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |

## 事件

| Name | Description |
|------|-------------|
| `value` |  |
| `change` |  |
| `value` |  |
| `leftCheckChange` |  |
| `keys` |  |
| `checkedKeys` |  |
| `rightCheckChange` |  |
| `keys` |  |
| `checkedKeys` |  |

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

本组件实现了 Element Plus 的 `TsTransfer` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/transfer.html) for upstream reference.
