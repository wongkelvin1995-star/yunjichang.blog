# 全站自动字体、排版、代码质量检测与自动修复报告（SITE_AUDIT_REPORT）

- **项目名称**：云机场（`yunjichang.blog` · Cloud Network Insights）
- **技术架构**：Astro v7.4.13 + TypeScript（纯静态输出 `dist/`）
- **备份分支**：`backup/pre-site-audit`（已于修改前创建）
- **检测基准**：全站源码（44 个文件）+ 全量构建产物（62 个 HTML 页面）+ 无头 Chrome 多分辨率实测

---

## 一、扫描范围

- **检查页面总数**：**62 个**静态 HTML 页面（含 59 个可索引页面与 3 个 `noindex` 功能/404 页面）：
  - 首页 `/`
  - 品牌探索中心 `/brands/` 与 **34 个**独立机场品牌详情页 `/brands/<slug>/`
  - 套餐对比页 `/plans/`（491 条历史套餐记录）
  - 全球节点研究 `/regions/`
  - 网络研究专题 `/research/` 及其 **7 篇**研究文章
  - 应用场景专题 `/scenarios/` 及其 **3 篇**场景文章
  - 实用工具 `/tools/` 与流量估算器 `/tools/data-estimator/`
  - 治理与说明页：`/methodology/`、`/updates/`、`/faq/`、`/about/`、`/disclosure/`、`/privacy/`、`/terms/`
  - 功能页：`/search/`、`/account/`、`/404.html`
- **检查文章数量**：**10 篇**专题文章（7 篇网络研究 + 3 篇应用场景）及 **34 份**品牌深度档案。
- **检查公共组件数量**：**5 个**（`Layout.astro`、`BrandCard.astro`、`CloudNetworkSvg.astro`、`ArticleLayout.astro`、`RichText.astro`）。
- **检查代码文件总数**：**44 个** `src/` 源码文件（`.astro`、`.ts`、`.css`、`.json`），以及 `scripts/`、`tests/`。

---

## 二、字体问题

- **缺字问题数量**：**0**（全站 HTML 与 JSON 均采用 UTF-8，无缺字或方块乱码）。
- **字体回退问题数量**：**1 处全局字体栈顺序不合理** + **1 处表单控件未显式继承字体**。
  - 修复前：`src/styles/global.css` 将未在本站加载的 `"Noto Sans SC"` 置于 `--font-sans` 首位，且 `button`、`input`、`select`、`textarea` 未显式设置 `font-family: inherit`。
  - 修复后：统一为跨平台中文字体回退栈 `"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", "Noto Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`，并强制表单控件继承全局字体。
- **字体加载问题数量**：**0**（未引用不存在的外部字体文件或残缺 `@font-face`）。
- **字体大小与权重问题数量**：**12 处**。
  - 10 处使用中文系统字体普遍缺失的 `font-weight: 800`。
  - `h1` 最大字号达 `3.1rem`（49.6px），`body` 行高 `1.72` 略低于 `1.75–1.9` 标准。
  - 修复后：建立 `--fw-regular: 400`、`--fw-medium: 500`、`--fw-semibold: 600`、`--fw-bold: 700` 与 `clamp()` 响应式字号系统（桌面端正文 17px / H1 40px / H2 30px / H3 22px；移动端正文 15px / H1 26px / H2 21px / H3 17px；正文行高 `1.8`）。
- **已修复字体问题数量**：**14 处全部修复**。

---

## 三、排版问题

- **Markdown 渲染问题**：
  - 修复前：全站构建产物中有 **34 个**品牌详情页直接将 `**加粗**` 原样输出为普通文字，**18 个**页面将 Markdown 表格（`|---|---|`）原样输出为纯文本，**18 个**页面直接暴露内部来源引用标记 `[S01]`–`[S08]`，`/brands/` 存在 1 处未解析的反引号 `` `ld888` ``。
  - 修复后：新增 `src/lib/markdown.ts` 与 `src/components/RichText.astro`，将 Markdown 表格规范渲染为带 `.table-wrap` 的语义化 HTML `<table>`，将 `**...**` 转为 `<strong>`，将 `` `...` `` 转为 `<code>`，并将 `[S01]` 转换为指向页面底部 `#sources` 资料来源区的上标引用链接；`/regions/` 页面同步清理了 `[S02][S04][S05]` 与表格原始文本。复检结果：**0 处**残留。
- **表格显示问题**：所有 Markdown 表格均包裹在 `.table-wrap`（`overflow-x: auto`）中，移动端不破坏页面布局。
- **特殊字符问题**：清理了全部未解析反引号与内部管理引用残留；保留真实价格、优惠码与长网址，长链接与代码使用 `overflow-wrap: anywhere`，未使用破坏中文排版的全局 `word-break: break-all`。
- **段落和行距问题**：通过 `--lh-body: 1.8` 与 `--space-paragraph: 1rem` 统一全站段落间距与行距。
- **移动端布局问题**：无头 Chrome 在 `430px`、`390px`、`375px`、`360px` 宽度下实测 `scrollWidth <= innerWidth`，**0 处横向溢出**。

---

## 四、代码问题

