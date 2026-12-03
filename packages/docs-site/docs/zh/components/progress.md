---
page: TsProgress
title: 进度条
prev: /guide/quick-start
---

# 进度条 · TsProgress

> TypeScript 原生实现 of Element Plus `TsProgress`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsProgress } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Progress" source="<TsProgress :percentage='60' />">
  <TsProgress :percentage="60" />
  <TsProgress :percentage="80" status="success" />
  <TsProgress :percentage="40" type="circle" />
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `percentage` | `Number` | 0 | — |  |
| `type` | `PropType<ProgressType>` | 'line' | — |  |
| `status` | `PropType<ProgressStatus>` | '' | — |  |
| `strokeWidth` | `Number` | 6 | — |  |
| `textInside` | `Boolean` | false | — |  |
| `showText` | `Boolean` | true | — |  |
| `color` | `[String` | '' | — |  |
| `width` | `Number` | 126 | — |  |
| `strokeLinecap` | `PropType<'butt' \| 'round' \| 'square'>` | 'round' | — |  |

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

本组件实现了 Element Plus 的 `TsProgress` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/progress.html) for upstream reference.
