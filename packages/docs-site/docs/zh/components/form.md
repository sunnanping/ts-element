---
page: TsForm
title: 表单
prev: /guide/quick-start
---

# 表单 · TsForm

> TypeScript 原生实现 of Element Plus `TsForm`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsForm } from 'ts-element-ui'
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
  <TsForm></TsForm>
</template>

<script setup>
import { TsForm } from 'ts-element-ui'

// 表单 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `model` | `Object as PropType<Record<string` | () => ({}) | — |  |
| `rules` | `Object as PropType<Record<string` | () => ({}) | — |  |
| `labelWidth` | `[String` | '' | — |  |
| `labelPosition` | `PropType<FormLabelPosition>` | 'right' | — |  |
| `labelSuffix` | `String` | ':' | — |  |
| `inline` | `Boolean` | false | — |  |
| `inlineMessage` | `Boolean` | false | — |  |
| `showMessage` | `Boolean` | true | — |  |
| `size` | `PropType<FormSize>` | 'default' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `requireAsteriskPosition` | `PropType<'left' \| 'right'>` | 'left' | — |  |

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

本组件实现了 Element Plus 的 `TsForm` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/form.html) for upstream reference.
