---
page: TsTimeline
title: 时间线
prev: /guide/quick-start
---

# 时间线 · TsTimeline

> TypeScript 原生实现 of Element Plus `TsTimeline`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTimeline } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Timeline" source="<TsTimeline><TsTimelineItem timestamp='2024-01-01'>创建账户</TsTimelineItem></TsTimeline>">
  <TsTimeline>
    <TsTimelineItem timestamp="2024-01-01" type="primary">创建账户</TsTimelineItem>
    <TsTimelineItem timestamp="2024-02-14" type="success">完善资料</TsTimelineItem>
    <TsTimelineItem timestamp="2024-03-08" type="warning">完成首笔订单</TsTimelineItem>
  </TsTimeline>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<TimelineDirection>` | 'vertical' | — |  |
| `reverse` | `Boolean` | false | — |  |
| `mode` | `PropType<TimelineMode>` | 'left' | — |  |

## 事件

*暂无事件.*

## 插槽

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## 样式定制

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API 兼容性

本组件实现了 Element Plus 的 `TsTimeline` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/timeline.html) for upstream reference.
