---
page: TsRate
title: 评分
prev: /guide/quick-start
---

# 评分 · TsRate

> TypeScript 原生实现 of Element Plus `TsRate`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsRate } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Rate" source="<TsRate v-model='rateValue' />">
  <TsRate v-model="rateValue" />
</DemoBlock>

<script setup>
import { ref } from 'vue'

const rateValue = ref(3)
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Number` | 0 | — |  |
| `count` | `Number` | 5 | — |  |
| `allowHalf` | `Boolean` | false | — |  |
| `disabled` | `Boolean` | false | — |  |
| `readonly` | `Boolean` | false | — |  |
| `size` | `PropType<RateSize>` | 'default' | — |  |
| `color` | `String` | '' | — |  |
| `voidColor` | `String` | '' | — |  |
| `disabledVoidColor` | `String` | '' | — |  |
| `texts` | `Array as PropType<string[]>` | () => [] | — |  |
| `showText` | `Boolean` | false | — |  |
| `showScore` | `Boolean` | false | — |  |
| `scoreTemplate` | `String` | '{value}' | — |  |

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

本组件实现了 Element Plus 的 `TsRate` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/rate.html) for upstream reference.
