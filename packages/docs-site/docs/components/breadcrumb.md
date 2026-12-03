---
page: TsBreadcrumbItem
title: 面包屑
prev: /guide/quick-start
---

# 面包屑 · TsBreadcrumbItem

> TypeScript-first implementation of Element Plus `TsBreadcrumbItem`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsBreadcrumbItem } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Breadcrumb" source="<TsBreadcrumb><TsBreadcrumbItem to='/'>Home</TsBreadcrumbItem></TsBreadcrumb>">
  <TsBreadcrumb separator="/">
    <TsBreadcrumbItem to="/">Home</TsBreadcrumbItem>
    <TsBreadcrumbItem>Components</TsBreadcrumbItem>
  </TsBreadcrumb>
</DemoBlock>

## Props

*No props available.*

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

This component implements the Element Plus `TsBreadcrumbItem` API. See the [Element Plus docs](https://element-plus.org/en-US/component/breadcrumb.html) for upstream reference.
