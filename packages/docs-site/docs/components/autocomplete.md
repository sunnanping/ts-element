---
page: TsAutocomplete
title: 自动补全
prev: /guide/quick-start
---

# 自动补全 · TsAutocomplete

> TypeScript-first implementation of Element Plus `TsAutocomplete`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsAutocomplete } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

:::demo
```vue
<template>
  <TsAutocomplete></TsAutocomplete>
</template>

<script setup>
import { TsAutocomplete } from 'ts-element-ui'

// 自动补全 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `String` | '' | — | 绑定值 */ |
| `suggestions` | `Array as PropType<AutocompleteSuggestionItem[]>` | () => [] | — | 静态建议列表 */ |
| `placeholder` | `String` | '请输入' | — | 占位符 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `clearable` | `Boolean` | false | — | 是否可清空 */ |
| `fetchSuggestions` | `Function as PropType<(queryString: string` | undefined | — | 异步获取建议函数 */ |
| `highlightFirstItem` | `Boolean` | true | — | 是否高亮第一项 */ |
| `popperClass` | `String` | '' | — | 弹出层自定义类名 */ |
| `triggerOnFocus` | `Boolean` | true | — | 是否聚焦时触发 */ |
| `selectWhenUnmatched` | `Boolean` | false | — | 是否自动选中 */ |
| `loading` | `Boolean` | false | — | 是否加载中 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |
| `style` | `[String` | '' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `input` |  |
| `select` |  |
| `change` |  |
| `focus` |  |
| `blur` |  |

## Slots

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## Style Customization

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API Compatibility

This component implements the Element Plus `TsAutocomplete` API. See the [Element Plus docs](https://element-plus.org/en-US/component/autocomplete.html) for upstream reference.
