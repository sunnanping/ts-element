---
page: TsInputTag
title: 标签输入
prev: /guide/quick-start
---

# 标签输入 · TsInputTag

> TypeScript 原生实现 of Element Plus `TsInputTag`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsInputTag } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

:::demo
```vue
<template>
  <TsInputTag></TsInputTag>
</template>

<script setup>
import { TsInputTag } from 'ts-element-ui'

// 标签输入 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Array as PropType<string[]>` | () => [] | — | 标签值数组 */ |
| `placeholder` | `String` | '请输入后回车添加' | — | 占位符 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `clearable` | `Boolean` | false | — | 是否可清空 */ |
| `max` | `Number` | 0 | — | 最大标签数量，0 表示不限制 */ |
| `triggerKeys` | `Array as PropType<string[]>` | () => ['Enter'] | — | 触发添加的按键 */ |
| `allowDuplicates` | `Boolean` | false | — | 是否允许重复标签 */ |
| `trim` | `Boolean` | true | — | 标签前后空格是否 trim */ |
| `addOnBlur` | `Boolean` | false | — | 失焦时自动添加 */ |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `add` |  |
| `remove` |  |
| `clear` |  |
| `blur` |  |
| `focus` |  |
| `exceed` |  |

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

本组件实现了 Element Plus 的 `TsInputTag` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/input-tag.html) for upstream reference.
