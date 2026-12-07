// Redirect function for old URLs that cannot be written as simple patterns.
// Reads the new site map (input 2) so there is no second table to keep in sync.
const site = require('../data/sitemap.json');

const paths = new Set(site.pages.map((p) => p.path));
const byLegacyId = new Map();
for (const p of site.pages) if (p.legacy_id) byLegacyId.set(String(p.legacy_id), p.path);

// Old category names that were renamed in the relaunch
const RENAMED = {
  'shoes-men': 'mens-shoes',
  'shoes-women': 'womens-shoes',
  'shoes-kids': 'kids-shoes',
  trainers: 'running',
};

// Keep tracking tags, drop the parameters that only exist for the old site or for routing
const DROP = new Set(['kind', 'slug', 'id']);

module.exports = (req, res) => {
  const url = new URL(req.url, 'https://example.com');
  const kind = url.searchParams.get('kind');
  let destination = '/shop'; // nearest section if nothing matches, never the home page

  if (kind === 'product') {
    destination = byLegacyId.get(url.searchParams.get('id')) || '/shop';
  } else if (kind === 'category') {
    const slug = (url.searchParams.get('slug') || '').toLowerCase().replace(/\/+$/, '');
    const target = '/shop/' + (RENAMED[slug] || slug);
    destination = paths.has(target) ? target : '/shop';
  }

  const keep = new URLSearchParams();
  for (const [k, v] of url.searchParams) if (!DROP.has(k)) keep.append(k, v);
  const qs = keep.toString();

  res.statusCode = 308;
  res.setHeader('Location', destination + (qs ? '?' + qs : ''));
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.end();
};

