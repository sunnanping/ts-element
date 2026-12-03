---
page: TsSwitch
title: 开关
prev: /guide/quick-start
---

# 开关 · TsSwitch

> TypeScript 原生实现 of Element Plus `TsSwitch`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsSwitch } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Switch" source="<TsSwitch v-model='enabled' />">
  <TsSwitch v-model="enabled" />
</DemoBlock>

<script setup>
import { ref } from 'vue'

const enabled = ref(true)
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Boolean` | false | — |  |
| `activeValue` | `[Boolean` | true | — |  |
| `inactiveValue` | `[Boolean` | false | — |  |
| `disabled` | `Boolean` | false | — |  |
| `loading` | `Boolean` | false | — |  |
| `width` | `[String` | 40 | — |  |
| `activeText` | `String` | '' | — |  |
| `inactiveText` | `String` | '' | — |  |
| `activeColor` | `String` | '' | — |  |
| `inactiveColor` | `String` | '' | — |  |
| `borderColor` | `String` | '' | — |  |
| `name` | `String` | '' | — |  |
| `inlinePrompt` | `Boolean` | false | — |  |
| `beforeChange` | `Function as PropType<() => boolean \| Promise<boolean>>` | undefined | — |  |
| `validateEvent` | `Boolean` | true | — |  |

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

本组件实现了 Element Plus 的 `TsSwitch` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/switch.html) for upstream reference.
