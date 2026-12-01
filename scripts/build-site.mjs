import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const config = JSON.parse(await readFile(path.join(root, 'site-config.json'), 'utf8'));
const siteUrl = new URL(config.siteUrl);
if (siteUrl.protocol !== 'https:' || !siteUrl.pathname.endsWith('/')) throw new Error('siteUrl must be an HTTPS origin with a trailing slash');
const routes = [
  ['index.html', 'Folio — your files, in one place', 'Learn about Folio, an independently developed Android app for organizing, viewing and working with files.'],
  ['about/index.html', 'About Folio — Folio', 'Folio is an independently developed Android file library focused on practical local file tools.'],
  ['privacy/index.html', 'Privacy policy — Folio', 'How Folio handles local files, optional Google sign-in, diagnostics, sharing and deletion.'],
  ['terms/index.html', 'Terms of Use — Folio', 'Terms for using the Folio Android app and public information website.'],
  ['support/index.html', 'Support — Folio', 'Help with Folio file browsing, conversion, OCR, accounts, Private Folder and backups.'],
  ['security/index.html', 'Security — Folio', 'Information about Folio App Lock, Private Folder encryption and responsible reporting.'],
  ['data-deletion/index.html', 'Manage or delete data — Folio', 'How to manage Folio profile information and remove local app data and files.'],
  ['licenses/index.html', 'Third-party licenses — Folio', 'Third-party libraries and license notices identified in the Folio Android project.'],
  ['updates/index.html', 'Updates — Folio', 'Changes to Folio public information and policy pages.'],
  ['404.html', 'Page not found — Folio', 'The requested Folio information page could not be found.']
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const name of await readdir(root, { withFileTypes: true })) {
  if (['dist', '.git', 'node_modules'].includes(name.name)) continue;
  await cp(path.join(root, name.name), path.join(out, name.name), { recursive: true });
}

for (const [relative, title, description] of routes) {
  const file = path.join(out, relative);
  let html = await readFile(file, 'utf8');
  html = html.replace(/^<!doctype html>/i, '<!DOCTYPE html>');
  const dir = path.posix.dirname(relative);
  const prefix = dir === '.' ? './' : '../'.repeat(dir.split('/').length);
  const route = relative === 'index.html' ? '' : relative === '404.html' ? '404.html' : relative.replace(/index\.html$/, '');
  const canonical = new URL(route, siteUrl).href;
  const metadata = `\n  <meta name="description" content="${description}">\n  <link rel="canonical" href="${canonical}">\n  <meta property="og:type" content="website">\n  <meta property="og:site_name" content="Folio">\n  <meta property="og:title" content="${title}">\n  <meta property="og:description" content="${description}">\n  <meta property="og:url" content="${canonical}">\n  <meta property="og:image" content="${new URL('assets/favicon.svg', siteUrl).href}">\n  <meta name="twitter:card" content="summary">\n  <meta name="twitter:title" content="${title}">\n  <meta name="twitter:description" content="${description}">`;
  html = html.replace(/<meta name="description"[^>]*>/, '').replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`).replace('</head>', `${metadata}\n</head>`);
  html = html.replaceAll('{{SITE_URL}}', config.siteUrl).replaceAll('{{SUPPORT_EMAIL}}', config.supportEmail);
  html = html.replace('<button class="menu-toggle"', '<button type="button" class="menu-toggle"');
  const primaryNav = `<nav id="primary-nav" class="nav" aria-label="Main navigation"><a href="${prefix}#features">Features</a><a href="${prefix}about/">About</a><a href="${prefix}support/">Support</a><a class="nav-cta" href="${prefix}privacy/">Privacy</a></nav>`;
  html = html.replace(/<nav id="primary-nav"[^>]*>[\s\S]*?<\/nav>/, primaryNav);
  const footer = `<footer class="footer folio-footer">
    <div class="wrap folio-footer-grid">
      <div class="folio-footer-brand">
        <a class="brand" href="${prefix}"><span class="brand-mark" aria-hidden="true"><i></i><b></b></span>Folio</a>
        <p>A local-first workspace for your Android files.</p>
      </div>
      <nav aria-label="Explore Folio"><h2>Explore</h2><a href="${prefix}#features">Features</a><a href="${prefix}about/">About</a><a href="${prefix}updates/">Updates</a><a href="${prefix}support/">Support</a></nav>
      <nav aria-label="Privacy and legal"><h2>Privacy &amp; legal</h2><a href="${prefix}privacy/">Privacy policy</a><a href="${prefix}terms/">Terms of Use</a><a href="${prefix}security/">Security</a><a href="${prefix}data-deletion/">Delete your data</a><a href="${prefix}licenses/">Licenses</a></nav>
    </div>
    <div class="wrap folio-footer-bottom">
      <span>&copy; 2026 Folio. All rights reserved.</span>
      <a href="mailto:${config.supportEmail}">Email support</a>
      <a href="https://github.com/MDWASIULLAH">Developer profile &nearr;</a>
    </div>
  </footer>`;
  html = html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/i, () => footer);
  if (html.includes('{{')) throw new Error(`Unresolved template value in ${relative}`);
  html = html.replace(/[\t ]+$/gm, '');
  await writeFile(file, html, 'utf8');
}

await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', siteUrl).href}\n`, 'utf8');
const sitemapRoutes = routes.filter(([file]) => !['404.html'].includes(file)).map(([file]) => {
  const route = file === 'index.html' ? '' : file.replace(/index\.html$/, '');
  return `  <url><loc>${new URL(route, siteUrl).href}</loc></url>`;
}).join('\n');
await writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapRoutes}\n</urlset>\n`, 'utf8');
console.log(`Built ${routes.length} HTML routes for ${siteUrl.href}`);
