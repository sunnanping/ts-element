---
page: TsSkeleton
title: 骨架屏
prev: /guide/quick-start
---

# 骨架屏 · TsSkeleton

> TypeScript-first implementation of Element Plus `TsSkeleton`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSkeleton } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Skeleton" source="<TsSkeleton :rows='3' />">
  <TsSkeleton :rows="3" />
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `loading` | `Boolean` | true | — |  |
| `animated` | `Boolean` | true | — |  |
| `rows` | `Number` | 3 | — |  |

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

This component implements the Element Plus `TsSkeleton` API. See the [Element Plus docs](https://element-plus.org/en-US/component/skeleton.html) for upstream reference.
