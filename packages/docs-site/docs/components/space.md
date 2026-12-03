---
page: TsSpace
title: 间距
prev: /guide/quick-start
---

# 间距 · TsSpace

> TypeScript-first implementation of Element Plus `TsSpace`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSpace } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Space" source="<TsSpace><TsButton>Button 1</TsButton><TsButton>Button 2</TsButton></TsSpace>">
  <TsSpace>
    <TsButton>Button 1</TsButton>
    <TsButton type="primary">Button 2</TsButton>
    <TsButton type="success">Button 3</TsButton>
  </TsSpace>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<SpaceDirection>` | 'horizontal' | — |  |
| `size` | `[String` | 'default' | — |  |
| `wrap` | `Boolean` | false | — |  |
| `alignment` | `PropType<SpaceAlignment>` | 'center' | — |  |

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

This component implements the Element Plus `TsSpace` API. See the [Element Plus docs](https://element-plus.org/en-US/component/space.html) for upstream reference.
