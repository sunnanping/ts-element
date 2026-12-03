---
page: TsTimeSelect
title: 时间步进
prev: /guide/quick-start
---

# 时间步进 · TsTimeSelect

> TypeScript 原生实现 of Element Plus `TsTimeSelect`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTimeSelect } from 'ts-element-ui'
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
  <TsTimeSelect></TsTimeSelect>
</template>

<script setup>
import { TsTimeSelect } from 'ts-element-ui'

// 时间步进 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `PropType<string \| null>` | null | — | 绑定值，格式 HH:mm */ |
| `start` | `String` | '09:00' | — | 起始时间 HH:mm */ |
| `step` | `String` | '00:30' | — | 步进 HH:mm */ |
| `end` | `String` | '18:00' | — | 结束时间 HH:mm */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `clearable` | `Boolean` | true | — | 是否可清空 */ |
| `placeholder` | `String` | '请选择时间' | — | 占位符 */ |
| `editable` | `Boolean` | true | — | 是否可编辑输入 */ |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |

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

本组件实现了 Element Plus 的 `TsTimeSelect` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/time-select.html) for upstream reference.