- **CSS 问题**：移除全部 `font-weight: 800` 与局部硬编码 `ui-monospace` 字体栈，统一收口至 `global.css` CSS Variables。
- **HTML 问题**：
  - 修复 `src/lib/markdown.ts` 中内联 Markdown 推广链接（含 `#/?code=`）缺少 `rel="sponsored nofollow noopener"` 的合规问题（由 `check-links.ts` 检出并已立即修复）。
  - 清理 `src/pages/regions/index.astro` 中残留的旧版“18 家品牌档案”文案。
- **JS/TS 问题**：
  - 修复 `renderRichMarkdown` 在遇到非表格开头的 `|` 行时可能发生死循环的边界缺陷。
  - 修复 `tests/cost.test.ts` 硬编码依赖桌面外部路径 `C:\Users\USERR\Desktop\MD\00_全部机场推广链接汇总.md` 导致在无该外部文件环境下测试失败的问题（改为优先核对外部文件（存在时）并始终校验 34 条 `https://...#/?code=...` 格式与唯一性）。
- **组件渲染问题**：**0**（62 个页面全部静态构建成功）。
- **页面资源加载问题**：**0**（无损坏图片 `naturalWidth === 0` 或失效站内链接）。
- **运行错误**：**0**（无头 Chrome `Runtime.exceptionThrown` 为 0）。

---

## 五、修改记录

| 文件路径 | 修复前问题 | 修复后结果 |
| --- | --- | --- |
| `src/styles/global.css` | `"Noto Sans SC"` 置顶导致回退异常；字号/字重未变量化；表单元素未显式继承字体 | 建立跨平台中文字体栈、`400/500/600/700` 字重变量、`clamp()` 响应式字号及 `.rich-block` 排版样式 |
| `src/lib/markdown.ts` | 无通用 Markdown 解析器；初版对非表格 `|` 行存在死循环风险；AFF 内联链接缺少 `sponsored` | 安全解析表格、加粗、行内代码、列表与 `[S01]` 脚注链接，并自动识别 `#/?code=` 添加 `rel="sponsored nofollow noopener"` |
| `src/components/RichText.astro` | 品牌档案字段直接拼接输出原始 Markdown | 统一通过 `RichText` 组件渲染富文本与表格块 |
| `src/pages/brands/[slug].astro` | 34 个品牌页原样输出 `**`、`|---|` 与 `[S01]`；含 `font-weight: 800` | 全量接入 `RichText` 与 `renderRichMarkdown`，字重统一为 `var(--fw-bold)` |
| `src/pages/brands/index.astro` | 存在未解析反引号 `` `ld888` `` 与 `font-weight: 800` | 改为 `<code>ld888</code>` 并统一字重变量 |
| `src/pages/regions/index.astro` | 表格直接输出原始 `[S02]`、表格文本及旧版 `18 家` 文案 | 接入 `RichText` 渲染地区资料并更新为 `34 家` |
| `src/components/BrandCard.astro`、`Layout.astro`、`src/pages/index.astro` | 存在 `font-weight: 800` 与硬编码等宽字体栈 | 统一改为 `var(--fw-bold)` 与 `var(--font-mono)` |
| `tests/cost.test.ts` | 硬编码读取桌面外部 MD 路径导致 `ENOENT` 失败 | 增加存在性判断并强化 34 条 AFF URL 正则与去重断言 |

---

## 六、测试结果

- **Build（`astro build`）**：**通过**（62 个静态页面正常生成，无报错）。
- **数据校验（`validate-data.ts`）**：**通过**（34 家品牌、491 条套餐记录、34 条 AFF 链接与灵动云规则校验通过）。
- **SEO 校验（`validate-seo.ts`）**：**通过**（62 个 HTML 页面、59 个可索引 URL 与 `sitemap.xml` / `robots.txt` 一致性通过）。
- **死链与 AFF 检查（`check-links.ts`）**：**通过**（4,600 条站内链接与全部推广链接 `rel` 属性校验通过）。
- **单元测试（`vitest run`）**：**通过**（10 / 10 全部通过）。
- **类型检查（`tsc --noEmit`）**：**通过**（0 错误）。
- **全站 HTML 扫描（`audit-scan.mjs`）**：**通过**（62 个 HTML 页面中原始 Markdown 表格、`**`、`[S01]`、反引号残留均为 **0**）。
- **无头浏览器检查（Headless Chrome CDP）**：**通过**
  - 检测页面：`/`、`/brands/`、`/brands/lingdong/`、`/brands/edgenova/`、`/plans/`、`/regions/`、`/research/subscription-cost/`、`/tools/data-estimator/`、`/faq/`
  - 桌面端（`1920px`、`1440px`、`1366px`）：**全部通过**（`overflow: false`，正文 `17px`，H1 `40px` / `700`，字体栈正常，0 JS 异常，0 损坏图片）。
  - 手机端（`430px`、`390px`、`375px`、`360px`）：**全部通过**（`overflow: false`，正文 `15px`，H1 `26px` / `700`，字体栈正常，0 JS 异常，0 损坏图片）。

---

## 七、尚未解决的问题

- **外部真实测速数据未接入**：当前项目未提供真实 Nekospeed 测试报告，因此所有品牌卡片及详情页第 09 节均如实保留「暂无实测记录」，未作任何数据虚构。后续如有真实测速 JSON/报告文件，可直接在 `scripts/import-md.ts` 中接入。
