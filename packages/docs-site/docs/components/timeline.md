---
page: TsTimeline
title: 时间线
prev: /guide/quick-start
---

# 时间线 · TsTimeline

> TypeScript-first implementation of Element Plus `TsTimeline`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTimeline } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Timeline" source="<TsTimeline><TsTimelineItem timestamp='2024-01-01'>Created account</TsTimelineItem></TsTimeline>">
  <TsTimeline>
    <TsTimelineItem timestamp="2024-01-01" type="primary">Created account</TsTimelineItem>
    <TsTimelineItem timestamp="2024-02-14" type="success">Completed profile</TsTimelineItem>
    <TsTimelineItem timestamp="2024-03-08" type="warning">Placed first order</TsTimelineItem>
  </TsTimeline>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<TimelineDirection>` | 'vertical' | — |  |
| `reverse` | `Boolean` | false | — |  |
| `mode` | `PropType<TimelineMode>` | 'left' | — |  |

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

This component implements the Element Plus `TsTimeline` API. See the [Element Plus docs](https://element-plus.org/en-US/component/timeline.html) for upstream reference.
