---
page: TsStatistic
title: 统计数值
prev: /guide/quick-start
---

# 统计数值 · TsStatistic

> TypeScript 原生实现 of Element Plus `TsStatistic`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsStatistic } from 'ts-element'
```

Or register globally:

```ts
import TSElement from 'ts-element'
app.use(TSElement)
```

## 基础用法

:::demo
```vue
<template>
  <TsStatistic></TsStatistic>
</template>

<script setup>
import { TsStatistic } from 'ts-element'

// 统计数值 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `title` | `String` | '' | — | 标题 */ |
| `value` | `[Number` | 0 | — | 数值 */ |
| `prefix` | `String` | '' | — | 前缀 */ |
| `suffix` | `String` | '' | — | 后缀 */ |
| `precision` | `Number` | undefined | — | 精度（小数位数），undefined 则不强制 */ |
| `groupSeparator` | `String` | ' | — | 千分位分隔符 */ |
| `decimalSeparator` | `String` | '.' | — | 小数分隔符 */ |
| `contentStyle` | `[String` | '' | — | 内容样式 */ |

## 事件

*暂无事件.*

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

本组件实现了 Element Plus 的 `TsStatistic` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/statistic.html) for upstream reference.
