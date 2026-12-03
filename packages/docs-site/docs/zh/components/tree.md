---
page: TsTree
title: 树
prev: /guide/quick-start
---

# 树 · TsTree

> TypeScript 原生实现 of Element Plus `TsTree`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTree } from 'ts-element-ui'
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
  <TsTree></TsTree>
</template>

<script setup>
import { TsTree } from 'ts-element-ui'

// 树 — replace with real props for your use case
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
| `draggable` | `Boolean` | false | — |  |
| `expandOnClickNode` | `Boolean` | false | — |  |
| `highlightCurrent` | `Boolean` | false | — |  |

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

本组件实现了 Element Plus 的 `TsTree` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/tree.html) for upstream reference.
