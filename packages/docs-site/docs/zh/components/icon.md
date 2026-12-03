---
page: TsIcon
title: 图标
prev: /guide/quick-start
---

# 图标 · TsIcon

> TypeScript 原生实现 of Element Plus `TsIcon`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsIcon } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Icon" source="<TsIcon name='check' />">
  <TsIcon name="check" :size="24" color="#67c23a" style="margin-right: 12px" />
  <TsIcon name="close" :size="24" color="#f56c6c" style="margin-right: 12px" />
  <TsIcon name="search" :size="24" color="#409eff" />
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `name` | `String` | — | ✅ | 图标名称 */ |
| `size` | `[String` | '' | — | 图标尺寸 */ |
| `color` | `String` | '' | — | 图标颜色 */ |
| `svg` | `String` | '' | — | 自定义 SVG 内容（覆盖内置） */ |
| `style` | `[String` | '' | — | 自定义样式 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |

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

本组件实现了 Element Plus 的 `TsIcon` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/icon.html) for upstream reference.
