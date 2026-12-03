# ts-element 测试经验总结 v1.0

> 文档版本：v1.0
> 编写日期：2026-12-02
> 主题：h() 渲染函数组件库在 v8 覆盖率下达成四维 100% 的实践方法

## 变更历史

| 版本 | 日期 | 变更人 | 变更内容 |
|------|------|--------|----------|
| v1.0 | 2026-12-02 | QA | 首次成文：沉淀覆盖率诊断、假缺口识别、真实缺陷定位与 h() 组件测试模式 |

---

## 一、核心结论

1. **先分清真缺口与假缺口**：v8 报告里 `installXxx`、包 `index.ts`、SSR 守卫的缺口，在全量运行时会被专门用例覆盖；单文件定向运行看到它们属于噪声，不要追。
2. **100% 不等于堆用例**：大部分剩余缺口是不可达的防御性死代码，删除或简化比补测更合理。
3. **覆盖率是发现真实缺陷的探针**：本轮通过缺口定位到 Table 当前行、Upload 状态刷新、Form labelWidth 继承、Form 字段卸载等真实缺陷。
4. **h() 组件没有模板，所有逻辑都在 setup/render**，测试应围绕 props 组合与 DOM 事件驱动，而不是快照。

---

## 二、v8 覆盖率诊断方法

### 2.1 定向运行 + 落盘

Windows PowerShell 下不要用管道二次过滤，否则进程可能提前退出导致 `coverage/coverage-final.json` 不生成：

```powershell
node node_modules/vitest/vitest.mjs run <testfile> --coverage *> run.log
node _cov-detail.mjs <src files> *> detail.txt
Get-Content detail.txt
```

### 2.2 `counts=[0]` 的含义

`_cov-detail.mjs` 输出形如 `B317 type=branch counts=[0] locs=[317]`。单元素 `counts` 表示某个分支/可选链/逻辑短路点从未被走到；多元素表示三元/if 的两臂计数。结合列号切片定位具体子表达式：

```js
line.slice(startCol, endCol)
```

### 2.3 函数覆盖率单独看

语句/分支 100% 不代表函数 100%。v8 的函数计数在 `coverage-final.json` 的 `f` / `fnMap` 中，需单独遍历 `count === 0`。常见未调用函数有两类：

- **props 默认工厂**：`default: () => []`，若测试总是显式传参就永不调用 → 增加一个“不传该 prop”的挂载用例。
- **未消费的导出配置**：如某个 `xxxEmits` 对象只被导出、组件实际用数组 `emits: ['change']` → validator 函数永不执行；直接调用导出的 validator 函数即可。

---

## 三、假缺口清单（无需补测）

| 现象 | 真相 |
|------|------|
| `installXxx` 语句未覆盖 | 由 `install-coverage.test.ts` 全量运行覆盖 |
| `index.ts` 整文件未覆盖 | 由 `index-barrel.test.ts` 全量运行覆盖 |
| SSR 分支（`if (!isClient)`） | 由 `gaps-ssr.test.ts` 覆盖 |
| `(empty-report)` 占位函数 | v8 对空模块的产物，全量运行后消失 |
| 只被其他组件测试覆盖的行 | 定向单文件运行天然缺失，以全量报告为准 |

**纪律**：不要为了定向日志里这些行去写重复用例或加 `v8 ignore`。

---

## 四、h() 渲染组件库的测试模式

### 4.1 事件与插槽

- 用 `mount(Comp, { props, slots: { default: () => h(...) } })`。
- 原生事件用 `trigger`；对原生 disabled 元素，`@vue/test-utils` 不派发事件，需先 `element.removeAttribute('disabled')`。
- 键盘导航用 `trigger('keydown', { key: 'ArrowDown' })`，焦点断言用 `vi.spyOn(el, 'focus')`。

### 4.2 异步挂载与定时器

- `nextFrame` 内部是两次 `requestAnimationFrame`，测试中同步化：
  ```ts
  vi.stubGlobal('requestAnimationFrame', (cb) => { cb(0); return 1 })
  ```
- 动画/自动关闭用 `vi.useFakeTimers()` + `vi.advanceTimersByTime(...)`。
- 函数式 API 通过 `ensureContainer()` 里的 `import('vue').then(mount)` 挂载，断言前需 `await flush()`（多次 `Promise.resolve()` + `nextTick`）。

### 4.3 响应式陷阱（真实缺陷高发区）

| 陷阱 | 症状 | 正确做法 |
|------|------|----------|
| `ref(obj)` 把对象包成 reactive proxy | `refObj.value === rawObj` 恒 false，当前行/选中项高亮失效 | `shallowRef` 或比较稳定 key |
| 把原始对象传入异步回调后改属性 | `fileList` 中状态不刷新 | 从响应式数组取回代理再传入回调 |
| `slots.default?.()` 的克隆丢 children | 子面板内容为空 | 克隆时同时透传 children/slots |
| `vi.resetModules()` 与动态 `import('vue')` | 旧实例定义的组件被新 Vue 挂载，渲染为空或 `ShadowRoot` 报错 | SSR 用例放在文件末尾，或拆独立文件 |

### 4.4 弹层组件

- 通过 `vi.hoisted` 定义可变 mock，再用 `vi.mock('@ts-element-ui/utils', ...)` 注入 `computePosition` 抛错，覆盖 catch 分支。
- 点击外部关闭：同一 tick 连续派发两次 `document` click，可在 watcher 移除监听前命中 `!visible` 早退分支（若该守卫仍保留）。
- 定位计算依赖 `getBoundingClientRect`，用 `vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')` 统一 mock。

### 4.5 表单类

- 通过 `(wrapper.vm as any).$.provides` 找到含 `validateField` 的 symbol 值，拿到 Form 上下文。
- 插槽只暴露 `validate/resetField/clearValidate`；`validateMessage` 从 `.ts-form-item__error` 文本读取。
- 校验框架的默认消息是 `is required`（字段名为空时不带前缀），断言需与实现一致。

### 4.6 数据组件

- Table/TableV2 当前行、树节点：优先用稳定 key 比较，并确保 ref 不被 reactive 包装。
- Transfer：左右列表都会渲染 checkbox，`onChange` 仅 `stopPropagation`；触发两个列表的 change 才能覆盖两个处理函数。

---

## 五、源码边界与纪律

- 只做三类源码改动：**不可达死代码清理**、**真实缺陷修复**、**极少数 `v8 ignore`**（本版本未使用）。
- 删除守卫前必须确认其调用方已保证前置条件（如 `filterTree` 的调用方已判空 keyword），否则会引入行为变化。
- 不要为了覆盖率重构公共 API；导出配置如确属未消费，优先在测试中直接调用其函数，而非删除导出。
- 测试改动只落在 `packages/components/__tests__/**` 与 `vite.config.ts`。

---

## 六、流程建议

1. 先跑一次全量覆盖率，拿到**真实**缺口列表。
2. 对每个缺口判断：假缺口 / 死代码 / 真实缺陷 / 缺场景。
3. 死代码删除、缺陷修复、补测三者并行推进。
4. 每轮改动后 `tsc --noEmit`，再全量跑覆盖率。
5. 语句/分支清零后，单独核对函数覆盖率（`f` 计数）。
6. 最后跑构建，确认改动未破坏产物。
7. 产出测试用例说明、测试报告、经验总结三份文档，记录执行数据、排除项与缺陷清单。