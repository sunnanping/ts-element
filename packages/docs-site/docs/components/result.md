---
page: TsResult
title: 结果
prev: /guide/quick-start
---

# 结果 · TsResult

> TypeScript-first implementation of Element Plus `TsResult`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsResult } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Result" source="<TsResult icon='success' title='Success' />">
  <TsResult icon="success" title="Success" sub-title="Operation completed successfully." />
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `icon` | `PropType<ResultIconType>` | 'info' | — |  |
| `title` | `String` | '' | — |  |
| `subTitle` | `String` | '' | — |  |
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

This component implements the Element Plus `TsResult` API. See the [Element Plus docs](https://element-plus.org/en-US/component/result.html) for upstream reference.
