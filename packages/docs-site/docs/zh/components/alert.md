---
page: TsAlert
title: 警告
prev: /guide/quick-start
---

# 警告 · TsAlert

> TypeScript 原生实现 of Element Plus `TsAlert`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsAlert } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Alert" source="<TsAlert type='success' title='成功' closable />">
  <TsAlert type="success" title="成功" description="这是一条成功提示。" closable show-icon />
  <TsAlert type="warning" title="警告" description="这是一条警告提示。" closable show-icon style="margin-top: 12px" />
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `title` | `String` | '' | — | 标题 */ |
| `type` | `PropType<AlertType>` | 'info' | — | 类型 */ |
| `closable` | `Boolean` | true | — | 是否可关闭 */ |
| `closeText` | `String` | '' | — | 关闭按钮自定义文本 */ |
| `showIcon` | `Boolean` | false | — | 是否显示图标 */ |
| `center` | `Boolean` | false | — | 文字是否居中 */ |
| `description` | `String` | '' | — | 描述（显示在标题下方） */ |
| `banner` | `Boolean` | false | — | 是否作为页面顶部横幅 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |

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

本组件实现了 Element Plus 的 `TsAlert` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/alert.html) for upstream reference.
