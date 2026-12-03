---
page: TsDivider
title: 分割线
prev: /guide/quick-start
---

# 分割线 · TsDivider

> TypeScript-first implementation of Element Plus `TsDivider`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsDivider } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Divider" source="<TsDivider />">
  <p style="margin: 0">Content above the divider</p>
  <TsDivider />
  <p style="margin: 0">Content below the divider</p>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<DividerDirection>` | 'horizontal' | — |  |
| `contentPosition` | `PropType<DividerContentPosition>` | 'center' | — |  |
| `dashed` | `Boolean` | false | — |  |
| `borderStyle` | `String` | 'solid' | — |  |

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

This component implements the Element Plus `TsDivider` API. See the [Element Plus docs](https://element-plus.org/en-US/component/divider.html) for upstream reference.
