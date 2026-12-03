---
page: TsDrawer
title: 抽屉
prev: /guide/quick-start
---

# 抽屉 · TsDrawer

> TypeScript-first implementation of Element Plus `TsDrawer`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsDrawer } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Drawer" source="<TsDrawer v-model='drawerVisible' title='Drawer'>Drawer content</TsDrawer>">
  <ClientOnly>
    <TsButton type="primary" @click="drawerVisible = true">Open Drawer</TsButton>
    <TsDrawer v-model="drawerVisible" title="Drawer">
      <p style="margin: 0">This is the drawer content.</p>
    </TsDrawer>
  </ClientOnly>
</DemoBlock>

<script setup>
import { ref } from 'vue'

const drawerVisible = ref(false)
</script>

## Props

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

## Emits

| Name | Description |
|------|-------------|
| `open` |  |
| `opened` |  |
| `close` |  |
| `closed` |  |

## Slots

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## Style Customization

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API Compatibility

This component implements the Element Plus `TsDrawer` API. See the [Element Plus docs](https://element-plus.org/en-US/component/drawer.html) for upstream reference.
