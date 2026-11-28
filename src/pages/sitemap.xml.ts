import type { APIRoute } from 'astro';
import { getAllBrands } from '../data/catalog';
import { SITE_ARTICLES } from '../data/articles';

const SITE = 'https://yunjichang.blog';

export const GET: APIRoute = () => {
  const brands = getAllBrands();

  const staticPages: Array<{ url: string; lastmod: string }> = [
    { url: '/', lastmod: '2026-11-28' },
    { url: '/brands/', lastmod: '2026-11-28' },
    { url: '/plans/', lastmod: '2026-11-28' },
    { url: '/regions/', lastmod: '2026-11-28' },
    { url: '/research/', lastmod: '2026-11-28' },
    { url: '/scenarios/', lastmod: '2026-11-28' },
    { url: '/tools/', lastmod: '2026-11-28' },
    { url: '/tools/data-estimator/', lastmod: '2026-11-28' },
    { url: '/methodology/', lastmod: '2026-11-28' },
    { url: '/updates/', lastmod: '2026-11-28' },
    { url: '/faq/', lastmod: '2026-11-28' },
    { url: '/about/', lastmod: '2026-11-28' },
    { url: '/disclosure/', lastmod: '2026-11-28' },
    { url: '/privacy/', lastmod: '2026-11-28' },
    { url: '/terms/', lastmod: '2026-11-28' },
  ];

  const articlePages = SITE_ARTICLES.map((a) => ({
    url: a.url,
    lastmod: a.updatedAt,
  }));

  const brandPages = brands.map((b) => ({
    url: `/brands/${b.slug}/`,
    lastmod: b.researchDate,
  }));

  const allEntries = [...staticPages, ...articlePages, ...brandPages];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allEntries
  .map(
    (entry) => `  <url>
    <loc>${SITE}${entry.url}</loc>
    <lastmod>${entry.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
