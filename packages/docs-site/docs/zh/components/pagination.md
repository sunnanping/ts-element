---
page: TsPagination
title: 分页
prev: /guide/quick-start
---

# 分页 · TsPagination

> TypeScript 原生实现 of Element Plus `TsPagination`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsPagination } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Pagination" source="<TsPagination v-model:current-page='page' :total='100' />">
  <TsPagination v-model:current-page="page" :total="100" :page-size="10" />
</DemoBlock>

<script setup>
import { ref } from 'vue'

const page = ref(1)
</script>

## 属性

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

## 事件

| Name | Description |
|------|-------------|
| `currentChange` |  |
| `prevClick` |  |
| `nextClick` |  |
| `sizeChange` |  |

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

本组件实现了 Element Plus 的 `TsPagination` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/pagination.html) for upstream reference.
