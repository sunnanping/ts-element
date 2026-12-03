---
page: TsDropdownItem
title: 下拉菜单
prev: /guide/quick-start
---

# 下拉菜单 · TsDropdownItem

> TypeScript 原生实现 of Element Plus `TsDropdownItem`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsDropdownItem } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

<DemoBlock name="Dropdown" source="<TsDropdown trigger='click'><template #trigger><TsButton>下拉菜单</TsButton></template><TsDropdownItem command='a'>操作一</TsDropdownItem></TsDropdown>">
  <ClientOnly>
    <TsDropdown trigger="click">
      <template #trigger>
        <TsButton>下拉菜单</TsButton>
      </template>
      <TsDropdownItem command="a">操作一</TsDropdownItem>
      <TsDropdownItem command="b">操作二</TsDropdownItem>
      <TsDropdownItem command="c" divided>操作三</TsDropdownItem>
    </TsDropdown>
  </ClientOnly>
</DemoBlock>

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `trigger` | `PropType<DropdownTrigger>` | 'hover' | — |  |
| `placement` | `PropType<DropdownPlacement>` | 'bottom-start' | — |  |
| `hideOnClick` | `Boolean` | true | — |  |
| `tabindex` | `Number` | 0 | — |  |
| `showTimeout` | `Number` | 150 | — |  |

## 事件

| Name | Description |
|------|-------------|
| `command` |  |
| `visibleChange` |  |

## 插槽

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## 样式定制

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API 兼容性

本组件实现了 Element Plus 的 `TsDropdownItem` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/dropdown.html) for upstream reference.
