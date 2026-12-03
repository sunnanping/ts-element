---
page: TsDrawer
title: 抽屉
prev: /guide/quick-start
---

# 抽屉 · TsDrawer

> TypeScript 原生实现 of Element Plus `TsDrawer`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsDrawer } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Drawer" source="<TsDrawer v-model='drawerVisible' title='抽屉'>抽屉内容</TsDrawer>">
  <ClientOnly>
    <TsButton type="primary" @click="drawerVisible = true">打开抽屉</TsButton>
    <TsDrawer v-model="drawerVisible" title="抽屉">
      <p style="margin: 0">这是抽屉内容。</p>
    </TsDrawer>
  </ClientOnly>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const drawerVisible = ref(false)
</script>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Boolean` | false | — |  |
| `title` | `String` | '' | — |  |
| `size` | `[String` | '30%' | — |  |
| `direction` | `PropType<DrawerDirection>` | 'rtl' | — |  |
| `modal` | `Boolean` | true | — |  |
| `showClose` | `Boolean` | true | — |  |
| `closeOnClickModal` | `Boolean` | true | — |  |
| `closeOnPressEscape` | `Boolean` | true | — |  |
| `appendToBody` | `Boolean` | false | — |  |
| `lockScroll` | `Boolean` | true | — |  |
| `customClass` | `String` | '' | — |  |
| `beforeClose` | `Function as PropType<(done: () => void) => void \| Promise<void>>` | undefined | — |  |
| `destroyOnClose` | `Boolean` | false | — |  |
| `zIndex` | `Number` | undefined | — |  |
| `modalClass` | `String` | '' | — |  |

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

本组件实现了 Element Plus 的 `TsDrawer` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/drawer.html) for upstream reference.
