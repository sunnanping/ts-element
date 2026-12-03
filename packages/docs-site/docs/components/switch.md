---
page: TsSwitch
title: 开关
prev: /guide/quick-start
---

# 开关 · TsSwitch

> TypeScript-first implementation of Element Plus `TsSwitch`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSwitch } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Switch" source="<TsSwitch v-model='enabled' />">
  <TsSwitch v-model="enabled" />
</DemoBlock>

<script setup>
import { ref } from 'vue'

const enabled = ref(true)
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Boolean` | false | — |  |
| `activeValue` | `[Boolean` | true | — |  |
| `inactiveValue` | `[Boolean` | false | — |  |
| `disabled` | `Boolean` | false | — |  |
| `loading` | `Boolean` | false | — |  |
| `width` | `[String` | 40 | — |  |
| `activeText` | `String` | '' | — |  |
| `inactiveText` | `String` | '' | — |  |
| `activeColor` | `String` | '' | — |  |
| `inactiveColor` | `String` | '' | — |  |
| `borderColor` | `String` | '' | — |  |
| `name` | `String` | '' | — |  |
| `inlinePrompt` | `Boolean` | false | — |  |
| `beforeChange` | `Function as PropType<() => boolean \| Promise<boolean>>` | undefined | — |  |
| `validateEvent` | `Boolean` | true | — |  |

## Emits

*No emits available.*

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

This component implements the Element Plus `TsSwitch` API. See the [Element Plus docs](https://element-plus.org/en-US/component/switch.html) for upstream reference.
