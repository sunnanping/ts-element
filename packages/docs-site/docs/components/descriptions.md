---
page: TsDescriptions
title: 描述列表
prev: /guide/quick-start
---

# 描述列表 · TsDescriptions

> TypeScript-first implementation of Element Plus `TsDescriptions`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsDescriptions } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Descriptions" source="<TsDescriptions :column='3' border><TsDescriptionsItem label='Username'>Alice</TsDescriptionsItem></TsDescriptions>">
  <TsDescriptions title="User Info" :column="3" border>
    <TsDescriptionsItem label="Username">Alice</TsDescriptionsItem>
    <TsDescriptionsItem label="Phone">1234567890</TsDescriptionsItem>
    <TsDescriptionsItem label="Email">alice@example.com</TsDescriptionsItem>
  </TsDescriptions>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `border` | `Boolean` | false | — |  |
| `column` | `Number` | 3 | — |  |
| `direction` | `PropType<DescriptionsDirection>` | 'horizontal' | — |  |
| `size` | `PropType<DescriptionsSize>` | 'medium' | — |  |
| `title` | `String` | '' | — |  |
| `extra` | `String` | '' | — |  |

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

This component implements the Element Plus `TsDescriptions` API. See the [Element Plus docs](https://element-plus.org/en-US/component/descriptions.html) for upstream reference.
