---
page: TsIcon
title: 图标
prev: /guide/quick-start
---

# 图标 · TsIcon

> TypeScript-first implementation of Element Plus `TsIcon`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsIcon } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Icon" source="<TsIcon name='check' />">
  <TsIcon name="check" :size="24" color="#67c23a" style="margin-right: 12px" />
  <TsIcon name="close" :size="24" color="#f56c6c" style="margin-right: 12px" />
  <TsIcon name="search" :size="24" color="#409eff" />
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `name` | `String` | — | ✅ | 图标名称 */ |
| `size` | `[String` | '' | — | 图标尺寸 */ |
| `color` | `String` | '' | — | 图标颜色 */ |
| `svg` | `String` | '' | — | 自定义 SVG 内容（覆盖内置） */ |
| `style` | `[String` | '' | — | 自定义样式 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |

## Emits

*No emits available.*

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

This component implements the Element Plus `TsIcon` API. See the [Element Plus docs](https://element-plus.org/en-US/component/icon.html) for upstream reference.
