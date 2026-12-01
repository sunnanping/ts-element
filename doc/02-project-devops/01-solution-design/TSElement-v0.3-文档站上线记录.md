# ts-element v0.3 文档站上线记录

> 上线日期：2026-12-01
> 状态：✅ 已上线

---

## 一、访问地址

| 项 | 值 |
|---|---|
| 站点名称 | ts-element Docs |
| 访问地址 | https://37n4tltdx8gu0jgoeuy.traesite.cn |
| 可见性 | 所有人可见（public） |
| Site ID | `37n4tltdx8gu0jgoeuy` |
| Deployment ID | `dep_6b0ef421e5a3688a798da794` |
| 部署状态 | 成功（terminal success） |

---

## 二、部署内容

- 来源：`packages/docs-site`（VitePress 1.6，英文/中文双语）
- 页面：171 个 HTML（Guide 6 篇 + 组件文档 EN/ZH + API 总览）
- 静态资源：363 个文件（CSS/JS/字体/图标/playground）
- 其中 36 个组件页面为 `<DemoBlock>` 真实渲染

---

## 三、为上线做的工程修正

部署前发现 VitePress 产物根目录缺少 `index.html`
（页面被输出到 `dist/docs/`，首页为 `dist/docs/index.html`，根路径 404）。

修正：`.vitepress/config.ts` 增加 `srcDir: 'docs'`，
使产物根目录直接包含 `index.html`，`cleanUrls` 保持开启。

---

## 四、上传体积

（1024 进制换算）

| 上传类别 | 实际大小 | 上限 |
|---|---|---|
| 服务端包（ZIP） | 1.47 MB | 250 MB |
| 静态资源 | 3.18 MB | 1 GB |

说明：静态文件共 534 个，超过静态直传的 99 文件上限，因此按平台的
静态资源挂载方式部署（HTML 与静态资源分离上传）。

---

## 五、复现部署步骤

```bash
# 1. 构建文档站
cd packages/docs-site && npx vitepress build

# 2. 产物根目录应为 .vitepress/dist（含 index.html）
# 3. 使用部署工具上传 .vitepress/dist
```

后续内容更新后重新构建并重新部署即可，站点 ID 与 URL 保持不变。