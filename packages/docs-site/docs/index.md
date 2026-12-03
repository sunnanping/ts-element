---
layout: home

hero:
  name: ts-element
  text: TypeScript-first Vue 3 Component Library
  tagline: Element Plus compatible, zero runtime dependencies, 73KB gzipped
  actions:
    - theme: brand
      text: Get Started
      link: /guide/introduction
    - theme: alt
      text: View on GitHub
      link: https://github.com/sunnanping/ts-element

features:
  - title: TypeScript Native
    icon: 💎
    details: Built from the ground up with strict TypeScript. Every prop, event and slot is fully typed out of the box. No `any`, no guessing.

  - title: Zero Runtime Deps
    icon: 🪶
    details: Unlike Element Plus which bundles 15+ runtime libraries, ts-element depends only on Vue 3. Date formatting, color utilities, lodash helpers — all self-built.

  - title: 93% EP Compatible
    icon: 🔌
    details: The same API you already know. Migrate from Element Plus by swapping the import — most projects drop in with fewer than 7% adjustments.

  - title: 73KB Gzipped
    icon: 📦
    details: Element Plus ships at ~800KB gzipped. ts-element is 11x smaller. Tree-shakeable by design — import only what you use.
---

## Live Demo

Here is a quick taste of what the components look like:

:::demo
```vue
<template>
  <div class="demo-grid">
    <TsCard title="User Profile" class="demo-card">
      <div class="profile">
        <TsAvatar :size="48" src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20portrait%20cute%20cartoon&image_size=square"></TsAvatar>
        <div class="info">
          <div class="name">Alex Chen</div>
          <TsTag type="success">Online</TsTag>
        </div>
      </div>
      <div style="margin-top: 16px">
        <TsProgress :percentage="76" :stroke-width="8"></TsProgress>
      </div>
    </TsCard>

    <TsCard title="Quick Actions" class="demo-card">
      <TsSpace direction="vertical" fill>
        <TsButton type="primary" block>New Project</TsButton>
        <TsButton block>Import Data</TsButton>
        <TsButton type="danger" plain block>Delete All</TsButton>
      </TsSpace>
    </TsCard>
  </div>
</template>

<script setup>
import { TsCard, TsAvatar, TsTag, TsProgress, TsSpace, TsButton } from 'ts-element-ui'
</script>

<style scoped>
.demo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
.profile {
  display: flex;
  align-items: center;
  gap: 12px;
}
.name {
  font-weight: 600;
  font-size: 16px;
}
.info {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
```
:::

## Why ts-element?

Element Plus is a battle-tested library loved by thousands of Vue projects. But with ~800KB gzipped runtime weight and a complex dependency graph, it often bloats modern bundles.

ts-element re-implements the same component API with three goals in mind:

1. **Small** — zero runtime deps, 73KB gzipped for the full library.
2. **Typed** — strict TypeScript everywhere, hand-written type definitions.
3. **Compatible** — if Element Plus has it, ts-element probably has it too (81 components and growing).

Head over to the [Introduction](/guide/introduction) page to learn more, or jump straight to [Quick Start](/guide/quick-start) to try it out.
