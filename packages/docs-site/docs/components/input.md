---
page: TsInput
title: 输入框
prev: /guide/quick-start
---

# 输入框 · TsInput

> TypeScript-first implementation of Element Plus `TsInput`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsInput } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Input" source="<TsInput v-model='text' placeholder='Type something...' clearable />">
  <TsInput v-model="text" placeholder="Type something..." clearable />
  <p style="margin: 12px 0 0; font-size: 13px; color: var(--vp-c-text-2)">
    Current value: {{ text || '(empty)' }}
  </p>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const text = ref('')
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — |  |
| `type` | `PropType<InputType>` | 'text' | — |  |
| `size` | `PropType<InputSize>` | 'default' | — |  |
| `placeholder` | `String` | '' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `clearable` | `Boolean` | false | — |  |
| `showPassword` | `Boolean` | false | — |  |
| `readonly` | `Boolean` | false | — |  |
| `maxlength` | `Number` | undefined | — |  |
| `minlength` | `Number` | undefined | — |  |
| `autofocus` | `Boolean` | false | — |  |
| `autocomplete` | `String` | 'off' | — |  |
| `name` | `String` | '' | — |  |
| `form` | `String` | '' | — |  |
| `max` | `[String` | undefined | — |  |
| `min` | `[String` | undefined | — |  |
| `step` | `[String` | undefined | — |  |
| `prefixIcon` | `[String` | '' | — |  |
| `suffixIcon` | `[String` | '' | — |  |
| `prefix` | `[String` | '' | — |  |
| `suffix` | `[String` | '' | — |  |
| `prepend` | `[String` | '' | — |  |
| `append` | `[String` | '' | — |  |
| `inputStyle` | `Object as PropType<CSSProperties>` | () => ({}) | — |  |
| `autosize` | `[Boolean` | false | — |  |
| `resize` | `PropType<'none' \| 'both' \| 'horizontal' \| 'vertical'>` | 'none' | — |  |
| `validateEvent` | `Boolean` | true | — |  |
| `tabindex` | `[String` | undefined | — |  |

## Emits

| Name | Description |
|------|-------------|
| `focus` |  |
| `blur` |  |
| `input` |  |
| `change` |  |
| `clear` |  |
| `keydown` |  |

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

This component implements the Element Plus `TsInput` API. See the [Element Plus docs](https://element-plus.org/en-US/component/input.html) for upstream reference.
