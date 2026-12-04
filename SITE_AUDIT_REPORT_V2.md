# 全站字体、Markdown 源代码泄漏与排版深度修复验收报告（SITE_AUDIT_REPORT_V2）

- **项目名称**：云机场（`yunjichang.blog` · Cloud Network Insights）
- **备份分支**：`backup/pre-site-audit`
- **核验时间**：2026-12-04

---

## 1. 实际扫描页面数量

- **62 个**静态 HTML 页面（`dist/**/*.html`），涵盖：
  - 首页 `/`
  - 品牌探索中心 `/brands/` 与 **34 个**品牌详情页 `/brands/<slug>/`
  - 套餐对比 `/plans/`、全球节点 `/regions/`、工具中心 `/tools/` 与流量估算器 `/tools/data-estimator/`
  - 研究合集 `/research/`、应用场景 `/scenarios/`、治理与功能页（`/methodology/`、`/updates/`、`/faq/`、`/about/`、`/disclosure/`、`/privacy/`、`/terms/`、`/search/`、`/account/`、`/404.html`）

## 2. 实际扫描文章数量

- **10 篇**专题文章（7 篇网络研究 + 3 篇应用场景）与 **34 份**品牌深度研究档案（共 491 条历史套餐记录）。

## 3. 发现的 Markdown 问题数量

- 初始及中间核查共定位：
  - **17 家**品牌的 `brands.json` 字段中存在 Markdown 表格（含 `|---|` / `|-----|` 分隔符，其中灵动云第 10 节「应用场景及适合人群」含 3 张 Markdown 表格：流媒体支持边界、AI 平台使用条件、适合人群）。
  - **34 家**品牌的原始文本字段含 `**加粗**` 标记、**26 家**含反引号代码标记。
  - `/brands/` 存在 1 处未解析反引号 `` `ld888` ``，`/regions/` 存在表格及文本直接透出。
- 修复后全站 62 页复检结果：`pipePages: 0`（0 处原始竖线/表格分隔符泄漏）。

## 4. 发现的原始代码泄漏数量

- **17 家**品牌（灵动云 #01 与 #19–#34）因第 36 章采用 Markdown 表格记录 `S01–S09` 来源，原 `parseSourceRefs` 仅匹配 `- ` 或 `[S` 开头行导致 `sourceRefs` 为空（`0` 条），进而在正文中残留或失去来源映射。
- 修复后：补全 `scripts/import-md.ts` 的表格解析逻辑并回填 34 家品牌的真实 `sourceRefs`（34/34 家均有真实来源记录）；将正文 `[S01]–[S09]` 规范转换为指向 `#sources` 参考资料区的上标脚注 `[1]–[9]`，复检 `srefPages: 0`。

## 5. 发现的字体异常数量

- **字体栈与清晰度**：原 `--font-sans` 将未在本地加载的 `"Noto Sans SC"` 置于首位；已调整为 Windows 优先的清晰无衬线中文字体栈 `"Microsoft YaHei", "微软雅黑", "PingFang SC", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif`。
- **字号与行高偏差**：已按 V2 标准精确收敛为：
  - 正文：桌面端 `16px`、手机端 `15px`、行高 `1.85`
  - H1：桌面端 `36px`、手机端 `28px`（字重 `700`）
  - H2：桌面端 `27px`、手机端 `23px`（字重 `700`）
  - H3：桌面端 `21px`、手机端 `19px`（字重 `600`）
  - 强调文字：`500`；辅助说明：`14px`（字重 `400`）
- **组件字体继承**：为 `body`、`article`、`.article-body`、`.article-content`、`.prose`、`.doc-section`、`.brand-max-card`、`.card`、`.site-header`、`.site-nav`、`.site-footer`、`.brand-sidebar`、`.search-results`、`.faq-item` 及表单元素统一绑定 `var(--font-sans)`；代码块保持 `var(--font-mono)`。
- **禁用项检查**：全站 `0` 处 `KaiTi`/`FangSong`/`cursive`、`0` 处 `200/300` 过细字重、`0` 处 `line-clamp`、`0` 处全局 `word-break: break-all`。

## 6. 修复的文件路径

- `src/styles/global.css`
- `src/lib/markdown.ts`
- `src/components/RichText.astro`
- `src/pages/brands/[slug].astro`
- `src/pages/regions/index.astro`
- `src/pages/brands/index.astro`
- `src/data/brands.json`
- `scripts/import-md.ts`

## 7. 修改前后的差异

- **修改前**：Windows 优先字体未置顶、正文字号/行高未对齐 `16px/15px/1.85`、第 36 章表格型 `S01–S09` 来源未被解析导致 17 家品牌 `sourceRefs` 为空、部分页面原始 Markdown 表格与 `[S02][S05][S08]` 标记直接展示。
- **修改后**：全站 62 个页面字体统一为 `"Microsoft YaHei", "微软雅黑", "PingFang SC"...`；34 家品牌全部拥有真实 `sourceRefs`；灵动云第 10 节「应用场景及适合人群」3 张表格全部正确渲染为 HTML `<table>`；`pipePages: 0`、`srefPages: 0`。

## 8. Build 结果

- `astro build`：**通过**（62 个静态页面，耗时 2.13s，0 错误）。
- `validate-data.ts`：**通过**（34 家品牌、491 条套餐记录、34 条 AFF 链接完整）。
- `validate-seo.ts`：**通过**（62 个 HTML 页面、59 个可索引 URL 与 `sitemap.xml` / `robots.txt` 校验通过）。
- `check-links.ts`：**通过**（4,600 条站内链接与 `rel="sponsored nofollow noopener"` 校验通过）。
- `vitest run`：**通过**（10 / 10 通过）。
- `tsc --noEmit`：**通过**（0 类型错误）。

## 9. 桌面端检查结果（Headless Chrome CDP 实测）

- **测试分辨率**：`1920px`、`1440px`、`1366px`。
- **测试页面**：`/`、`/brands/`、`/brands/lingdong/`（含第 10 节「应用场景及适合人群」）、`/brands/edgenova/`、`/plans/`、`/regions/`、`/research/subscription-cost/`、`/tools/data-estimator/`、`/faq/`。
- **实测指标**：`bodySize = 16px`、`h1Size = 36px`、`h1Weight = 700`、`bodyFont = "Microsoft YaHei", 微软雅黑, "PingFang SC"...`、`overflow = false`（0 横向溢出）、`0` JS 异常、`0` 损坏图片。

## 10. 手机端检查结果（Headless Chrome CDP 实测）

- **测试分辨率**：`430px`、`390px`、`375px`、`360px`。
- **测试页面**：同上 9 个核心页面。
- **实测指标**：`bodySize = 15px`、`h1Size = 28px`、`h1Weight = 700`、`overflow = false`（0 横向溢出）、`0` JS 异常、`0` 损坏图片。

## 11. 尚未解决的问题

- **真实节点测速数据未接入**：由于项目当前未提供真实 Nekospeed 测试报告，34 家品牌卡片与详情页第 09 节仍如实显示「暂无实测记录」，未作任何数据虚构。
