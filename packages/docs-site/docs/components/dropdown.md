---
page: TsDropdownItem
title: 下拉菜单
prev: /guide/quick-start
---

# 下拉菜单 · TsDropdownItem

> TypeScript-first implementation of Element Plus `TsDropdownItem`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsDropdownItem } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

<DemoBlock name="Dropdown" source="<TsDropdown trigger='click'><template #trigger><TsButton>Dropdown</TsButton></template><TsDropdownItem command='a'>Action 1</TsDropdownItem></TsDropdown>">
  <ClientOnly>
    <TsDropdown trigger="click">
      <template #trigger>
        <TsButton>Dropdown</TsButton>
      </template>
      <TsDropdownItem command="a">Action 1</TsDropdownItem>
      <TsDropdownItem command="b">Action 2</TsDropdownItem>
      <TsDropdownItem command="c" divided>Action 3</TsDropdownItem>
    </TsDropdown>
  </ClientOnly>
</DemoBlock>

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `trigger` | `PropType<DropdownTrigger>` | 'hover' | — |  |
| `placement` | `PropType<DropdownPlacement>` | 'bottom-start' | — |  |
| `hideOnClick` | `Boolean` | true | — |  |
| `tabindex` | `Number` | 0 | — |  |
| `showTimeout` | `Number` | 150 | — |  |

## Emits

| Name | Description |
|------|-------------|
| `command` |  |
| `visibleChange` |  |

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

This component implements the Element Plus `TsDropdownItem` API. See the [Element Plus docs](https://element-plus.org/en-US/component/dropdown.html) for upstream reference.
