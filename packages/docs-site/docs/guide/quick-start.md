---
title: Quick Start
order: 3
---

# Quick Start

This page covers the three main ways to use ts-element: **global registration**, **on-demand import**, and **function-only imports**.

## Full Import (Global Registration)

Register every component with a single `app.use()` call. Best for internal admin tools and prototypes where bundle size is not the top concern.

```ts
// main.ts
import { createApp } from 'vue'
import TSElement from 'ts-element-ui'
import 'ts-element-ui/theme-chalk/style.css'
import App from './App.vue'

const app = createApp(App)
app.use(TSElement)
app.mount('#app')
```

After that, every component is available in templates with its `Ts` prefix:

```vue
<template>
  <TsButton type="primary" @click="handleClick">Click Me</TsButton>
  <TsInput v-model="value" placeholder="Type here"></TsInput>
  <TsTable :data="rows"></TsTable>
</template>
```

No further `import` statements are needed for components.

## On-Demand Import

For production apps that care about bundle size, import only the components you use. Each component is tree-shakeable.

```vue
<template>
  <TsButton type="primary">Primary</TsButton>
  <TsDialog v-model="visible">Hello</TsDialog>
</template>

<script setup>
import { TsButton, TsDialog } from 'ts-element-ui'
import 'ts-element-ui/theme-chalk/style.css'
</script>
```

You can combine on-demand imports with unplugin auto-import to eliminate the import statements entirely. See [the unplugin-vue-components integration](https://github.com/unplugin/unplugin-vue-components) for details.

## Function-First API

Several ts-element components are primarily called as **functions** rather than rendered in templates. They return an API object you can `await` or call `.close()` on.

### Message

```ts
import { TsMessage } from 'ts-element-ui'

TsMessage.success('Saved!')
TsMessage.error('Something went wrong')
TsMessage.info({
  message: 'Tip',
  duration: 5000,
})
```

### Notification

```ts
import { TsNotification } from 'ts-element-ui'

TsNotification({
  title: 'New Comment',
  message: 'Alice replied to your post.',
  type: 'success',
})
```

### MessageBox

```ts
import { TsMessageBox } from 'ts-element-ui'

try {
  await TsMessageBox.confirm('Delete this item?', 'Confirm', {
    confirmButtonText: 'Delete',
    cancelButtonText: 'Keep',
    type: 'warning',
  })
  // deleted
} catch {
  // cancelled
}
```

### Tour

```ts
import { TsTour } from 'ts-element-ui'

TsTour({
  targets: [
    { selector: '#toolbar', title: 'Toolbar', description: 'Your main actions live here.' },
    { selector: '#sidebar', title: 'Sidebar', description: 'Navigate between modules.' },
  ],
})
```

## Theme CSS

ts-element uses **CSS custom properties** (CSS variables) for theming. Import the default theme once:

```ts
import 'ts-element-ui/theme-chalk/style.css'
```

You can override individual variables anywhere in your CSS to customize colors, spacing, radius and more:

```css
:root {
  --ts-color-primary: #6366f1;
  --ts-color-primary-light-3: #818cf8;
  --ts-color-primary-dark-2: #4f46e5;
  --ts-border-radius-base: 8px;
}
```

See the [Dark Mode](/guide/dark-mode) guide for how to switch the entire palette at runtime.

## Summary

| Pattern | Use case | Example |
|---|---|---|
| Global `app.use(TSElement)` | Internal tools, prototypes | `app.use(TSElement)` |
| On-demand import | Production apps | `import { TsButton } from 'ts-element-ui'` |
| Function API | Overlays, notifications | `TsMessage.success('ok')` |

Head to the [Components](/components/button) section for the full list of every component and its API.
