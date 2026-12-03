---
page: TsTooltip
title: 文字提示
prev: /guide/quick-start
---

# 文字提示 · TsTooltip

> TypeScript 原生实现 of Element Plus `TsTooltip`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTooltip } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Tooltip" source="<TsTooltip content='提示'><TsButton>悬停查看</TsButton></TsTooltip>">
  <TsTooltip content="提示" placement="top">
    <TsButton>悬停查看</TsButton>
  </TsTooltip>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `content` | `[String` | '' | — |  |
| `placement` | `PropType<TooltipPlacement>` | 'top' | — |  |
| `trigger` | `[String` | 'hover' | — |  |
| `effect` | `PropType<'dark' \| 'light'>` | 'dark' | — |  |
| `showAfter` | `Number` | 0 | — |  |
| `hideAfter` | `Number` | 100 | — |  |
| `disabled` | `Boolean` | false | — |  |
| `visible` | `Boolean` | undefined | — |  |
| `enterable` | `Boolean` | true | — |  |
| `popperClass` | `String` | '' | — |  |
| `offset` | `Number` | 6 | — |  |
| `arrowOffset` | `Number` | 0 | — |  |
| `showArrow` | `Boolean` | true | — |  |
| `stopPopperMouseEvent` | `Boolean` | true | — |  |
| `tabindex` | `Number` | 0 | — |  |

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

本组件实现了 Element Plus 的 `TsTooltip` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/tooltip.html) for upstream reference.
