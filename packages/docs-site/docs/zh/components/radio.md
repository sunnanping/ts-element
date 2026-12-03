---
page: TsRadio
title: 单选
prev: /guide/quick-start
---

# 单选 · TsRadio

> TypeScript 原生实现 of Element Plus `TsRadio`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsRadio } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Radio" source="<TsRadioGroup><TsRadio v-model='picked' label='A'>A</TsRadio></TsRadioGroup>">
  <TsRadioGroup>
    <TsRadio v-model="picked" label="选项 A">选项 A</TsRadio>
    <TsRadio v-model="picked" label="选项 B">选项 B</TsRadio>
    <TsRadio v-model="picked" label="选项 C">选项 C</TsRadio>
  </TsRadioGroup>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const picked = ref('选项 A')
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — |  |
| `label` | `[String` | '' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `border` | `Boolean` | false | — |  |
| `size` | `PropType<RadioSize>` | 'default' | — |  |
| `name` | `String` | '' | — |  |
| `value` | `[String` | '' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |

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

本组件实现了 Element Plus 的 `TsRadio` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/radio.html) for upstream reference.
