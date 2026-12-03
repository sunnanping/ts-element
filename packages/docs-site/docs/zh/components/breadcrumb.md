---
page: TsBreadcrumbItem
title: 面包屑
prev: /guide/quick-start
---

# 面包屑 · TsBreadcrumbItem

> TypeScript 原生实现 of Element Plus `TsBreadcrumbItem`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsBreadcrumbItem } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Breadcrumb" source="<TsBreadcrumb><TsBreadcrumbItem to='/'>首页</TsBreadcrumbItem></TsBreadcrumb>">
  <TsBreadcrumb separator="/">
    <TsBreadcrumbItem to="/">首页</TsBreadcrumbItem>
    <TsBreadcrumbItem>组件</TsBreadcrumbItem>
  </TsBreadcrumb>
</DemoBlock>

## 属性

*暂无属性.*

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

本组件实现了 Element Plus 的 `TsBreadcrumbItem` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/breadcrumb.html) for upstream reference.
