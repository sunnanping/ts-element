---
page: TsProgress
title: 进度条
prev: /guide/quick-start
---

# 进度条 · TsProgress

> TypeScript-first implementation of Element Plus `TsProgress`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsProgress } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Progress" source="<TsProgress :percentage='60' />">
  <TsProgress :percentage="60" />
  <TsProgress :percentage="80" status="success" />
  <TsProgress :percentage="40" type="circle" />
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `percentage` | `Number` | 0 | — |  |
| `type` | `PropType<ProgressType>` | 'line' | — |  |
| `status` | `PropType<ProgressStatus>` | '' | — |  |
| `strokeWidth` | `Number` | 6 | — |  |
| `textInside` | `Boolean` | false | — |  |
| `showText` | `Boolean` | true | — |  |
| `color` | `[String` | '' | — |  |
| `width` | `Number` | 126 | — |  |
| `strokeLinecap` | `PropType<'butt' \| 'round' \| 'square'>` | 'round' | — |  |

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

This component implements the Element Plus `TsProgress` API. See the [Element Plus docs](https://element-plus.org/en-US/component/progress.html) for upstream reference.
