# ts-element 许可证变更交付总结报告（Apache-2.0）

| 项 | 内容 |
|---|---|
| 交付日期 | 2026-12-03 |
| 版本 | v1.0.0（许可证变更，不改版本号） |
| 许可证 | MIT → **Apache License 2.0** |
| 开发者 | sunnanping ｜ sunnanping@126.com |
| 仓库 | https://github.com/sunnanping/ts-element |
| 结论 | ✅ 许可证切换、元数据补全、全仓库一致性同步完成 |

## 变更历史

| 版本 | 日期 | 变更人 | 说明 |
|---|---|---|---|
| v1.0 | 2026-12-03 | sunnanping | 首次许可证变更交付报告 |

---

## 一、交付范围

| # | 任务 | 状态 | 结果 |
|---|---|---|---|
| 1 | LICENSE 切换为 Apache-2.0 | ✅ | 官方全文 + 版权/联系方式区块 |
| 2 | 补全 `package.json` 的 `license` / `author` | ✅ | 根 + 6 发布包 + examples/nuxt-demo |
| 3 | 全仓库许可证一致性同步 | ✅ | README / docs-site / lock / introduction |
| 4 | 清理误追踪的构建产物 | ✅ | `examples/nuxt-demo/.output` 42 个文件取消追踪 |

---

## 二、变更明细

### 2.1 LICENSE

由 MIT（21 行）替换为 **Apache License 2.0 官方全文**（约 250 行），包含：

- Definitions
- Grant of Copyright License
- Grant of Patent License
- Redistribution（含 NOTICE 保留义务）
- Submission of Contributions
- Trademarks
- Disclaimer of Warranty
- Limitation of Liability
- Accepting Warranty or Additional Liability
- APPENDIX（如何应用许可证）

末尾新增 `COPYRIGHT NOTICE` 区块，显著标注开发者联系方式：

```
Copyright 2026 sunnanping

Project   : ts-element
Developer : sunnanping
Email     : sunnanping@126.com
Repository: https://github.com/sunnanping/ts-element

For questions about licensing, commercial support, or security reports,
please contact the developer:
    sunnanping <sunnanping@126.com>
```

### 2.2 package.json 元数据补全

| 文件 | license | author |
|---|---|---|
| `package.json`（根） | Apache-2.0 | sunnanping <sunnanping@126.com> |
| `packages/utils/package.json` | Apache-2.0 | 同上 |
| `packages/hooks/package.json` | Apache-2.0 | 同上 |
| `packages/locale/package.json` | Apache-2.0 | 同上 |
| `packages/theme-chalk/package.json` | Apache-2.0 | 同上 |
| `packages/components/package.json` | Apache-2.0 | 同上 |
| `packages/main/package.json` | Apache-2.0 | 同上 |
| `examples/nuxt-demo/package.json` | Apache-2.0 | 同上 |

> `examples/nuxt-demo/.output/**` 为构建产物，不纳入元数据维护范围（已取消 Git 追踪）。

### 2.3 一致性同步

| 文件 | 变更 |
|---|---|
| `package-lock.json` | 同步 workspace 条目的 `license` / `author`（21 增 13 删） |
| `README.md` | 徽章 `License-Apache--2.0`；许可证章节改为联系方式表，并说明商业授权/安全问题联系方式 |
| `packages/docs-site/.vitepress/config.ts` | 页脚 `Released under the Apache License 2.0.` + 版权署名 |
| `docs-site/docs/guide/introduction.md` | License 行 → `Apache-2.0` |
| `docs-site/docs/zh/guide/introduction.md` | License 行 → `Apache-2.0` |

### 2.4 仓库卫生

| 问题 | 处理 |
|---|---|
| `.gitignore` 误含 `.github/` | 移除（否则新 workflow 无法被追踪；已确认 `ci.yml` / `release.yml` 仍在追踪） |
| 缺少 `.output` / `.nuxt` 忽略规则 | 补 `.output/`、`.nuxt/` |
| `examples/nuxt-demo/.output` 42 个构建产物被提交 | `git rm -r --cached` 取消追踪，保留本地文件 |
| 新增 `.trae/`、`.screenshot/` 忽略 | 补入 `.gitignore` |

---

## 三、验证结果

| 验证项 | 方法 | 结果 |
|---|---|---|
| LICENSE 内容 | 人工核对 Apache-2.0 条款完整性 | ✅ 9 条 + APPENDIX 齐全 |
| JSON 合法性 | `JSON.parse` 校验 8 个 package.json | ✅ 全部通过 |
| lock 合法性 | `node -e "JSON.parse(...)"` | ✅ lock JSON OK |
| 元数据覆盖 | 递归扫描 `package.json`（排除 node_modules） | ✅ 无缺失（`.output` 除外，已取消追踪） |
| workflow 追踪 | `git ls-files .github` | ✅ ci.yml / release.yml 均在 |
| 工作区状态 | `git status -sb` | ✅ 干净，与 origin 同步 |

---

## 四、提交记录

| Commit | 说明 |
|---|---|
| `da293f8` | chore(license): 切换为 Apache-2.0 并标注开发者联系方式（14 文件，+283 / -51） |
| 本次提交 | chore: 补全 nuxt-demo 元数据 + 取消追踪 .output 构建产物 + 新增许可证变更交付报告 |

---

## 五、风险与注意事项

| 类型 | 说明 | 建议 |
|---|---|---|
| 合规 | Apache-2.0 要求再分发时保留 LICENSE 与 NOTICE、标注修改 | 各包 `files` 已含 `LICENSE`，发布前补包内 LICENSE 副本 |
| 专利 | Apache-2.0 含专利授权与终止条款 | 贡献者需知晓；如需 CLA 应另行补充 |
| 兼容 | Apache-2.0 与 GPLv2 不兼容 | 下游若为 GPLv2 项目需评估 |
| 品牌 | 许可证不授予商标权 | 第三方不得以 ts-element 名义宣传衍生品 |
| 版本 | 本次仅换许可证，未改版本号 | 如需对外发布，建议升 `1.0.1` 并在 CHANGELOG 标注 |

---

## 六、验收结论

- ✅ LICENSE 已切换为 Apache-2.0 并强调开发者联系方式（sunnanping / sunnanping@126.com）
- ✅ 根、6 个发布包、nuxt-demo 的 `license` 与 `author` 字段全部补全
- ✅ README、文档站页脚、中英文 introduction、package-lock 全部同步
- ✅ 仓库卫生问题（`.github/` 误忽略、`.output` 被追踪）一并修复
- ✅ 已提交本地并推送远程 `https://github.com/sunnanping/ts-element`

**结论：许可证变更交付完成。**