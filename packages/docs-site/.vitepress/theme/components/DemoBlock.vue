<template>
  <div class="demo-block">
    <div class="demo-block__preview">
      <slot v-if="$slots.default" />
      <component :is="comp" v-else-if="comp" />
      <div v-else class="demo-block__fallback">{{ name }} preview</div>
    </div>
    <details class="demo-block__source">
      <summary>Show code</summary>
      <pre><code>{{ source }}</code></pre>
    </details>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import * as TSElement from 'ts-element-ui'

const props = defineProps<{ name: string; source?: string }>()
const comp = computed(() => (TSElement as any)[props.name])
</script>

<style>
.demo-block { border: 1px solid var(--vp-c-divider); border-radius: 8px; margin: 16px 0; overflow: hidden; }
.demo-block__preview { padding: 24px; background: var(--vp-c-bg-soft); }
.demo-block__source { padding: 12px 24px; font-size: 13px; }
.demo-block__source pre { margin: 8px 0 0; overflow: auto; }
</style>