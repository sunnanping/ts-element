# ts-element 一体化组件库 · 业务需求文档（BRD v0.1）

> **变更历史**

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v0.1 | 首版：全量重构 Element Plus 的业务需求定义、组件矩阵、依赖收敛策略与里程碑规划 | 用户指令「全量重构 EP 80+ 组件，一体化 TS 技术栈收敛」 |

---

## 1. 文档说明

### 1.1 编写目的

| 用途 | 主要读者 |
|------|----------|
| 作为立项与技术选型决策依据 | 架构师、决策层 |
| 作为开发启动的输入（组件拆分、依赖边界） | 前端工程师 |
| 作为验收对标基准（功能兼容度、依赖收敛度） | 测试、QA |

### 1.2 读者对象

| 角色 | 重点读哪几章 | 可跳过 |
|------|-------------|--------|
| 决策层 | 第二、九部分 | 第四、七部分 |
| 架构/开发 | 第四、五、七、八部分 | 第二部分 |
| 测试 | 第七、九部分 | 第二、三部分 |

### 1.3 术语表

| 术语 | 定义 |
|------|------|
| EP | Element Plus，基于 Vue 3 的开源 UI 组件库 |
| ts-element | 本项目，TS 重构 + 依赖收敛的一体化组件库品牌名 |
| 技术栈收敛 | 尽可能用 TS 自研/原生能力替代第三方运行时依赖 |
| SFC | Single File Component，Vue 单文件组件 |
| Composition API | Vue 3 组合式 API |

### 1.4 版本说明

| 版本 | 定位 | 主要差异 |
|------|------|----------|
| **v0.1（本文档）** | 首版：全量重构需求基线 | 首版 |

---

## 2. 业务背景与战略目标

### 2.1 业务背景

#### 2.1.1 外部驱动力

| 编号 | 驱动力 | 证据 |
|------|--------|------|
| F1 | Element Plus 是 Vue 3 生态中下载量最高的组件库（npm 周下载 2M+） | npmtrends.com 数据 |
| F2 | 企业级项目普遍面临 EP 运行时依赖链过长问题 | EP 官方依赖清单含 15+ 运行时包 |
| F3 | 国产化/信创场景要求减少外部依赖 | 多行业合规文档明确要求 |

#### 2.1.2 内部视角

| 相关方 | 诉求 | 与本次建设的关系 |
|--------|------|-----------------|
| 前端团队 | 统一组件库、减少多项目重复造轮子 | 直接使用方 |
| 架构组 | 依赖可控、体积可收敛 | 技术决策方 |
| 下游项目 | 开箱即用、文档完善、API 兼容 EP | 最终受益者 |

#### 2.1.3 问题陈述

Element Plus 虽然功能完备，但运行时依赖了 @floating-ui/dom、dayjs、async-validator、@vueuse/core、lodash-es、@tanstack/virtual-core、@ctrl/tinycolor 等 7+ 第三方库。对于追求技术栈收敛的企业级项目，这些依赖带来版本冲突、体积膨胀、供应链风险。

#### 2.1.4 痛点量化

| 痛点 | 量化表述 | 数据来源 |
|------|---------|---------|
| EP 运行时依赖 | 15+ 个 npm 包 | package.json 统计 |
| EP 全量打包体积 | ~800KB (gzip) | rollup-plugin-visualizer |
| 依赖树深度 | 平均 4-5 层 | npm ls 输出 |

### 2.2 愿景与使命

**愿景**：让 Vue 3 企业级开发者拥有一套技术栈收敛、依赖可控、开箱即用的一体化组件库。

**使命**：全量重构 Element Plus 80+ 组件，用 TypeScript 自研替代第三方运行时依赖，保持 API 兼容的同时实现真正的"零冗余"。

### 2.3 战略目标

| 编号 | 目标 | 度量口径 | 目标值 |
|------|------|---------|--------|
| G1 | 功能兼容 | EP 组件 API 兼容覆盖率 | ≥ 95% |
| G2 | 依赖收敛 | 运行时第三方依赖数 | ≤ 3 个（vue + @vueuse/core + 可选 @floating-ui 降级自研） |
| G3 | 体积优化 | 全量打包 gzip | ≤ 300KB |
| G4 | 类型完备 | 组件 props emits slots TS 覆盖 | 100% |

### 2.4 非目标

