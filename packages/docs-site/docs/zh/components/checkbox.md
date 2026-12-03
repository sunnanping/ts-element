---
page: TsCheckbox
title: 多选
prev: /guide/quick-start
---

# 多选 · TsCheckbox

> TypeScript 原生实现 of Element Plus `TsCheckbox`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsCheckbox } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Checkbox" source="<TsCheckbox v-model='checked' label='apple'>苹果</TsCheckbox>">
  <TsCheckboxGroup>
    <TsCheckbox v-model="checked" label="apple">苹果</TsCheckbox>
    <TsCheckbox v-model="checked" label="banana">香蕉</TsCheckbox>
    <TsCheckbox v-model="checked" label="orange">橙子</TsCheckbox>
  </TsCheckboxGroup>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const checked = ref(['apple'])
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Boolean` | false | — |  |
| `label` | `[String` | '' | — |  |
| `trueValue` | `[String` | undefined | — |  |
| `falseValue` | `[String` | undefined | — |  |
| `disabled` | `Boolean` | false | — |  |
| `indeterminate` | `Boolean` | false | — |  |
| `checked` | `Boolean` | false | — |  |
| `border` | `Boolean` | false | — |  |
| `size` | `PropType<CheckboxSize>` | 'default' | — |  |
| `name` | `String` | '' | — |  |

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

本组件实现了 Element Plus 的 `TsCheckbox` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/checkbox.html) for upstream reference.
