---
title: Installation
order: 2
---

# 安装

## 前置条件

- **Vue 3.4** or later
- **Node.js 18** or later

## 包管理器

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

## 对等依赖

ts-element has a single peer dependency — **Vue 3**.  **zero** runtime dependencies.

```jsonc
// Your project's package.json (should already have)
{
  "dependencies": {
    "vue": "^3.4.0"
  }
}
```

## 导入样式

ts-element ships with a CSS-variable-based stylesheet compiled from SCSS. Import it once at the entry of your application:

```ts
import 'ts-element-ui/theme-chalk/style.css'
```

Or import the SCSS source directly if your build pipeline supports it:

```scss
@import 'ts-element-ui/theme-chalk/src/index.scss';
```

## 验证安装

添加一个 `TsButton` to your component and confirm it renders:

```vue
<template>
  <TsButton type="primary">Hello ts-element</TsButton>
</template>

<script setup>
import { TsButton } from 'ts-element-ui'
import 'ts-element-ui/theme-chalk/style.css'
</script>
```

如果看到蓝色的 "你好 ts-element" 按钮，说明一切就绪。前往 [快速开始](/guide/quick-start) for the three usage patterns — global install, auto-import, and on-demand import.
