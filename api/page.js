// Owned by the client's development team. Do not edit.
// Renders any page of the new site from data/sitemap.json.
const site = require('../data/sitemap.json');
const pages = new Map(site.pages.map((p) => [p.path, p]));

module.exports = (req, res) => {
  const url = new URL(req.url, 'https://example.com');
  const section = url.searchParams.get('section') || '';
  const rest = (url.searchParams.get('rest') || '').replace(/\/+$/, '');
  const path = '/' + section + (rest ? '/' + rest : '');
  const page = pages.get(path);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!page) {
    res.statusCode = 404;
    return res.end(`<h1>Page not found</h1><p>${path}</p>`);
  }
  res.statusCode = 200;
  res.end(`<h1>${page.title}</h1><p>New page: ${page.path}</p><p>Type: ${page.type}</p>`);
};