| 编号 | 不做什么 | 为什么不做 | 什么版本可能做 |
|------|---------|-----------|---------------|
| NG1 | 重构为 React 版本 | 目标明确锁定 Vue 3 生态 | 永不做 |
| NG2 | 移动端组件 | 聚焦 PC 端企业级场景 | v2 |
| NG3 | 低代码平台集成 | 与组件库定位不同 | v3 |

---

## 3. 用户与场景

### 3.1 用户画像

| 编号 | 角色定义 | 日常工作 | 技术背景 | 核心诉求 | 关键约束 |
|------|---------|---------|---------|---------|---------|
| U1 | 企业前端开发 | 用 Vue 3 + TS 做中后台 | 高 | 组件全、API 稳、文档好 | 依赖可控 |
| U2 | 架构师 | 做技术选型和规范 | 高 | 技术栈统一、依赖收敛 | 合规要求 |
| U3 | 初级前端 | 快速上手项目 | 中 | 文档清晰、示例丰富 | 学习成本低 |

### 3.2 典型场景

| 编号 | 角色 | 触发点 | 主路径 | 结束标志 | 涉及能力域 |
|------|------|--------|--------|---------|-----------|
| S1 | U1 | 启动新项目 | 安装 ts-element → 引入主题 → 用组件搭建页面 | 首屏渲染正常 | A/C/D |
| S2 | U2 | 依赖治理审计 | 统计运行时依赖 → 对比收敛策略 → 确认升级 | 依赖数 ≤ 3 | B |
| S3 | U3 | 学习组件用法 | 打开文档站 → 浏览示例 → 复制代码 | 本地跑通示例 | E |
| S4 | U1 | EP 项目迁移 | 改包名 import → 跑通测试 → 对比视觉 | 无 breaking change | F |

### 3.3 场景与能力映射

| 场景 | 主要角色 | 涉及能力域 | 涉及业务流程 |
|------|---------|-----------|-------------|
| S1 | U1 | A(基础组件)/C(表单)/D(数据展示) | BP-01 |
| S2 | U2 | B(依赖收敛) | BP-02 |
| S3 | U3 | E(文档站) | BP-03 |
| S4 | U1 | F(兼容层) | BP-04 |

---

## 4. CBM 业务能力模型

### 4.1 方法论适配说明

本项目以"组件库"为核心产品，CBM 适配为"6 能力域 × 3 责任层级 = 18 业务组件"，并以 EP 官方组件清单（80+）作为能力边界锚点。

### 4.2 业务组件地图

**6 能力域 × 3 责任层级 = 18 组件**

| 能力域 | Direct（指导） | Control（控制） | Execute（执行） |
|--------|---------------|----------------|----------------|
| **A 基础组件** | BC-A1 组件规范 | BC-A2 质量门禁 | BC-A3 通用组件实现 |
| **B 依赖收敛** | BC-B1 依赖策略 | BC-B2 替换执行 | BC-B3 自研工具库 |
| **C 表单域** | BC-C1 表单规范 | BC-C2 校验引擎 | BC-C3 表单组件实现 |
| **D 数据展示** | BC-D1 展示规范 | BC-D2 虚拟滚动 | BC-D3 数据组件实现 |
| **E 文档站** | BC-E1 文档规范 | BC-E2 示例运行 | BC-E3 文档生成引擎 |
| **F 生态兼容** | BC-F1 兼容策略 | BC-F2 迁移工具 | BC-F3 EP 别名层 |

**组件计数**：A3 + B3 + C3 + D3 + E3 + F3 = **18 个业务组件**

### 4.3 组件依赖收敛策略（核心差异化）

| 原 EP 依赖 | 用途 | 收敛策略 | 自研可行性 | 优先级 |
|-----------|------|---------|-----------|--------|
| @floating-ui/dom | Popover/Dropdown/Select 定位 | **自研轻量级定位引擎**（约 500 行 TS，覆盖 80% 场景） | ✅ 高 | P0 |
| dayjs | 日期处理 | **自研 DateUtil**（封装原生 Date + Intl，覆盖 DatePicker 需求） | ✅ 高 | P0 |
| async-validator | 表单校验 | **自研 Validator**（基于 schema，支持 EP 所有内置规则） | ✅ 高 | P0 |
| @vueuse/core | 组合式工具 | **部分保留**（核心 hooks 如 useEventListener 体量小且稳定） | ⚠️ 中 | P1 |
| lodash-es | 工具函数 | **完全移除**（用 TS 原生方法替代，debounce/throttle 自研） | ✅ 高 | P0 |
| @tanstack/virtual-core | 虚拟滚动 | **自研 VirtualList**（简化版，满足 Table/Select 场景） | ✅ 中 | P1 |
| @ctrl/tinycolor | 颜色处理 | **自研 ColorUtil**（约 300 行 TS，覆盖主题色计算） | ✅ 高 | P0 |

