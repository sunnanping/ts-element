---
page: TsDialog
title: 对话框
prev: /guide/quick-start
---

# 对话框 · TsDialog

> TypeScript 原生实现 of Element Plus `TsDialog`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsDialog } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Dialog" source="<TsDialog v-model='dialogVisible' title='提示'><p>对话框内容</p></TsDialog>">
  <ClientOnly>
    <TsButton type="primary" @click="dialogVisible = true">打开对话框</TsButton>
    <TsDialog v-model="dialogVisible" title="提示">
      <p>这是对话框内容。</p>
    </TsDialog>
  </ClientOnly>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const dialogVisible = ref(false)
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Boolean` | false | — |  |
| `title` | `String` | '' | — |  |
| `width` | `[String` | '50%' | — |  |
| `size` | `PropType<DialogSize>` | 'default' | — |  |
| `top` | `String` | '15vh' | — |  |
| `modal` | `Boolean` | true | — |  |
| `showClose` | `Boolean` | true | — |  |
| `closeOnClickModal` | `Boolean` | true | — |  |
| `closeOnPressEscape` | `Boolean` | true | — |  |
| `center` | `Boolean` | false | — |  |
| `alignCenter` | `Boolean` | false | — |  |
| `lockScroll` | `Boolean` | true | — |  |
| `appendToBody` | `Boolean` | false | — |  |
| `appendTo` | `PropType<string \| HTMLElement>` | '' | — |  |
| `beforeClose` | `Function as PropType<(done: () => void) => void \| Promise<void>>` | undefined | — |  |
| `draggable` | `Boolean` | false | — |  |
| `customClass` | `String` | '' | — |  |
| `fullscreen` | `Boolean` | false | — |  |
| `destroyOnClose` | `Boolean` | false | — |  |
| `modalClass` | `String` | '' | — |  |
| `closeIcon` | `[String` | '' | — |  |
| `zIndex` | `Number` | undefined | — |  |

## 事件

| Name | Description |
|------|-------------|
| `open` |  |
| `opened` |  |
| `close` |  |
| `closed` |  |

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

本组件实现了 Element Plus 的 `TsDialog` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/dialog.html) for upstream reference.
