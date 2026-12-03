---
page: TsAvatar
title: 头像
prev: /guide/quick-start
---

# 头像 · TsAvatar

> TypeScript 原生实现 of Element Plus `TsAvatar`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsAvatar } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Avatar" source="<TsAvatar>TS</TsAvatar>">
  <TsAvatar size="large">TS</TsAvatar>
  <TsAvatar shape="square">TS</TsAvatar>
  <TsAvatar size="small">A</TsAvatar>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `src` | `String` | '' | — |  |
| `size` | `[String` | 'default' | — |  |
| `shape` | `PropType<AvatarShape>` | 'circle' | — |  |
| `icon` | `String` | '' | — |  |
| `alt` | `String` | '' | — |  |
| `fit` | `PropType<'fill' \| 'contain' \| 'cover' \| 'none' \| 'scale-down'>` | 'cover' | — |  |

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

本组件实现了 Element Plus 的 `TsAvatar` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/avatar.html) for upstream reference.
