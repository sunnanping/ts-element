---
page: TsCard
title: 卡片
prev: /guide/quick-start
---

# 卡片 · TsCard

> TypeScript-first implementation of Element Plus `TsCard`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsCard } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Card" source="<TsCard header='Card header'>Card body content</TsCard>">
  <TsCard shadow="hover" style="max-width: 360px">
    <template #header>
      <span>Card header</span>
    </template>
    <p style="margin: 0">Card body content.</p>
  </TsCard>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `header` | `String` | '' | — | 卡片标题 */ |
| `footer` | `String` | '' | — | 页脚内容 */ |
| `bodyStyle` | `[String` | '' | — | body 区域自定义样式 */ |
| `shadow` | `PropType<CardShadow>` | 'never' | — | 阴影显示时机 */ |
| `border` | `Boolean` | true | — | 是否显示边框 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |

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

This component implements the Element Plus `TsCard` API. See the [Element Plus docs](https://element-plus.org/en-US/component/card.html) for upstream reference.
