<template>
  <div class="p-8">
    <h1 class="text-2xl font-bold mb-4">TSElement Nuxt SSR Demo</h1>

    <!-- 这些组件 SSR 友好，应该直接在 HTML 里渲染 -->
    <Button type="primary" @click="count++">Clicked {{ count }} times</Button>
    <Tag type="success">Server-side rendered ✅</Tag>
    <Progress :percentage="75" />
    <Avatar>A</Avatar>

    <!-- Table SSR 应该正确渲染 -->
    <Table :columns="columns" :data="data" border />

    <!-- Dialog / Drawer SSR 应该渲染为空（isClient guard） -->
    <Dialog v-model:visible="show" title="Client-only Dialog">
      This dialog only renders on client side.
    </Dialog>
    <Button @click="show = true">Open Dialog</Button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Button, Tag, Progress, Avatar, Table, Dialog } from 'ts-element-ui'

const count = ref(0)
const show = ref(false)
const columns = [
  { prop: 'name', label: 'Name' },
  { prop: 'role', label: 'Role' },
]
const data = [
  { name: 'Alice', role: 'Engineer' },
  { name: 'Bob', role: 'Designer' },
]
</script>
