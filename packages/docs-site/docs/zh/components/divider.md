---
page: TsDivider
title: 分割线
prev: /guide/quick-start
---

# 分割线 · TsDivider

> TypeScript 原生实现 of Element Plus `TsDivider`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsDivider } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Divider" source="<TsDivider />">
  <p style="margin: 0">分割线上方的内容</p>
  <TsDivider />
  <p style="margin: 0">分割线下方的内容</p>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<DividerDirection>` | 'horizontal' | — |  |
| `contentPosition` | `PropType<DividerContentPosition>` | 'center' | — |  |
| `dashed` | `Boolean` | false | — |  |
| `borderStyle` | `String` | 'solid' | — |  |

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

本组件实现了 Element Plus 的 `TsDivider` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/divider.html) for upstream reference.
