---
page: TsPopover
title: 弹出框
prev: /guide/quick-start
---

# 弹出框 · TsPopover

> TypeScript-first implementation of Element Plus `TsPopover`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsPopover } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Popover" source="<TsPopover title='Title' content='Popover content'><TsButton>Click me</TsButton></TsPopover>">
  <ClientOnly>
    <TsPopover title="Title" content="This is the popover content." trigger="click">
      <TsButton>Click me</TsButton>
    </TsPopover>
  </ClientOnly>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `placement` | `PropType<PopoverPlacement>` | 'bottom' | — | 弹出位置 */ |
| `trigger` | `[String` | 'click' | — | 触发方式 */ |
| `width` | `[String` | '' | — | 弹出框宽度 */ |
| `title` | `String` | '' | — | 标题 */ |
| `content` | `String` | '' | — | 内容 */ |
| `popperClass` | `String` | '' | — | 弹出层自定义类名 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `showArrow` | `Boolean` | true | — | 是否显示箭头 */ |
| `offset` | `Number` | 6 | — | 偏移量 */ |
| `showAfter` | `Number` | 0 | — | 延迟显示 */ |
| `hideAfter` | `Number` | 100 | — | 延迟隐藏 */ |
| `enterable` | `Boolean` | true | — | 是否可鼠标进入弹出层 */ |
| `visible` | `Boolean` | undefined | — | 受控显示 */ |

## Emits

| Name | Description |
|------|-------------|
| `show` |  |
| `hide` |  |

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

This component implements the Element Plus `TsPopover` API. See the [Element Plus docs](https://element-plus.org/en-US/component/popover.html) for upstream reference.
