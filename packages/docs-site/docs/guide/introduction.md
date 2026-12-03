---
title: Introduction
order: 1
---

# Introduction

## What is ts-element?

**ts-element** is a TypeScript-first Vue 3 component library that is API-compatible with [Element Plus](https://element-plus.org/). It re-implements the Element Plus component set from scratch with a drastically smaller footprint and a strictly typed developer experience.

In practical terms: ts-element is what Element Plus would look like if it were built today with zero runtime dependencies and a fanatical focus on bundle size.

### Relationship to Element Plus

| Aspect | Element Plus | ts-element |
|---|---|---|
| TypeScript | Auto-generated from JSDoc | Hand-written strict types |
| Runtime deps | 15+ (async-validator, dayjs, lodash, popperjs, ...) | **0** (Vue 3 only) |
| Gzipped size | ~800 KB | **~73 KB** |
| Components | 90+ | **81** and growing |
| Vue version | 3.3+ | **3.4+** |
| License | MIT | Apache-2.0 |

ts-element is **not** a fork. It is a clean-room re-implementation that respects the public Element Plus component API so that developers can migrate their projects with minimal code changes.

## Key Numbers

| Metric | Value |
|---|---|
| Components | **81** |
| Self-built utility modules | **6** |
| Runtime dependencies | **0** |
| Gzipped bundle | **~73 KB** |
| TypeScript coverage | **100%** |
| EP API compatibility | **~93%** |

## Self-Built Modules

Instead of bundling heavy third-party libraries, ts-element ships with six lightweight, purpose-built utility modules that cover the needs of all components:

| Module | Path | Replaces | Description |
|---|---|---|---|
| `position` | `packages/utils/src/position.ts` | `@popperjs/core` | DOM positioning and popover placement calculation |
| `date` | `packages/utils/src/date.ts` | `dayjs` | Date parsing, formatting and arithmetic |
| `validator` | `packages/utils/src/validator.ts` | `async-validator` | Synchronous rule-based form validation |
| `color` | `packages/utils/src/color.ts` | — | Color parsing, mixing, lightness/darkness utilities |
| `lodash` | `packages/utils/src/lodash.ts` | `lodash-es` | Common helpers (`debounce`, `throttle`, `cloneDeep`, `merge`, ...) |
| `virtual` | `packages/utils/src/virtual.ts` | `element-plus/es/components/virtual-list` | Virtual scrolling primitives for `TsTableV2`, `TsTreeV2`, `TsSelectV2` |

All six modules are exported from the root of `ts-element/utils` and can be used directly in application code if needed.

## Package Layout

```
ts-element/
├── packages/
│   ├── components/       # All 81 Vue components
│   ├── utils/            # 6 self-built utility modules
│   ├── theme-chalk/      # SCSS-based CSS variable theme
│   ├── locale/           # i18n language packs
│   └── docs-site/        # This documentation site
```

Continue to [Installation](/guide/installation) to get started.
