---
page: TsPagination
title: 分页
prev: /guide/quick-start
---

# 分页 · TsPagination

> TypeScript-first implementation of Element Plus `TsPagination`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsPagination } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Pagination" source="<TsPagination v-model:current-page='page' :total='100' />">
  <TsPagination v-model:current-page="page" :total="100" :page-size="10" />
</DemoBlock>

<script setup>
import { ref } from 'vue'

const page = ref(1)
</script>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `total` | `Number` | 0 | — |  |
| `pageSize` | `Number` | 10 | — |  |
| `currentPage` | `Number` | 1 | — |  |
| `pageCount` | `Number` | 0 | — |  |
| `layout` | `String` | 'prev | — |  |
| `pageSizes` | `Array as PropType<number[]>` | () => [10 | — |  |
| `background` | `Boolean` | false | — |  |
| `small` | `Boolean` | false | — |  |
| `size` | `PropType<PaginationSize>` | 'default' | — |  |
| `pagerCount` | `Number` | 7 | — |  |
| `prevText` | `String` | '' | — |  |
| `nextText` | `String` | '' | — |  |
| `hideOnSinglePage` | `Boolean` | false | — |  |
| `disabled` | `Boolean` | false | — |  |
| `zIndex` | `Number` | undefined | — |  |

## Emits

| Name | Description |
|------|-------------|
| `currentChange` |  |
| `prevClick` |  |
| `nextClick` |  |
| `sizeChange` |  |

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

This component implements the Element Plus `TsPagination` API. See the [Element Plus docs](https://element-plus.org/en-US/component/pagination.html) for upstream reference.