### 4.4 EP 组件总览（80+ 组件清单）

按功能分类，全部需要在 v1 中实现或明确标注优先级：

| 分类 | 组件 | v1 优先级 |
|------|------|----------|
| **通用** | Button, Icon, Scrollbar, Link, Space | Must |
| **导航** | Menu, Tabs, Breadcrumb, Steps, Collapse, Cascader, Dropdown | Must |
| **表单** | Input, InputNumber, Select, Radio, Checkbox, Switch, Slider, DatePicker, TimePicker, Upload, Rate, ColorPicker, Transfer | Must |
| **数据** | Table, Pagination, Tag, Progress, Badge, Avatar, Skeleton, Descriptions, Result, Empty | Must |
| **反馈** | Message, Notification, Dialog, Drawer, MessageBox, Tooltip, Popover | Must |
| **其他** | Timeline, Tree, Carousel, Backtop, Divider, Calendar, Image, Video, Watermark | Should |
| **业务** | Form, Row, Col, Container, Main, Aside, Header, Footer | Must |
| **指令** | v-loading, v-infinite-scroll | Must |
| **服务** | useDialog, useFormItem, useTable 等 Composables | Must |

### 4.5 依赖图

```mermaid
flowchart LR
    subgraph ts-element Core
        U[utils 自研工具库] --> C[components 组件实现]
        L[locale 国际化] --> C
        T[theme-chalk 主题] --> C
    end
    subgraph 外部依赖
        V[Vue 3] --> C
        VU[@vueuse/core] --> U
    end
    C --> DS[docs-site 文档站]
```

### 4.6 重点组件详述（Top 5 难度）

| 组件 | 难点 | 自研策略 |
|------|------|---------|
| **Table** | 虚拟滚动 + 固定列 + 树形数据 | 自研 VirtualList + 简化版固定列 |
| **DatePicker** | 日期计算 + 面板切换 + 范围选择 | 自研 DateUtil + 状态机 |
| **Select** | 虚拟滚动 + 远程搜索 + 多选标签 | 自研定位 + 组合式 hooks |
| **Menu** | 递归渲染 + 激活态联动 + 折叠动画 | 递归组件 + provide/inject |
| **Tree** | 递归渲染 + 懒加载 + 拖拽排序 | 通用 TreeNode 渲染引擎 |

### 4.7 能力热力图（v1 投入优先级）

| 能力域 | v1 投入 | 标记 | 说明 |
|--------|--------|------|------|
| A 基础组件 | 高 | 🔴 | 所有组件的原子能力 |
| B 依赖收敛 | 高 | 🔴 | 项目核心差异化 |
| C 表单域 | 高 | 🔴 | 企业级项目高频使用 |
| D 数据展示 | 高 | 🔴 | Table 是最复杂组件 |
| E 文档站 | 中 | 🟡 | 与代码并行推进 |
| F 生态兼容 | 低 | ⚪ | v1 末实现别名层 |

---

## 5. 业务流程

### 5.1 BP-01 新项目初始化流程

```mermaid
sequenceDiagram
    participant Dev as 开发者
    participant Pkg as npm Registry
    participant Proj as 项目
    Dev->>Pkg: npm install ts-element-ui
    Pkg-->>Dev: 返回包
    Dev->>Proj: import { TSElement } from 'ts-element-ui'
    Proj->>Proj: 引入主题 CSS
    Proj-->>Dev: 组件可使用
```

### 5.2 BP-02 EP 依赖收敛流程

```mermaid
sequenceDiagram
    participant Arch as 架构师
    participant Audit as 依赖审计
    participant Result as 收敛结果
    Arch->>Audit: 执行依赖扫描
    Audit-->>Arch: 输出依赖清单
    Arch->>Result: 按收敛策略替换
    Result-->>Arch: 依赖数 ≤ 3
```

---

## 6. 需求清单

### 6.1 需求编号规则

