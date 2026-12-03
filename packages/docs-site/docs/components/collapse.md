---
page: TsCollapse
title: collapse
prev: /guide/quick-start
---

# collapse · TsCollapse

> TypeScript-first implementation of Element Plus `TsCollapse`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsCollapse } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Collapse" source="<TsCollapse v-model='activeNames'><TsCollapseItem title='Consistency' name='1'>Consistent content.</TsCollapseItem></TsCollapse>">
  <TsCollapse v-model="activeNames">
    <TsCollapseItem title="Consistency" name="1">Consistent content.</TsCollapseItem>
    <TsCollapseItem title="Feedback" name="2">Feedback content.</TsCollapseItem>
  </TsCollapse>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const activeNames = ref(['1'])
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `accordion` | `Boolean` | false | — |  |
| `border` | `Boolean` | true | — |  |

## Emits

| Name | Description |
|------|-------------|
| `value` |  |
| `change` |  |
| `value` |  |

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

This component implements the Element Plus `TsCollapse` API. See the [Element Plus docs](https://element-plus.org/en-US/component/collapse.html) for upstream reference.
