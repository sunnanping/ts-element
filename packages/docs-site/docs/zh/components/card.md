---
page: TsCard
title: 卡片
prev: /guide/quick-start
---

# 卡片 · TsCard

> TypeScript 原生实现 of Element Plus `TsCard`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsCard } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Card" source="<TsCard header='卡片标题'>卡片内容</TsCard>">
  <TsCard shadow="hover" style="max-width: 360px">
    <template #header>
      <span>卡片标题</span>
    </template>
    <p style="margin: 0">卡片内容。</p>
  </TsCard>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `header` | `String` | '' | — | 卡片标题 */ |
| `footer` | `String` | '' | — | 页脚内容 */ |
| `bodyStyle` | `[String` | '' | — | body 区域自定义样式 */ |
| `shadow` | `PropType<CardShadow>` | 'never' | — | 阴影显示时机 */ |
| `border` | `Boolean` | true | — | 是否显示边框 */ |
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

本组件实现了 Element Plus 的 `TsCard` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/card.html) for upstream reference.
