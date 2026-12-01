---
page: TsMenu
title: 菜单
prev: /guide/quick-start
---

# 菜单 · TsMenu

> TypeScript 原生实现 of Element Plus `TsMenu`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsMenu } from 'ts-element'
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
  <TsMenu></TsMenu>
</template>

<script setup>
import { TsMenu } from 'ts-element'

// 菜单 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `defaultActive` | `[String` | '' | — |  |
| `defaultOpeneds` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `mode` | `PropType<MenuMode>` | 'vertical' | — |  |
| `collapse` | `Boolean` | false | — |  |
| `collapseTransition` | `Boolean` | true | — |  |
| `uniqueOpened` | `Boolean` | false | — |  |
| `router` | `Boolean` | false | — |  |
| `backgroundColor` | `String` | '' | — |  |
| `textColor` | `String` | '' | — |  |
| `activeTextColor` | `String` | '' | — |  |
| `popperClass` | `String` | '' | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `select` |  |
| `indexPath` |  |
| `open` |  |
| `indexPath` |  |
| `close` |  |
| `indexPath` |  |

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

本组件实现了 Element Plus 的 `TsMenu` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/menu.html) for upstream reference.
