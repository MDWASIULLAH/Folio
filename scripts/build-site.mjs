import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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
  ['contribute/index.html', 'Support the Developer — Folio', 'Voluntarily support the independent developer behind Folio. Contributions are optional, unrestricted and do not unlock additional features or services.'],
  ['contribution-terms/index.html', 'Payment and Contribution Terms — Folio', 'Terms for voluntary, unrestricted developer support.'],
  ['refund/index.html', 'Refund and Cancellation Policy — Folio', 'How cancellation, duplicate payments, disputes and applicable refund exceptions work.'],
  ['delivery/index.html', 'Digital Delivery and Shipping Policy — Folio', 'Voluntary developer contributions carry no delivery or digital entitlement.'],
  ['404.html', 'Page not found — Folio', 'The requested Folio information page could not be found.']
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const publicFiles = [
  '.nojekyll', 'google442c746992364736.html',
  'assets/favicon.svg', 'assets/folio-library.webp', 'assets/site.css', 'assets/site.js',
  'assets/licenses/BouncyCastle-LICENSE.txt', 'assets/licenses/PdfBox-Android-LICENSE.txt',
  'assets/licenses/PdfBox-Android-NOTICE.txt', ...routes.map(([file]) => file)
];
for (const file of publicFiles) {
  await mkdir(path.dirname(path.join(out, file)), { recursive: true });
  await cp(path.join(root, file), path.join(out, file));
}

const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);

function approvedCheckout(settings) {
  if (!settings || settings.enabled !== true || settings.providerApproved !== true ||
      settings.developerApproved !== true || settings.hostingConfirmed !== true ||
      settings.internationalEnabled !== false || typeof settings.hostedUrl !== 'string' ||
      typeof settings.statementName !== 'string' || !settings.statementName.trim()) return null;
  try {
    const url = new URL(settings.hostedUrl);
    const hosts = new Set(['pages.razorpay.com', 'rzp.io']);
    if (!hosts.has(url.hostname) || url.hostname !== settings.approvedHostname ||
        url.protocol !== 'https:' || url.username || url.password || url.port ||
        !/^\/[a-zA-Z0-9/_-]+$/.test(url.pathname) || url.search || url.hash) return null;
    return url.href;
  } catch {
    return null;
  }
}

const checkout = approvedCheckout(config.contributions);
if (config.contributions?.enabled && !checkout) console.warn('Contribution checkout disabled: approval or destination checks failed.');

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
  if (relative === 'contribute/index.html' && checkout) {
    const payment = `<p>Merchant statement name: <strong>${escapeHtml(config.contributions.statementName)}</strong></p>
    <p>Continue to the approved Razorpay page to enter or review the final INR amount and authorize a one-time contribution.</p>
    <div data-contribution-checkout data-url="${escapeHtml(checkout)}">
      <label><input type="checkbox" autocomplete="off"> I understand this is unrestricted voluntary support with no purchase or benefits. Successful contributions are generally non-refundable, subject to applicable exceptions.</label>
      <div class="hero-actions"><button type="button" class="button primary" disabled>Continue to Razorpay</button><a class="button secondary" href="../">Cancel</a></div>
    </div>`;
    html = html.replace(/<!-- contribution-checkout:start -->[\s\S]*?<!-- contribution-checkout:end -->/, () => payment);
  }
  const primaryNav = `<nav id="primary-nav" class="nav" aria-label="Main navigation"><a href="${prefix}#features">Features</a><a href="${prefix}about/">About</a><a href="${prefix}support/">Support</a><a href="${prefix}privacy/">Privacy</a><a class="nav-cta" href="${prefix}contribute/">Support the Developer</a></nav>`;
  html = html.replace(/<nav id="primary-nav"[^>]*>[\s\S]*?<\/nav>/, primaryNav);
  const footer = `<footer class="footer folio-footer">
    <div class="wrap folio-footer-grid">
      <div class="folio-footer-brand">
        <a class="brand" href="${prefix}"><span class="brand-mark" aria-hidden="true"><i></i><b></b></span>Folio</a>
        <p>A local-first workspace for your Android files.</p>
      </div>
      <nav aria-label="Explore Folio"><h2>Explore</h2><a href="${prefix}#features">Features</a><a href="${prefix}about/">About</a><a href="${prefix}updates/">Updates</a><a href="${prefix}support/">Support</a></nav>
      <nav aria-label="Privacy and legal"><h2>Privacy &amp; legal</h2><a href="${prefix}privacy/">Privacy policy</a><a href="${prefix}terms/">Terms of Use</a><a href="${prefix}security/">Security</a><a href="${prefix}data-deletion/">Delete your data</a><a href="${prefix}licenses/">Licenses</a></nav>
      <nav aria-label="Developer support"><h2>Developer support</h2><a href="${prefix}contribute/">Support the Developer</a><a href="${prefix}contribution-terms/">Contribution Terms</a><a href="${prefix}refund/">Refund and Cancellation</a><a href="${prefix}delivery/">Digital Delivery</a><a href="${prefix}support/#payment-support">Payment Support</a></nav>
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
