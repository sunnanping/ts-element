---
page: TsSelect
title: 选择器
prev: /guide/quick-start
---

# 选择器 · TsSelect

> TypeScript-first implementation of Element Plus `TsSelect`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSelect } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<ClientOnly>
  <DemoBlock name="Select" source="<TsSelect v-model='value' :options='options' />">
    <TsSelect v-model="value" :options="options" placeholder="Select one" />
  </DemoBlock>
</ClientOnly>

<script setup>
import { ref } from 'vue'

const value = ref('')
const options = [
  { label: 'Option 1', value: 'option1' },
  { label: 'Option 2', value: 'option2' },
  { label: 'Option 3', value: 'option3' },
]
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | undefined | — |  |
| `options` | `Array as PropType<SelectOption[]>` | () => [] | — |  |
| `multiple` | `Boolean` | false | — |  |
| `filterable` | `Boolean` | false | — |  |
| `remote` | `Boolean` | false | — |  |
| `remoteMethod` | `Function as PropType<(query: string) => void>` | undefined | — |  |
| `placeholder` | `String` | '请选择' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `clearable` | `Boolean` | false | — |  |
| `size` | `PropType<SelectSize>` | 'default' | — |  |
| `loading` | `Boolean` | false | — |  |
| `loadingText` | `String` | '加载中' | — |  |
| `noMatchText` | `String` | '无匹配数据' | — |  |
| `noDataText` | `String` | '无数据' | — |  |
| `collapseTags` | `Boolean` | false | — |  |
| `collapseTagsTooltip` | `Boolean` | true | — |  |
| `multipleLimit` | `Number` | 0 | — |  |
| `allowCreate` | `Boolean` | false | — |  |
| `defaultFirstOption` | `Boolean` | false | — |  |
| `placement` | `PropType<'top' \| 'bottom'>` | 'bottom' | — |  |
| `name` | `String` | '' | — |  |
| `empty` | `[String` | '' | — |  |
| `popperClass` | `String` | '' | — |  |
| `popperWidth` | `[String` | '' | — |  |
| `maxCollapseTags` | `Number` | 1 | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |
| `visibleChange` |  |
| `removeTag` |  |
| `clear` |  |
| `blur` |  |
| `focus` |  |
| `filter` |  |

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

This component implements the Element Plus `TsSelect` API. See the [Element Plus docs](https://element-plus.org/en-US/component/select.html) for upstream reference.
