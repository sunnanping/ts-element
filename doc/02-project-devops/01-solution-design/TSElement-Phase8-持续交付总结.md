# ts-element Phase 8 持续交付总结

> 交付日期：2026-12-01
> 基线：Phase 7（81 测试文件 / 783 用例 / 行覆盖 92.67% / 真渲染 25 页 / 摇树 2.6%）
> 本轮：源码缺陷清零 + 文档真渲染扩容 + 按需 CSS + 构建提速

---

## 一、核心指标

| 指标 | Phase 7 | **Phase 8** | 变化 |
|------|---------|-------------|------|
| 测试用例 | 783 | **787** | +4 |
| 行覆盖率 | 92.67% | 92.67%+ | 持平/微升 |
| 真渲染文档页 | 25 | **36** | +11 |
| 组件级 CSS 产物 | 0 | **44 个** | 新增 |
| button.css 体积 | — | **7.0 KB**（全量 62.5 KB） | 11% |
| components dts 构建耗时 | 214s | **107s** | **-50%** |
| 已导出组件 | 80 | **81** | 修 `Image` 漏导出 |
| 摇树比例 | 2.6% | 2.6% | 保持 |

---

## 二、三处源码缺陷修复（附根因）

| # | 缺陷 | 根因 | 修复 |
|---|------|------|------|
| 1 | Menu 的 `select` 事件不生效 | `MenuContext` 是普通对象，`activeIndex` 变更不具响应性；MenuItem 点击未走统一 `handleSelect` | context 改 `reactive`；新增 `handleSelect(index, indexPath)` 向上 emit `select`；MenuItem 点击改调它，path 含 SubMenu 父级 index |
| 2 | Table 表头全选框未挂载 | `handleSelectAll` 已实现但从未绑定到表头 checkbox | 新增 `isAllSelected` computed，表头渲染 `input.ts-table__select-all` 并绑定 `change` |
| 3 | Upload 卸载时 abort 命不中 | `fileList` 是深层响应式 ref，卸载遍历拿到 Proxy，而 WeakMap 的 key 是原始对象引用，永不相等 | 改用 `Map<number, XMLHttpRequest>` 以 `file.uid` 为 key；成功/失败 delete；卸载时对 `readyState < 4` 的 XHR 执行 abort 后 clear |

**新增 4 个用例**：
- Menu：点击普通项 → `select` payload `['about', ['about']]`；点击 SubMenu 子项 → `['child', ['sub','child']]`
- Table：点击表头全选 → 全部行选中 + `select-all` + `selection-change` 含全部行；取消 → 空数组
- Upload：启动上传后 `unmount()` → `xhr.abort` 被调用 1 次

---

## 三、第四处缺陷：`Image` 组件漏导出（本轮发现并修复）

**发现途径**：文档站真渲染扩容时，`<TsImage>` 被解析为空注释。

**根因**：`packages/components/src/image/` 目录、`Image.ts`、`index.ts` 均完整存在，
但主入口 `src/index.ts` 从未 import/export/install 它 —— 用户无法使用。

**修复**：
- `packages/components/src/index.ts`：补 `import { Image }` + `export { Image }` + `export type { ImageProps, ImageFit, ImageEmits }`
- `install()` 中补 `app.component('TsImage', Image)`
- `global-components.d.ts`：补 `TsImage: typeof Image`
- `packages/main/src/resolver.ts`：已有 `TsImage: 'Image'` 映射，无需改
- 重新构建 components dist，验证 `dist/index.js` 含 `TsImage`
- 文档站 `image.md`（EN/ZH）恢复为 `<DemoBlock>` 真渲染

> 至此 81 个组件目录全部可导出使用。

---

## 四、文档站真渲染：25 → 36 页

### 本轮新增 20 个组件页（EN + ZH 各一份）

`icon / link / space / card / collapse / timeline / descriptions / empty / result /
skeleton / rate / breadcrumb / menu / dropdown / tooltip / popover / dialog /
segmented / statistic / drawer`

外加 `image`（修复导出后启用），累计真渲染页 **36 个**（EN 18 + ZH 18）。

### SSR 守卫处理

经读源码确认，`Dropdown / Popover / Dialog / Drawer / ColorPicker / Transfer` 的
`setup` 含 `if (!isClient) return () => null`，文档页用 `<ClientOnly>` 包裹，
避免 hydration 不一致。`Tooltip / Menu` 无守卫，直接渲染。

