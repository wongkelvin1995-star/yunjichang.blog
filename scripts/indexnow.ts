import fs from 'node:fs';
import path from 'node:path';

const DIST_SITEMAP = path.resolve(process.cwd(), 'dist/sitemap.xml');
const HOST = 'yunjichang.blog';

async function main() {
  const isDryRun = process.argv.includes('--dry-run') || !process.argv.includes('--submit');
  const key = process.env.INDEXNOW_KEY?.trim() ?? '';
  const keyLocation = process.env.INDEXNOW_KEY_LOCATION?.trim() ?? '';

  if (!fs.existsSync(DIST_SITEMAP)) {
    console.error('FAIL: dist/sitemap.xml not found. Run npm run build first.');
    process.exit(1);
  }

  const xml = fs.readFileSync(DIST_SITEMAP, 'utf-8');
  const urlList = Array.from(
    new Set(
      [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
        .map((m) => m[1].trim())
        .filter((u) => u.startsWith(`https://${HOST}/`))
    )
  ).slice(0, 10000);

  if (isDryRun) {
    console.log(`[IndexNow dry-run] Prepared ${urlList.length} deduplicated URLs for host ${HOST}.`);
    console.log('[IndexNow dry-run] Sample URLs:', urlList.slice(0, 5));
    return;
  }

  if (!key || !keyLocation) {
    console.log('[IndexNow skipped] INDEXNOW_KEY or INDEXNOW_KEY_LOCATION not configured.');
    return;
  }

  const payload = {
    host: HOST,
    key,
    keyLocation,
    urlList,
  };

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (res.status === 200 || res.status === 202) {
    console.log(`[IndexNow] Accepted (${res.status}) for ${urlList.length} URLs.`);
    return;
  }

  console.error(`[IndexNow] Request failed with status ${res.status}.`);
  process.exit(1);
}

main();