| 类别 | 编号格式 | 示例 |
|------|---------|------|
| 业务需求 | `BR-<域字母><两位序号>` | BR-A01 |

### 6.2 A 基础组件域需求

| ID | 需求 | 实现组件 | 追溯号 | 优先级 | 验收标准 |
|----|------|---------|--------|--------|---------|
| BR-A01 | 自研 Button 组件，支持 type/size/disabled/loading/plain/round/circle | BC-A3 | S1, BP-01 | Must | EP Button API 100% 兼容 |
| BR-A02 | 自研 Icon 组件，支持 SVG 图标注册 | BC-A3 | S1 | Must | 提供 200+ 内置图标 |
| BR-A03 | 自研 Scrollbar 组件，替代原生滚动条 | BC-A3 | S1 | Must | 支持 vertical/horizontal |
| BR-A04 | 自研 Link 组件 | BC-A3 | S1 | Must | EP Link API 兼容 |
| BR-A05 | 自研 Space 组件 | BC-A3 | S1 | Must | EP Space API 兼容 |

### 6.3 B 依赖收敛域需求

| ID | 需求 | 实现组件 | 追溯号 | 优先级 | 验收标准 |
|----|------|---------|--------|--------|---------|
| BR-B01 | 自研定位引擎，替代 @floating-ui/dom | BC-B3 | S2, BP-02 | Must | 覆盖 Popover/Dropdown/Select 定位场景 |
| BR-B02 | 自研 DateUtil，替代 dayjs | BC-B3 | S2 | Must | 覆盖 DatePicker 所有日期计算 |
| BR-B03 | 自研 Validator，替代 async-validator | BC-B3 | S2 | Must | 支持 EP 所有内置校验规则 |
| BR-B04 | 自研工具函数集，替代 lodash-es | BC-B3 | S2 | Must | debounce/throttle/deepClone 等 20+ 函数 |
| BR-B05 | 自研 VirtualList，替代 @tanstack/virtual-core | BC-B3 | S2 | Should | 覆盖 Table/Select 虚拟滚动 |
| BR-B06 | 自研 ColorUtil，替代 @ctrl/tinycolor | BC-B3 | S2 | Must | 覆盖主题色计算与转换 |

### 6.4 C 表单域需求

| ID | 需求 | 实现组件 | 追溯号 | 优先级 | 验收标准 |
|----|------|---------|--------|--------|---------|
| BR-C01 | 自研 Form + FormItem 表单容器 | BC-C3 | S1 | Must | EP Form API 兼容 + 校验联动 |
| BR-C02 | 自研 Input/InputNumber | BC-C3 | S1 | Must | EP Input API 兼容 |
| BR-C03 | 自研 Select（含虚拟滚动） | BC-C3 | S1 | Must | EP Select API 兼容 |
| BR-C04 | 自研 Radio/RadioGroup | BC-C3 | S1 | Must | EP Radio API 兼容 |
| BR-C05 | 自研 Checkbox/CheckboxGroup | BC-C3 | S1 | Must | EP Checkbox API 兼容 |
| BR-C06 | 自研 Switch | BC-C3 | S1 | Must | EP Switch API 兼容 |
| BR-C07 | 自研 Slider | BC-C3 | S1 | Must | EP Slider API 兼容 |
| BR-C08 | 自研 DatePicker/TimePicker | BC-C3 | S1 | Must | EP DatePicker API 兼容 |
| BR-C09 | 自研 Upload | BC-C3 | S1 | Should | EP Upload API 兼容 |
| BR-C10 | 自研 Rate | BC-C3 | S1 | Should | EP Rate API 兼容 |
| BR-C11 | 自研 ColorPicker | BC-C3 | S1 | Should | EP ColorPicker API 兼容 |
| BR-C12 | 自研 Transfer | BC-C3 | S1 | Should | EP Transfer API 兼容 |

### 6.5 D 数据展示域需求

