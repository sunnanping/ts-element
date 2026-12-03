---
page: TsCheckbox
title: 多选
prev: /guide/quick-start
---

# 多选 · TsCheckbox

> TypeScript-first implementation of Element Plus `TsCheckbox`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsCheckbox } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Checkbox" source="<TsCheckbox v-model='checked' label='apple'>Apple</TsCheckbox>">
  <TsCheckboxGroup>
    <TsCheckbox v-model="checked" label="apple">Apple</TsCheckbox>
    <TsCheckbox v-model="checked" label="banana">Banana</TsCheckbox>
    <TsCheckbox v-model="checked" label="orange">Orange</TsCheckbox>
  </TsCheckboxGroup>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const checked = ref(['apple'])
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Boolean` | false | — |  |
| `label` | `[String` | '' | — |  |
| `trueValue` | `[String` | undefined | — |  |
| `falseValue` | `[String` | undefined | — |  |
| `disabled` | `Boolean` | false | — |  |
| `indeterminate` | `Boolean` | false | — |  |
| `checked` | `Boolean` | false | — |  |
| `border` | `Boolean` | false | — |  |
| `size` | `PropType<CheckboxSize>` | 'default' | — |  |
| `name` | `String` | '' | — |  |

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

This component implements the Element Plus `TsCheckbox` API. See the [Element Plus docs](https://element-plus.org/en-US/component/checkbox.html) for upstream reference.
