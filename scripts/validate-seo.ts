import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const NOINDEX_ALLOWED = new Set(['/search/index.html', '/account/index.html', '/404.html']);

function walkHtml(dir: string, base = ''): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = `${base}/${entry.name}`;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtml(full, rel));
    } else if (entry.name.endsWith('.html')) {
      results.push(rel);
    }
  }
  return results;
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('FAIL: dist/ directory not found. Run build first.');
    process.exit(1);
  }

  const htmlFiles = walkHtml(DIST_DIR);
  if (htmlFiles.length === 0) {
    console.error('FAIL: No HTML files found in dist/.');
    process.exit(1);
  }

  const titles = new Map<string, string>();
  const h1s = new Map<string, string>();
  const indexableUrls = new Set<string>();
  const errors: string[] = [];

  for (const relPath of htmlFiles) {
    const html = fs.readFileSync(path.join(DIST_DIR, relPath), 'utf-8');
    const isNoindexAllowed = NOINDEX_ALLOWED.has(relPath);

    if (!html.includes('lang="zh-CN"')) {
      errors.push(`${relPath}: missing lang="zh-CN"`);
    }

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    if (!titleMatch) {
      errors.push(`${relPath}: missing <title>`);
    } else if (!isNoindexAllowed) {
      const t = titleMatch[1].trim();
      if (titles.has(t)) {
        errors.push(`${relPath}: duplicate <title> "${t}" (also in ${titles.get(t)})`);
      } else {
        titles.set(t, relPath);
      }
    }

    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    if (!descMatch) {
      errors.push(`${relPath}: missing meta description`);
    }

    const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
    if (h1Matches.length !== 1) {
      errors.push(`${relPath}: expected exactly 1 <h1>, found ${h1Matches.length}`);
    } else if (!isNoindexAllowed) {
      const h1Text = h1Matches[0][1].replace(/<[^>]+>/g, '').trim();
      if (h1s.has(h1Text)) {
        errors.push(`${relPath}: duplicate <h1> "${h1Text}" (also in ${h1s.get(h1Text)})`);
      } else {
        h1s.set(h1Text, relPath);
      }
    }

    const hasNoindex = /<meta\s+name="robots"\s+content="noindex/i.test(html);
    if (hasNoindex && !isNoindexAllowed) {
      errors.push(`${relPath}: unexpected noindex on indexable page`);
    }
    if (!hasNoindex && isNoindexAllowed) {
      errors.push(`${relPath}: expected noindex on utility/404 page`);
    }

    if (!hasNoindex) {
      const urlPath = relPath === '/index.html' ? '/' : relPath.replace(/index\.html$/, '');
      indexableUrls.add(`https://yunjichang.blog${urlPath}`);
    }
  }

  // Verify sitemap.xml matches indexable pages
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    errors.push('sitemap.xml missing in dist/');
  } else {
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf-8');
    const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    for (const loc of locs) {
      if (!indexableUrls.has(loc)) {
        errors.push(`sitemap.xml contains non-indexable or missing URL: ${loc}`);
      }
    }
    for (const url of indexableUrls) {
      if (!locs.includes(url)) {
        errors.push(`Indexable URL missing from sitemap.xml: ${url}`);
      }
    }
  }

  if (!fs.existsSync(path.join(DIST_DIR, 'robots.txt'))) {
    errors.push('robots.txt missing in dist/');
  }

  if (errors.length > 0) {
    console.error('FAIL: validate-seo found issues:');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(`PASS: validate-seo verified ${htmlFiles.length} HTML files (${indexableUrls.size} indexable in sitemap.xml).`);
}

main();