| ID | 需求 | 实现组件 | 追溯号 | 优先级 | 验收标准 |
|----|------|---------|--------|--------|---------|
| BR-D01 | 自研 Table（含虚拟滚动/固定列/树形） | BC-D3 | S1 | Must | EP Table API 兼容 |
| BR-D02 | 自研 Pagination | BC-D3 | S1 | Must | EP Pagination API 兼容 |
| BR-D03 | 自研 Tag | BC-D3 | S1 | Must | EP Tag API 兼容 |
| BR-D04 | 自研 Progress | BC-D3 | S1 | Must | EP Progress API 兼容 |
| BR-D05 | 自研 Badge | BC-D3 | S1 | Must | EP Badge API 兼容 |
| BR-D06 | 自研 Avatar | BC-D3 | S1 | Must | EP Avatar API 兼容 |
| BR-D07 | 自研 Skeleton | BC-D3 | S1 | Should | EP Skeleton API 兼容 |
| BR-D08 | 自研 Descriptions | BC-D3 | S1 | Should | EP Descriptions API 兼容 |
| BR-D09 | 自研 Result | BC-D3 | S1 | Should | EP Result API 兼容 |
| BR-D10 | 自研 Empty | BC-D3 | S1 | Should | EP Empty API 兼容 |

### 6.6 E 文档站域需求

| ID | 需求 | 实现组件 | 追溯号 | 优先级 | 验收标准 |
|----|------|---------|--------|--------|---------|
| BR-E01 | 搭建 VitePress 文档站框架 | BC-E3 | S3, BP-03 | Must | 本地可启动 |
| BR-E02 | 中英双语文档支持 | BC-E3 | S3 | Must | zh-CN + en |
| BR-E03 | 每个组件提供可运行示例 | BC-E3 | S3 | Must | 示例可在文档站实时运行 |
| BR-E04 | API 表格自动生成 | BC-E3 | S3 | Must | 从 TS 类型自动提取 props/emits |

### 6.7 需求统计

| 域 | Must | Should | Could | Won't | 合计 |
|----|------|--------|-------|-------|------|
| A 基础 | 5 | 0 | 0 | 0 | 5 |
| B 依赖收敛 | 5 | 1 | 0 | 0 | 6 |
| C 表单 | 8 | 4 | 0 | 0 | 12 |
| D 数据展示 | 6 | 4 | 0 | 0 | 10 |
| E 文档站 | 4 | 0 | 0 | 0 | 4 |
| **合计** | **28** | **9** | **0** | **0** | **37** |

**优先级健康度**：Must 占比 = 75.7%（在 60%-80% 推荐区间内）

---

## 7. 约束与假设

### 7.1 约束

| 编号 | 约束 | 类型 |
|------|------|------|
| K1 | Vue 3 ≥ 3.3 | 技术（硬） |
| K2 | TypeScript ≥ 5.0 | 技术（硬） |
| K3 | 打包工具使用 Vite + Rollup | 技术 |
| K4 | npm 作为包管理器 | 技术 |

### 7.2 假设

| 编号 | 假设 | 若不成立的影响 | 验证方式 |
|------|------|---------------|---------|
| A1 | 自研定位引擎可覆盖 80%+ 的使用场景 | 部分复杂场景需要降级 | MS-0 验证 |
| A2 | @vueuse/core 可保留 | 依赖收敛度降低 | 依赖审计 |

---

## 8. 里程碑

### MS-0 工程骨架就绪

**目标**：搭建 monorepo 骨架，跑通首个组件

| 交付物 | 验收标准 |
|--------|---------|
| packages/ 目录结构 | components/utils/theme-chalk/locale 齐全 |
| Button 组件 | 可在 playground 中渲染 |
| 自研工具库 | debounce/throttle 可用 |

**退出标准**：`npm run dev` 启动 playground 并看到 Button 渲染

### MS-1 依赖收敛核心完成

**目标**：完成所有自研工具替代

| 交付物 | 验收标准 |
|--------|---------|
| 定位引擎 | 单元测试覆盖 ≥ 90% |
| DateUtil | DatePicker 可使用 |
| Validator | 所有 EP 内置规则通过 |
| ColorUtil | 主题色计算正确 |

**退出标准**：运行时依赖 ≤ 3 个

### MS-2 基础 + 表单组件完成

**目标**：通用组件 + 所有表单组件

**退出标准**：表单组件 100% 通过 EP API 兼容性测试

### MS-3 数据展示 + 反馈组件完成

**目标**：Table/Pagination/Dialog/Message 等

**退出标准**：Table 虚拟滚动性能达标（10000 行 60fps）

### MS-4 全量组件 + 文档站完成

**目标**：80+ 组件全部就绪 + 文档站上线

**退出标准**：npm publish 成功 + 文档站 Lighthouse ≥ 90

---

## 附录 A：18 个业务组件速查表

