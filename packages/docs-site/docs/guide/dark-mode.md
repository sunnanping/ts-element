---
title: Dark Mode
order: 5
---

# Dark Mode

ts-element ships with a production-ready dark theme out of the box. It uses CSS variables under the hood, so switching between light and dark is as simple as toggling a class on the root element.

## Quick Toggle

```ts
// Enable dark mode
document.documentElement.classList.add('dark')

// Disable dark mode
document.documentElement.classList.remove('dark')

// Toggle
document.documentElement.classList.toggle('dark')
```

That is it. All 81 components pick up the change automatically — no prop passing, no context providers.

## How It Works

The default stylesheet defines CSS variables on `:root` and overrides them under the `html.dark` selector:

```css
:root {
  --ts-color-bg-page: #f5f7fa;
  --ts-color-text-primary: #303133;
  /* ... */
}

html.dark {
  --ts-color-bg-page: #1d1e1f;
  --ts-color-text-primary: #e5eaf3;
  /* ... */
}
```

Because every component uses these variables rather than hard-coded hex values, a single class toggle re-themes the entire library.

## Pair with `prefers-color-scheme`

Respect the user's OS preference on first load:

```ts
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
if (prefersDark) {
  document.documentElement.classList.add('dark')
}
```

## Persisting the Choice

Store the user's preference in `localStorage` and restore it on app boot:

```ts
const saved = localStorage.getItem('theme')
if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark')
}
```

## Customizing the Dark Palette

Override specific CSS variables after ts-element loads. The dark-variant variables usually share the same name as the light ones — just reassign them inside `html.dark`:

```css
html.dark {
  --ts-color-primary: #818cf8;
  --ts-color-bg-page: #0f172a;
  --ts-color-bg: #1e293b;
  --ts-color-border: #334155;
}
```

For a full list of overrideable variables, inspect the generated stylesheet at `node_modules/ts-element-ui/theme-chalk/style.css` (search for `--ts-`).

## Tailwind / UnoCSS Users

If your app already uses Tailwind or UnoCSS with `darkMode: 'class'`, ts-element's `html.dark` toggle integrates seamlessly — the selector is identical.
