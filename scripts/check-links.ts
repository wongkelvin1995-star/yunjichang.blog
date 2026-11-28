import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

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

function internalTargetExists(hrefPath: string): boolean {
  const clean = hrefPath.split('#')[0].split('?')[0];
  if (!clean || clean === '/') {
    return fs.existsSync(path.join(DIST_DIR, 'index.html'));
  }
  const direct = path.join(DIST_DIR, clean);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return true;
  const asDirIndex = path.join(DIST_DIR, clean, 'index.html');
  if (fs.existsSync(asDirIndex)) return true;
  return false;
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('FAIL: dist/ directory not found. Run build first.');
    process.exit(1);
  }

  const htmlFiles = walkHtml(DIST_DIR);
  const errors: string[] = [];
  let checkedLinks = 0;

  for (const relPath of htmlFiles) {
    const rawHtml = fs.readFileSync(path.join(DIST_DIR, relPath), 'utf-8');
    const html = rawHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
    const anchors = [...html.matchAll(/<a\s+([^>]*?)>/gi)];
    for (const match of anchors) {
      const attrs = match[1];
      const hrefMatch = attrs.match(/href="([^"]*)"/i);
      if (!hrefMatch) continue;
      const href = hrefMatch[1].trim();

      if (href === '#' || href.toLowerCase().startsWith('javascript:')) {
        errors.push(`${relPath}: forbidden placeholder link href="${href}"`);
        continue;
      }

      if (href.startsWith('/') && !href.startsWith('//')) {
        checkedLinks += 1;
        if (!internalTargetExists(href)) {
          errors.push(`${relPath}: broken internal link "${href}"`);
        }
      } else if (href.startsWith('https://') && href.includes('#/?code=')) {
        // Verify AFF rel attributes
        if (!/rel="[^"]*sponsored[^"]*"/i.test(attrs) || !/rel="[^"]*nofollow[^"]*"/i.test(attrs)) {
          errors.push(`${relPath}: AFF link missing rel="sponsored nofollow ...": ${href}`);
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error('FAIL: check-links found issues:');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(`PASS: check-links verified ${checkedLinks} internal links across ${htmlFiles.length} HTML files.`);
}

main();
