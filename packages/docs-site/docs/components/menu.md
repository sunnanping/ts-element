---
page: TsMenu
title: 菜单
prev: /guide/quick-start
---

# 菜单 · TsMenu

> TypeScript-first implementation of Element Plus `TsMenu`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsMenu } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Menu" source="<TsMenu default-active='1' mode='horizontal'><TsMenuItem index='1'>Home</TsMenuItem></TsMenu>">
  <TsMenu default-active="1" mode="horizontal" style="max-width: 480px">
    <TsMenuItem index="1">Home</TsMenuItem>
    <TsMenuItem index="2">Components</TsMenuItem>
    <TsMenuItem index="3">About</TsMenuItem>
  </TsMenu>
</DemoBlock>

## Props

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

## Emits

| Name | Description |
|------|-------------|
| `select` |  |
| `indexPath` |  |
| `open` |  |
| `indexPath` |  |
| `close` |  |
| `indexPath` |  |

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

This component implements the Element Plus `TsMenu` API. See the [Element Plus docs](https://element-plus.org/en-US/component/menu.html) for upstream reference.
