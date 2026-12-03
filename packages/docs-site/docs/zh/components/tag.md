---
page: TsTag
title: 标签
prev: /guide/quick-start
---

# 标签 · TsTag

> TypeScript 原生实现 of Element Plus `TsTag`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTag } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Tag" source="<TsTag type='success'>Success</TsTag>">
  <TsTag>Default</TsTag>
  <TsTag type="success">Success</TsTag>
  <TsTag type="warning">Warning</TsTag>
  <TsTag type="danger">Danger</TsTag>
  <TsTag type="info">Info</TsTag>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `type` | `PropType<TagType>` | 'primary' | — |  |
| `closable` | `Boolean` | false | — |  |
| `effect` | `PropType<TagEffect>` | 'light' | — |  |
| `size` | `PropType<TagSize>` | 'default' | — |  |
| `hit` | `Boolean` | false | — |  |
| `color` | `String` | '' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `close` |  |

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

本组件实现了 Element Plus 的 `TsTag` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/tag.html) for upstream reference.
