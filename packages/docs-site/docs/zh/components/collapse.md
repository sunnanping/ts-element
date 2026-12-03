---
page: TsCollapse
title: collapse
prev: /guide/quick-start
---

# collapse · TsCollapse

> TypeScript 原生实现 of Element Plus `TsCollapse`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsCollapse } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Collapse" source="<TsCollapse v-model='activeNames'><TsCollapseItem title='一致性' name='1'>一致的内容。</TsCollapseItem></TsCollapse>">
  <TsCollapse v-model="activeNames">
    <TsCollapseItem title="一致性" name="1">一致的内容。</TsCollapseItem>
    <TsCollapseItem title="反馈" name="2">反馈的内容。</TsCollapseItem>
  </TsCollapse>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const activeNames = ref(['1'])
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `accordion` | `Boolean` | false | — |  |
| `border` | `Boolean` | true | — |  |

## 事件

| Name | Description |
|------|-------------|
| `value` |  |
| `change` |  |
| `value` |  |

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

本组件实现了 Element Plus 的 `TsCollapse` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/collapse.html) for upstream reference.