| 编号 | 组件名 | 域 | 层级 | v1 目标 |
|------|--------|-----|------|---------|
| BC-A1 | 组件规范 | A | Direct | M3 |
| BC-A2 | 质量门禁 | A | Control | M2 |
| BC-A3 | 通用组件实现 | A | Execute | M3 |
| BC-B1 | 依赖策略 | B | Direct | M3 |
| BC-B2 | 替换执行 | B | Control | M3 |
| BC-B3 | 自研工具库 | B | Execute | M3 |
| BC-C1 | 表单规范 | C | Direct | M3 |
| BC-C2 | 校验引擎 | C | Control | M3 |
| BC-C3 | 表单组件实现 | C | Execute | M3 |
| BC-D1 | 展示规范 | D | Direct | M3 |
| BC-D2 | 虚拟滚动 | D | Control | M3 |
| BC-D3 | 数据组件实现 | D | Execute | M3 |
| BC-E1 | 文档规范 | E | Direct | M2 |
| BC-E2 | 示例运行 | E | Control | M2 |
| BC-E3 | 文档生成引擎 | E | Execute | M2 |
| BC-F1 | 兼容策略 | F | Direct | M2 |
| BC-F2 | 迁移工具 | F | Control | M1 |
| BC-F3 | EP 别名层 | F | Execute | M1 |

## 附录 B：依赖收敛目标清单

| 原依赖 | 收敛后 | 代码量（估算） | 自研/保留 |
|--------|--------|---------------|----------|
| @floating-ui/dom | ts-element 内部 | ~800 行 | 自研 |
| dayjs | ts-element 内部 | ~600 行 | 自研 |
| async-validator | ts-element 内部 | ~1200 行 | 自研 |
| @vueuse/core | @vueuse/core | — | 保留 |
| lodash-es | ts-element 内部 | ~500 行 | 自研 |
| @tanstack/virtual-core | ts-element 内部 | ~400 行 | 自研 |
| @ctrl/tinycolor | ts-element 内部 | ~300 行 | 自研 |

**收敛效果**：7 个依赖 → 1 个（@vueuse/core 可选保留）

## 附录 C：FR 正式表（机器读）

| FR 编号 | 能力简述 | 主归属 BC | 定义来源版本 | 优先级 | 目标版本 | 状态 |
|---------|---------|----------|-------------|--------|---------|------|
| FR-01 | Button 组件实现 | BC-A3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-02 | 定位引擎自研 | BC-B3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-03 | DateUtil 自研 | BC-B3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-04 | Validator 自研 | BC-B3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-05 | ColorUtil 自研 | BC-B3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-06 | Tooltip 组件实现 | BC-A3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-07 | Popover 组件实现 | BC-A3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-08 | Input 组件实现 | BC-C3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-09 | Select 组件实现 | BC-C3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-10 | Table 组件实现 | BC-D3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-11 | Form + FormItem 实现 | BC-C3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-12 | Message/Notification 实现 | BC-A3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-13 | Dialog/Drawer 实现 | BC-A3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-14 | Menu/Tabs 实现 | BC-A3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-15 | DatePicker 实现 | BC-C3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-16 | Pagination 实现 | BC-D3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-17 | Dropdown 实现 | BC-A3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-18 | Cascader 实现 | BC-C3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-19 | Upload 实现 | BC-C3 | v0.1 | P1 | v0.1 | 未拆解 |
| FR-20 | Tree 实现 | BC-D3 | v0.1 | P1 | v0.1 | 未拆解 |
| FR-21 | VitePress 文档站搭建 | BC-E3 | v0.1 | P0 | v0.1 | 未拆解 |
| FR-22 | 国际化（zh-CN/en） | BC-E3 | v0.1 | P0 | v0.1 | 未拆解 |

## 附录 D：NFR 非功能需求表

| NFR 编号 | 要求 | 适用 BC 域 | 优先级 | 状态 |
|----------|------|-----------|--------|------|
| NFR-01 | 所有组件 100% TypeScript 类型覆盖 | A/C/D | P0 | 未启动 |
| NFR-02 | 单元测试覆盖率 ≥ 80% | A/C/D | P1 | 未启动 |
| NFR-03 | 全量打包 gzip ≤ 300KB | B | P0 | 未启动 |
| NFR-04 | 运行时第三方依赖 ≤ 3 个 | B | P0 | 未启动 |
| NFR-05 | 首屏渲染 LCP ≤ 1.5s | A/E | P1 | 未启动 |
