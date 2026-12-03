---
page: TsPopover
title: 弹出框
prev: /guide/quick-start
---

# 弹出框 · TsPopover

> TypeScript 原生实现 of Element Plus `TsPopover`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsPopover } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Popover" source="<TsPopover title='标题' content='弹出内容'><TsButton>点击查看</TsButton></TsPopover>">
  <ClientOnly>
    <TsPopover title="标题" content="这是一段弹出内容。" trigger="click">
      <TsButton>点击查看</TsButton>
    </TsPopover>
  </ClientOnly>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `placement` | `PropType<PopoverPlacement>` | 'bottom' | — | 弹出位置 */ |
| `trigger` | `[String` | 'click' | — | 触发方式 */ |
| `width` | `[String` | '' | — | 弹出框宽度 */ |
| `title` | `String` | '' | — | 标题 */ |
| `content` | `String` | '' | — | 内容 */ |
| `popperClass` | `String` | '' | — | 弹出层自定义类名 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `showArrow` | `Boolean` | true | — | 是否显示箭头 */ |
| `offset` | `Number` | 6 | — | 偏移量 */ |
| `showAfter` | `Number` | 0 | — | 延迟显示 */ |
| `hideAfter` | `Number` | 100 | — | 延迟隐藏 */ |
| `enterable` | `Boolean` | true | — | 是否可鼠标进入弹出层 */ |
| `visible` | `Boolean` | undefined | — | 受控显示 */ |

## 事件

| Name | Description |
|------|-------------|
| `show` |  |
| `hide` |  |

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

本组件实现了 Element Plus 的 `TsPopover` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/popover.html) for upstream reference.
