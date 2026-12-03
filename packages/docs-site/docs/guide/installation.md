---
title: Installation
order: 2
---

# Installation

## Prerequisites

- **Vue 3.4** or later
- **Node.js 18** or later

## Package Manager

Choose your favorite:

### npm

```bash
npm install ts-element-ui
```

### pnpm

```bash
pnpm add ts-element-ui
```

### yarn

```bash
yarn add ts-element-ui
```

## Peer Dependencies

ts-element has a single peer dependency — **Vue 3**. There are **zero** runtime dependencies.

```jsonc
// Your project's package.json (should already have)
{
  "dependencies": {
    "vue": "^3.4.0"
  }
}
```

## Import Styles

ts-element ships with a CSS-variable-based stylesheet compiled from SCSS. Import it once at the entry of your application:

```ts
import 'ts-element-ui/theme-chalk/style.css'
```

Or import the SCSS source directly if your build pipeline supports it:

```scss
@import 'ts-element-ui/theme-chalk/src/index.scss';
```

## Verify the Install

Add a `TsButton` to your component and confirm it renders:

```vue
<template>
  <TsButton type="primary">Hello ts-element</TsButton>
</template>

<script setup>
import { TsButton } from 'ts-element-ui'
import 'ts-element-ui/theme-chalk/style.css'
</script>
```

If you see a blue "Hello ts-element" button, you are ready to go. Head over to [Quick Start](/guide/quick-start) for the three usage patterns — global install, auto-import, and on-demand import.
