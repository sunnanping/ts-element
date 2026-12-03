---
page: TsSegmented
title: 分段
prev: /guide/quick-start
---

# 分段 · TsSegmented

> TypeScript 原生实现 of Element Plus `TsSegmented`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsSegmented } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Segmented" source="<TsSegmented v-model='segmentedValue' :options='options' />">
  <TsSegmented v-model="segmentedValue" :options="options" />
</DemoBlock>

<script setup>
import { ref } from 'vue'

const options = ['日', '周', '月']
const segmentedValue = ref('日')
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — |  |
| `options` | `Array as PropType<(string \| SegmentedOption)[]>` | () => [] | — |  |
| `size` | `PropType<SegmentedSize>` | 'default' | — |  |
| `block` | `Boolean` | false | — |  |
| `disabled` | `Boolean` | false | — |  |
| `justify` | `Boolean` | false | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |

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

本组件实现了 Element Plus 的 `TsSegmented` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/segmented.html) for upstream reference.
