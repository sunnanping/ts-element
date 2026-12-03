---
page: TsSelect
title: 选择器
prev: /guide/quick-start
---

# 选择器 · TsSelect

> TypeScript 原生实现 of Element Plus `TsSelect`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsSelect } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<ClientOnly>
  <DemoBlock name="Select" source="<TsSelect v-model='value' :options='options' />">
    <TsSelect v-model="value" :options="options" placeholder="请选择一个选项" />
  </DemoBlock>
</ClientOnly>

<script setup>
import { ref } from 'vue'

const value = ref('')
const options = [
  { label: '选项一', value: 'option1' },
  { label: '选项二', value: 'option2' },
  { label: '选项三', value: 'option3' },
]
</script>

## 属性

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

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `visibleChange` |  |
| `removeTag` |  |
| `clear` |  |
| `blur` |  |
| `focus` |  |
| `filter` |  |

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

本组件实现了 Element Plus 的 `TsSelect` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/select.html) for upstream reference.
