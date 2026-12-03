---
page: TsTreeV2
title: 虚拟化树
prev: /guide/quick-start
---

# 虚拟化树 · TsTreeV2

> TypeScript 原生实现 of Element Plus `TsTreeV2`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTreeV2 } from 'ts-element-ui'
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
  <TsTreeV2></TsTreeV2>
</template>

<script setup>
import { TsTreeV2 } from 'ts-element-ui'

// 虚拟化树 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `data` | `Array as PropType<TreeNodeData[]>` | () => [] | — |  |
| `props` | `Object as PropType<TreePropsConfig>` | () => ({ label: 'label' | — |  |
| `nodeKey` | `String` | '' | — |  |
| `defaultExpandedKeys` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `defaultCheckedKeys` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `showCheckbox` | `Boolean` | false | — |  |
| `checkStrictly` | `Boolean` | false | — |  |
| `highlightCurrent` | `Boolean` | false | — |  |
| `height` | `Number` | 400 | — | 虚拟滚动视口高度 */ |
| `itemHeight` | `Number` | 32 | — | 每项高度 */ |

## 事件

| Name | Description |
|------|-------------|
| `nodeClick` |  |
| `nodeExpand` |  |
| `nodeCollapse` |  |
| `check` |  |
| `checkedKeys` |  |
| `currentChange` |  |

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

本组件实现了 Element Plus 的 `TsTreeV2` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/tree-v2.html) for upstream reference.