### 构建核验（vitepress build exit 0）

| 页面 | SSR HTML 中组件节点数 |
|------|---------------------|
| card.html | 4 |
| timeline.html | 22 |
| descriptions.html | 16 |
| collapse.html | 11 |
| rate.html | 6 |
| breadcrumb.html | 7 |
| segmented.html | 9 |
| statistic.html | 4 |
| icon / link / space / empty / result / skeleton / menu / tooltip | 2–6 |

ClientOnly 页（dropdown / popover / dialog / drawer）SSR 下为 0、水合后渲染，符合预期。

---

## 五、组件级 CSS 按需产物

### 新增构建脚本

`scripts/build-css-per-component.mjs` —— 用 `sass.compileString` 对
`packages/theme-chalk/src/*.scss`（排除 `common/`、`index.scss`、`_` 前缀）
逐个编译，注入 `@use "common/var" as *;` 预处理，输出到
`packages/theme-chalk/dist/components/<name>.css`。

为保证单文件可独立使用，每个产物内联了 `:root` CSS 变量。

### 产物与接入方式

```
packages/theme-chalk/dist/
├── index.css                 # 全量 62.5 KB（保留）
└── components/
    ├── button.css            # 7.0 KB
    ├── table.css
    └── ...                   # 共 44 个
```

`package.json` 新增导出：
```json
"./components/*": "./dist/components/*.css"
```

用户可按需引入：
```ts
import 'ts-element-ui/theme-chalk/components/button.css'
```

---

## 六、构建提速

| 包 | 改动前 | 改动后 | 说明 |
|----|--------|--------|------|
| components | 214s | **107s** | `rollupTypes: false` + `insertTypesEntry: true`（-50%） |
| main | 126s | 126s | 尝试多文件 dts 后**已回退** |

**main 回退原因**：多文件 d.ts 会把 `@ts-element-ui/theme-chalk` 别名展开成
`../../theme-chalk/src/index.scss`，消费方在无 `skipLibCheck` 时报 `TS2307`，
属真实类型回归，按约定回退为 `rollupTypes: true`。

**现状**：整链约 24 分钟，瓶颈在 `utils/hooks/locale/main` 仍用 `rollupTypes: true`
（各约 4 分钟）。后续建议这几个包也改多文件 dts，并处理跨包 `.ts` 说明符。

**类型验证**：`npx tsc --noEmit` 0 错误；`import { Button, Card, ButtonProps } from 'ts-element-ui'`
可正常解析。

---

## 七、全链路验证

| 检查项 | 结果 |
|--------|------|
| `npx tsc --noEmit` | ✅ exit 0 |
| `npx vitest run` | ✅ 81 files / 787 tests |
| `node examples/ssr-render/ssr.mjs` | ✅ 4/4 |
| `npx playwright test` | ✅ 25/25 |
| `node scripts/verify-treeshake.mjs` | ✅ 2.6%（9.3 KB / 356.4 KB） |
| `npm run build` | ✅ exit 0（components -50% 耗时） |
| `npx vitepress build` | ✅ exit 0，36 页真渲染 |

> 环境提示：本机内存紧张时并行跑 vitest + playwright 会导致进程级 `exit -1`（非断言失败）。
> 建议串行执行测试任务。

---

## 八、本轮变更文件

**源码（3 个）**
`packages/components/src/menu/Menu.ts`、`src/table/Table.ts`、`src/upload/Upload.ts`

**导出修复（2 个）**
`packages/components/src/index.ts`、`src/global-components.d.ts`

**测试（3 个）**
`Menu.test.ts`、`Table.test.ts`、`upload.test.ts`

**文档（42 个 md）**
EN/ZH 各 20 个组件页 + image 两页

**构建（3 个）**
`scripts/build-css-per-component.mjs`（新增）、
`packages/theme-chalk/package.json`、`packages/components/vite.config.ts`

---

## 九、下一轮建议

| 优先级 | 项目 | 说明 |
|--------|------|------|
| P2 | 剩余 45 个组件页真渲染 | 当前 36/81 |
| P2 | `utils/hooks/locale/main` 改多文件 dts | 解决整链 24 分钟瓶颈 |
| P3 | 按需 CSS 的构建接入 theme-chalk 的 `exports` 文档化 | README 补用法 |
| P3 | E2E 扩到 35 组件 | 当前 25 |
| P4 | npm publish 实发 | 需 NPM_TOKEN 与版本定版 |