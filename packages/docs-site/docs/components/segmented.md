---
page: TsSegmented
title: 分段
prev: /guide/quick-start
---

# 分段 · TsSegmented

> TypeScript-first implementation of Element Plus `TsSegmented`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSegmented } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Segmented" source="<TsSegmented v-model='segmentedValue' :options='options' />">
  <TsSegmented v-model="segmentedValue" :options="options" />
</DemoBlock>

<script setup>
import { ref } from 'vue'

const options = ['Daily', 'Weekly', 'Monthly']
const segmentedValue = ref('Daily')
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — |  |
| `options` | `Array as PropType<(string \| SegmentedOption)[]>` | () => [] | — |  |
| `size` | `PropType<SegmentedSize>` | 'default' | — |  |
| `block` | `Boolean` | false | — |  |
| `disabled` | `Boolean` | false | — |  |
| `justify` | `Boolean` | false | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |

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

This component implements the Element Plus `TsSegmented` API. See the [Element Plus docs](https://element-plus.org/en-US/component/segmented.html) for upstream reference.
