---
page: TsTabPane
title: 标签页
prev: /guide/quick-start
---

# 标签页 · TsTabPane

> TypeScript 原生实现 of Element Plus `TsTabPane`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTabPane } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Tabs" source="<TsTabs v-model='active'><TsTabPane label='标签一' name='one'>...</TsTabPane></TsTabs>">
  <TsTabs v-model="active">
    <TsTabPane label="标签一" name="one">第一个标签页的内容</TsTabPane>
    <TsTabPane label="标签二" name="two">第二个标签页的内容</TsTabPane>
  </TsTabs>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const active = ref('one')
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — |  |
| `type` | `PropType<TabsType>` | '' | — |  |
| `closable` | `Boolean` | false | — |  |
| `addable` | `Boolean` | false | — |  |
| `tabPosition` | `PropType<'top' \| 'right' \| 'bottom' \| 'left'>` | 'top' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `tabClick` |  |
| `tabRemove` |  |
| `tabAdd` |  |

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

本组件实现了 Element Plus 的 `TsTabPane` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/tabs.html) for upstream reference.
