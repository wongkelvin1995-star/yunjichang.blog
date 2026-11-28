# 云机场 (yunjichang.blog) · Cloud ONE ULTIMATE

基于 **Astro + TypeScript** 静态生成的云端网络服务研究与 18 家品牌历史档案平台。

## 目录结构

- `src/data/brands.json`：由 `scripts/import-md.ts` 从 18 份品牌 MD 与 `00_资料索引与排名说明.md` 解析生成的结构化数据（18 品牌 / 168 条历史记录）。
- `src/lib/cost.ts`：成本计算模型（月均成本、理论每 GB、未四舍五入排序）与月度流量估算公式。
- `src/pages/`：首页、18 家品牌详情页 (`/brands/<slug>/`)、168 条套餐对比页 (`/plans/`)、全球节点 (`/regions/`)、网络研究 (`/research/*`)、应用场景 (`/scenarios/*`)、流量估算计算器 (`/tools/data-estimator/`) 及治理页面。
- `scripts/`：数据导入、数据校验 (`validate-data.ts`)、SEO 校验 (`validate-seo.ts`)、死链与 AFF 属性检查 (`check-links.ts`) 及 IndexNow 提交脚本 (`indexnow.ts`)。
- `tests/cost.test.ts`：成本公式、流量估算及 AFF 完整性单元测试。

## 常用命令

```bash
npm install
npm run import:md      # 重新解析 18 份 MD 档案到 src/data/brands.json
npm run test           # 运行 Vitest 单元测试
npm run build          # 构建静态站点到 dist/
npm run validate:data  # 校验 18 品牌、168 条记录与 AFF 完整性
npm run validate:seo   # 校验 dist/ HTML 的 Title/H1/canonical/noindex/sitemap 一致性
npm run check:links    # 检查 dist/ 全站内部链接与 AFF rel 属性
npm run verify:all     # 一键执行全部校验、测试与构建
```

## 部署与上线后操作（站长执行）

1. **静态托管：** 将 `npm run build` 生成的 `dist/` 目录部署至 Cloudflare Pages、Vercel、Netlify 或 Nginx/OSS，并配置 HTTPS 与 `www` → 根域名的 301 重定向；确保 404 请求返回 `dist/404.html`（HTTP 404）。
2. **Bing Webmaster Tools：**
   - 若尚未验证域名，请在 Bing Webmaster Tools 获取 `BingSiteAuth.xml` 或 DNS TXT 记录完成验证（本项目未预置验证文件）。
   - 提交 `https://yunjichang.blog/sitemap.xml`。
   - 使用 URL Inspection 与 Site Scan 检查重点页面抓取与索引状态。
3. **IndexNow 推送：**
   - 生成 key 文件并部署至 `https://yunjichang.blog/<key>.txt`。
   - 先执行 `npm run indexnow`（dry-run），确认无误后设置环境变量 `INDEXNOW_KEY` 与 `INDEXNOW_KEY_LOCATION`，运行 `npx tsx scripts/indexnow.ts --submit`。
