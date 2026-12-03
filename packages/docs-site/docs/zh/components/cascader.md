---
page: TsCascader
title: 级联选择
prev: /guide/quick-start
---

# 级联选择 · TsCascader

> TypeScript 原生实现 of Element Plus `TsCascader`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsCascader } from 'ts-element-ui'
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
  <TsCascader></TsCascader>
</template>

<script setup>
import { TsCascader } from 'ts-element-ui'

// 级联选择 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Array` | null | — |  |
| `options` | `Array as PropType<CascaderOption[]>` | () => [] | — |  |
| `props` | `Object as PropType<CascaderPropsConfig>` | () => ({ label: 'label' | — |  |
| `placeholder` | `String` | '请选择' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `clearable` | `Boolean` | false | — |  |
| `filterable` | `Boolean` | false | — |  |
| `checkStrictly` | `Boolean` | false | — |  |
| `emitPath` | `Boolean` | true | — |  |
| `separator` | `String` | ' / ' | — |  |
| `size` | `PropType<CascaderSize>` | 'default' | — |  |
| `showAllLevels` | `Boolean` | true | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `visibleChange` |  |
| `select` |  |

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

本组件实现了 Element Plus 的 `TsCascader` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/cascader.html) for upstream reference.
