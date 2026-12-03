---
page: TsUpload
title: 上传
prev: /guide/quick-start
---

# 上传 · TsUpload

> TypeScript 原生实现 of Element Plus `TsUpload`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsUpload } from 'ts-element-ui'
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
  <TsUpload></TsUpload>
</template>

<script setup>
import { TsUpload } from 'ts-element-ui'

// 上传 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `action` | `String` | '' | — |  |
| `multiple` | `Boolean` | false | — |  |
| `drag` | `Boolean` | false | — |  |
| `autoUpload` | `Boolean` | true | — |  |
| `showFileList` | `Boolean` | true | — |  |
| `limit` | `Number` | 0 | — |  |
| `accept` | `String` | '' | — |  |
| `headers` | `Object as PropType<Record<string` | () => ({}) | — |  |
| `data` | `Object as PropType<Record<string` | () => ({}) | — |  |
| `name` | `String` | 'file' | — |  |
| `method` | `PropType<UploadHttpMethod>` | 'POST' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `success` |  |
| `error` |  |
| `progress` |  |
| `change` |  |
| `remove` |  |
| `exceed` |  |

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

本组件实现了 Element Plus 的 `TsUpload` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/upload.html) for upstream reference.
