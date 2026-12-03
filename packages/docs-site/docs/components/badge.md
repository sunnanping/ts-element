---
page: TsBadge
title: 徽标
prev: /guide/quick-start
---

# 徽标 · TsBadge

> TypeScript-first implementation of Element Plus `TsBadge`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsBadge } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Badge" source="<TsBadge value='12'><TsButton>Messages</TsButton></TsBadge>">
  <TsBadge value="12"><TsButton>Messages</TsButton></TsBadge>
  <TsBadge :value="5" type="primary"><TsButton>Replies</TsButton></TsBadge>
  <TsBadge is-dot><TsButton>Updates</TsButton></TsBadge>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `value` | `[String` | '' | — |  |
| `max` | `Number` | 99 | — |  |
| `isDot` | `Boolean` | false | — |  |
| `hidden` | `Boolean` | false | — |  |
| `type` | `PropType<BadgeType>` | 'danger' | — |  |
| `showZero` | `Boolean` | false | — |  |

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

This component implements the Element Plus `TsBadge` API. See the [Element Plus docs](https://element-plus.org/en-US/component/badge.html) for upstream reference.
