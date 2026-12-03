---
page: TsInputNumber
title: 数字输入
prev: /guide/quick-start
---

# 数字输入 · TsInputNumber

> TypeScript 原生实现 of Element Plus `TsInputNumber`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsInputNumber } from 'ts-element-ui'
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
  <TsInputNumber></TsInputNumber>
</template>

<script setup>
import { TsInputNumber } from 'ts-element-ui'

// 数字输入 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Number as PropType<number \| undefined>` | undefined | — |  |
| `min` | `Number` | -Infinity | — |  |
| `max` | `Number` | Infinity | — |  |
| `step` | `Number` | 1 | — |  |
| `stepStrictly` | `Boolean` | false | — |  |
| `precision` | `Number` | undefined | — |  |
| `disabled` | `Boolean` | false | — |  |
| `controls` | `Boolean` | true | — |  |
| `controlsPosition` | `PropType<InputNumberControlsPosition>` | 'default' | — |  |
| `size` | `PropType<InputNumberSize>` | 'default' | — |  |
| `placeholder` | `String` | '' | — |  |
| `readonly` | `Boolean` | false | — |  |
| `name` | `String` | '' | — |  |
| `maxlength` | `[Number` | undefined | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `blur` |  |
| `focus` |  |
| `input` |  |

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

本组件实现了 Element Plus 的 `TsInputNumber` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/input-number.html) for upstream reference.
