---
page: TsSpace
title: 间距
prev: /guide/quick-start
---

# 间距 · TsSpace

> TypeScript 原生实现 of Element Plus `TsSpace`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsSpace } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Space" source="<TsSpace><TsButton>按钮一</TsButton><TsButton>按钮二</TsButton></TsSpace>">
  <TsSpace>
    <TsButton>按钮一</TsButton>
    <TsButton type="primary">按钮二</TsButton>
    <TsButton type="success">按钮三</TsButton>
  </TsSpace>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<SpaceDirection>` | 'horizontal' | — |  |
| `size` | `[String` | 'default' | — |  |
| `wrap` | `Boolean` | false | — |  |
| `alignment` | `PropType<SpaceAlignment>` | 'center' | — |  |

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

本组件实现了 Element Plus 的 `TsSpace` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/space.html) for upstream reference.
