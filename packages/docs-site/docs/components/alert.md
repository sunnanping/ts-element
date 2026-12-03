---
page: TsAlert
title: 警告
prev: /guide/quick-start
---

# 警告 · TsAlert

> TypeScript-first implementation of Element Plus `TsAlert`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsAlert } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Alert" source="<TsAlert type='success' title='Success' closable />">
  <TsAlert type="success" title="Success" description="This is a success alert." closable show-icon />
  <TsAlert type="warning" title="Warning" description="This is a warning alert." closable show-icon style="margin-top: 12px" />
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `title` | `String` | '' | — | 标题 */ |
| `type` | `PropType<AlertType>` | 'info' | — | 类型 */ |
| `closable` | `Boolean` | true | — | 是否可关闭 */ |
| `closeText` | `String` | '' | — | 关闭按钮自定义文本 */ |
| `showIcon` | `Boolean` | false | — | 是否显示图标 */ |
| `center` | `Boolean` | false | — | 文字是否居中 */ |
| `description` | `String` | '' | — | 描述（显示在标题下方） */ |
| `banner` | `Boolean` | false | — | 是否作为页面顶部横幅 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |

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

This component implements the Element Plus `TsAlert` API. See the [Element Plus docs](https://element-plus.org/en-US/component/alert.html) for upstream reference.
