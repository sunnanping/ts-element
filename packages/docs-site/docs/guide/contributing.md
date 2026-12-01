---
title: Contributing
order: 6
---

# Contributing

Thanks for considering a contribution to ts-element! This guide walks you through the development environment, repository layout, and the step-by-step process for adding or modifying a component.

## Development Environment

### Requirements

| Tool | Minimum version |
|---|---|
| Node.js | 18+ |
| pnpm (recommended) | 9+ |
| npm | 10+ |
| Git | 2+ |

### One-Time Setup

```bash
git clone https://github.com/sunnanping/ts-element.git
cd ts-element
npm install          # or: pnpm install
```

## Repository Layout

```
ts-element/
├── packages/
│   ├── components/         # Vue components (81 so far)
│   │   └── src/
│   │       └── button/
│   │           ├── Button.ts      # Props / Emits definition
│   │           ├── index.ts       # Named export
│   │           └── __tests__/     # Vitest specs
│   ├── utils/              # 6 self-built utility modules
│   │   └── src/
│   │       ├── position.ts
│   │       ├── date.ts
│   │       ├── validator.ts
│   │       ├── color.ts
│   │       ├── lodash.ts
│   │       └── virtual.ts
│   ├── theme-chalk/        # SCSS + CSS-variable theme
│   ├── locale/             # i18n language packs
│   └── docs-site/          # VitePress documentation (this site)
├── package.json
└── vitest.config.ts
```

## npm Scripts

Run from the repository root:

| Script | What it does |
|---|---|
| `npm run dev` | Start the docs site with Vite (fast iteration) |
| `npm run dev:docs` | Start VitePress dev server |
| `npm run build` | Build every package in dependency order |
| `npm run build:docs` | Build the VitePress documentation site |
| `npm run test` | Run Vitest once for the entire repo |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run typecheck` | Run `tsc --noEmit` across all packages |
| `npm run clean` | Remove all `dist/`, `es/`, `lib/` output directories |

## Adding a New Component

Follow this checklist when introducing a brand-new component:

### 1. Create the component directory

```bash
mkdir -p packages/components/src/my-component
touch packages/components/src/my-component/MyComponent.ts
touch packages/components/src/my-component/index.ts
```

### 2. Define Props & Emits

In `MyComponent.ts`, export a `props` object and an `emits` array. Every prop must have a `type` and a sensible `defaultVal`. All props use Vue's `PropType<T>` generic for strict typing.

```ts
// MyComponent.ts
import type { PropType } from 'vue'

export const MyComponentProps = {
  modelValue: {
    type: String,
    default: '',
  },
  variant: {
    type: String as PropType<'default' | 'compact'>,
    default: 'default',
  },
}

export const MyComponentEmits = ['update:modelValue', 'change']
```

### 3. Register with the barrel exports

Add your component to `packages/components/src/index.ts` so it is available both as a named import and under the default export.

### 4. Add a test

Create `packages/components/src/my-component/__tests__/MyComponent.spec.ts` using Vitest and Vue Test Utils. Every component should have at least a basic render test and a key interaction test.

### 5. Write component documentation

Add a markdown file under `packages/docs-site/docs/components/my-component.md`. Follow the existing files' pattern — front-matter + Features + Installation + Basic Usage (with `:::demo` fences) + Props + Events + Slots tables.

### 6. Update the sidebar

Edit `packages/docs-site/.vitepress/config.ts` and add an entry under the correct category in the `sidebar['/components/']` array.

### 7. Build and smoke-test

```bash
npm run build
npm run dev
```

Open the docs site in your browser and navigate to the new component. Verify the demo renders, dark mode looks right, and the type definition surfaces no errors in `tsc`.

## Pull Request Checklist

- [ ] New component has full TypeScript props / emits definition
- [ ] At least 1 Vitest test covers basic behavior
- [ ] Documentation page added under `docs/components/`
- [ ] Sidebar entry added in `.vitepress/config.ts`
- [ ] `npm run test` passes
- [ ] `npm run typecheck` passes
- [ ] `npm run build` passes

## Questions?

Open a GitHub issue tagged `question` — maintainers will respond within a day or two.
