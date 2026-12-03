---
page: TsAvatar
title: 头像
prev: /guide/quick-start
---

# 头像 · TsAvatar

> TypeScript-first implementation of Element Plus `TsAvatar`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsAvatar } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Avatar" source="<TsAvatar>TS</TsAvatar>">
  <TsAvatar size="large">TS</TsAvatar>
  <TsAvatar shape="square">TS</TsAvatar>
  <TsAvatar size="small">A</TsAvatar>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `src` | `String` | '' | — |  |
| `size` | `[String` | 'default' | — |  |
| `shape` | `PropType<AvatarShape>` | 'circle' | — |  |
| `icon` | `String` | '' | — |  |
| `alt` | `String` | '' | — |  |
| `fit` | `PropType<'fill' \| 'contain' \| 'cover' \| 'none' \| 'scale-down'>` | 'cover' | — |  |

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

This component implements the Element Plus `TsAvatar` API. See the [Element Plus docs](https://element-plus.org/en-US/component/avatar.html) for upstream reference.
