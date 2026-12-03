---
page: TsImage
title: 图片
prev: /guide/quick-start
---

# 图片 · TsImage

> TypeScript-first implementation of Element Plus `TsImage`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsImage } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Image">
  <TsImage
    :src="'https://picsum.photos/seed/tsimage/320/200'"
    :preview-src-list="['https://picsum.photos/seed/tsimage/1200/750']"
    fit="cover"
    style="width: 320px; height: 200px;"
  />
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `src` | `String` | '' | — | 图片地址 */ |
| `fit` | `PropType<ImageFit>` | 'cover' | — | 图片适应方式 */ |
| `alt` | `String` | '' | — | 原生 alt 属性 */ |
| `width` | `[String` | '' | — | 图片宽度 */ |
| `height` | `[String` | '' | — | 图片高度 */ |
| `previewSrcList` | `Array as PropType<string[]>` | () => [] | — | 是否可预览 */ |
| `initialIndex` | `Number` | 0 | — | 初始预览索引 */ |
| `hideOnClickModal` | `Boolean` | true | — | 点击遮罩层是否可关闭 */ |
| `teleported` | `Boolean` | true | — | 是否将预览层插入 body */ |
| `class` | `[String` | '' | — | 自定义类名 */ |
| `style` | `[String` | '' | — | 自定义样式 */ |

## Emits

| Name | Description |
|------|-------------|
| `load` |  |
| `error` |  |
| `close` |  |
| `show` |  |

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

This component implements the Element Plus `TsImage` API. See the [Element Plus docs](https://element-plus.org/en-US/component/image.html) for upstream reference.
