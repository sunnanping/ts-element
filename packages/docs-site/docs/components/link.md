---
page: TsLink
title: 链接
prev: /guide/quick-start
---

# 链接 · TsLink

> TypeScript-first implementation of Element Plus `TsLink`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsLink } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Link" source="<TsLink type='primary' href='https://element-plus.org'>Primary</TsLink>">
  <TsLink type="primary" href="https://element-plus.org" style="margin-right: 16px">Primary</TsLink>
  <TsLink type="success" href="https://element-plus.org" style="margin-right: 16px">Success</TsLink>
  <TsLink type="danger" href="https://element-plus.org">Danger</TsLink>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `type` | `PropType<LinkType>` | 'primary' | — |  |
| `underline` | `PropType<LinkUnderline>` | 'hover' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `href` | `String` | '' | — |  |
| `target` | `String` | '_self' | — |  |
| `icon` | `String` | '' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `click` |  |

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

This component implements the Element Plus `TsLink` API. See the [Element Plus docs](https://element-plus.org/en-US/component/link.html) for upstream reference.
