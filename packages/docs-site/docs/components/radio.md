---
page: TsRadio
title: 单选
prev: /guide/quick-start
---

# 单选 · TsRadio

> TypeScript-first implementation of Element Plus `TsRadio`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsRadio } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Radio" source="<TsRadioGroup><TsRadio v-model='picked' label='A'>A</TsRadio></TsRadioGroup>">
  <TsRadioGroup>
    <TsRadio v-model="picked" label="Option A">Option A</TsRadio>
    <TsRadio v-model="picked" label="Option B">Option B</TsRadio>
    <TsRadio v-model="picked" label="Option C">Option C</TsRadio>
  </TsRadioGroup>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const picked = ref('Option A')
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — |  |
| `label` | `[String` | '' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `border` | `Boolean` | false | — |  |
| `size` | `PropType<RadioSize>` | 'default' | — |  |
| `name` | `String` | '' | — |  |
| `value` | `[String` | '' | — |  |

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

This component implements the Element Plus `TsRadio` API. See the [Element Plus docs](https://element-plus.org/en-US/component/radio.html) for upstream reference.
