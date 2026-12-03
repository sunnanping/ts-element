---
page: TsTooltip
title: 文字提示
prev: /guide/quick-start
---

# 文字提示 · TsTooltip

> TypeScript-first implementation of Element Plus `TsTooltip`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTooltip } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Tooltip" source="<TsTooltip content='tip'><TsButton>Hover me</TsButton></TsTooltip>">
  <TsTooltip content="tip" placement="top">
    <TsButton>Hover me</TsButton>
  </TsTooltip>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `content` | `[String` | '' | — |  |
| `placement` | `PropType<TooltipPlacement>` | 'top' | — |  |
| `trigger` | `[String` | 'hover' | — |  |
| `effect` | `PropType<'dark' \| 'light'>` | 'dark' | — |  |
| `showAfter` | `Number` | 0 | — |  |
| `hideAfter` | `Number` | 100 | — |  |
| `disabled` | `Boolean` | false | — |  |
| `visible` | `Boolean` | undefined | — |  |
| `enterable` | `Boolean` | true | — |  |
| `popperClass` | `String` | '' | — |  |
| `offset` | `Number` | 6 | — |  |
| `arrowOffset` | `Number` | 0 | — |  |
| `showArrow` | `Boolean` | true | — |  |
| `stopPopperMouseEvent` | `Boolean` | true | — |  |
| `tabindex` | `Number` | 0 | — |  |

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

This component implements the Element Plus `TsTooltip` API. See the [Element Plus docs](https://element-plus.org/en-US/component/tooltip.html) for upstream reference.
