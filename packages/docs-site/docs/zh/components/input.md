---
page: TsInput
title: 输入框
prev: /guide/quick-start
---

# 输入框 · TsInput

> TypeScript 原生实现 of Element Plus `TsInput`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsInput } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Input" source="<TsInput v-model='text' placeholder='请输入内容...' clearable />">
  <TsInput v-model="text" placeholder="请输入内容..." clearable />
  <p style="margin: 12px 0 0; font-size: 13px; color: var(--vp-c-text-2)">
    当前值：{{ text || '空' }}
  </p>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const text = ref('')
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — |  |
| `type` | `PropType<InputType>` | 'text' | — |  |
| `size` | `PropType<InputSize>` | 'default' | — |  |
| `placeholder` | `String` | '' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `clearable` | `Boolean` | false | — |  |
| `showPassword` | `Boolean` | false | — |  |
| `readonly` | `Boolean` | false | — |  |
| `maxlength` | `Number` | undefined | — |  |
| `minlength` | `Number` | undefined | — |  |
| `autofocus` | `Boolean` | false | — |  |
| `autocomplete` | `String` | 'off' | — |  |
| `name` | `String` | '' | — |  |
| `form` | `String` | '' | — |  |
| `max` | `[String` | undefined | — |  |
| `min` | `[String` | undefined | — |  |
| `step` | `[String` | undefined | — |  |
| `prefixIcon` | `[String` | '' | — |  |
| `suffixIcon` | `[String` | '' | — |  |
| `prefix` | `[String` | '' | — |  |
| `suffix` | `[String` | '' | — |  |
| `prepend` | `[String` | '' | — |  |
| `append` | `[String` | '' | — |  |
| `inputStyle` | `Object as PropType<CSSProperties>` | () => ({}) | — |  |
| `autosize` | `[Boolean` | false | — |  |
| `resize` | `PropType<'none' \| 'both' \| 'horizontal' \| 'vertical'>` | 'none' | — |  |
| `validateEvent` | `Boolean` | true | — |  |
| `tabindex` | `[String` | undefined | — |  |

## 事件

| Name | Description |
|------|-------------|
| `focus` |  |
| `blur` |  |
| `input` |  |
| `change` |  |
| `clear` |  |
| `keydown` |  |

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

本组件实现了 Element Plus 的 `TsInput` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/input.html) for upstream reference.
