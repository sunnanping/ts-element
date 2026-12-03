---
page: TsBadge
title: 徽标
prev: /guide/quick-start
---

# 徽标 · TsBadge

> TypeScript 原生实现 of Element Plus `TsBadge`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsBadge } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Badge" source="<TsBadge value='12'><TsButton>Messages</TsButton></TsBadge>">
  <TsBadge value="12"><TsButton>Messages</TsButton></TsBadge>
  <TsBadge :value="5" type="primary"><TsButton>Replies</TsButton></TsBadge>
  <TsBadge is-dot><TsButton>Updates</TsButton></TsBadge>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `value` | `[String` | '' | — |  |
| `max` | `Number` | 99 | — |  |
| `isDot` | `Boolean` | false | — |  |
| `hidden` | `Boolean` | false | — |  |
| `type` | `PropType<BadgeType>` | 'danger' | — |  |
| `showZero` | `Boolean` | false | — |  |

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

本组件实现了 Element Plus 的 `TsBadge` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/badge.html) for upstream reference.
