---
page: TsStep
title: 步骤条
prev: /guide/quick-start
---

# 步骤条 · TsStep

> TypeScript 原生实现 of Element Plus `TsStep`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsStep } from 'ts-element'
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
  <TsStep></TsStep>
</template>

<script setup>
import { TsStep } from 'ts-element'

// 步骤条 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `title` | `String` | '' | — |  |
| `description` | `String` | '' | — |  |
| `icon` | `[String` | '' | — |  |
| `status` | `PropType<StepStatus>` | '' | — |  |
| `active` | `Boolean` | true | — |  |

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

本组件实现了 Element Plus 的 `TsStep` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/steps.html) for upstream reference.
