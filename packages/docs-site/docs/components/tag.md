---
page: TsTag
title: 标签
prev: /guide/quick-start
---

# 标签 · TsTag

> TypeScript-first implementation of Element Plus `TsTag`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTag } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Tag" source="<TsTag type='success'>Success</TsTag>">
  <TsTag>Default</TsTag>
  <TsTag type="success">Success</TsTag>
  <TsTag type="warning">Warning</TsTag>
  <TsTag type="danger">Danger</TsTag>
  <TsTag type="info">Info</TsTag>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `type` | `PropType<TagType>` | 'primary' | — |  |
| `closable` | `Boolean` | false | — |  |
| `effect` | `PropType<TagEffect>` | 'light' | — |  |
| `size` | `PropType<TagSize>` | 'default' | — |  |
| `hit` | `Boolean` | false | — |  |
| `color` | `String` | '' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `close` |  |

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

This component implements the Element Plus `TsTag` API. See the [Element Plus docs](https://element-plus.org/en-US/component/tag.html) for upstream reference.
