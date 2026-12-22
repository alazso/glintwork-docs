// Checks every internal link of the built site: the page exists and, when the link names a heading,
// that heading exists on it. Reads the prerendered HTML under .next/server/app, so run `next build`
// first. Exits 1 and lists each broken link when one is found.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const appDir = join(root, '.next', 'server', 'app');
const basePath = '/glintwork';
const siteOrigin = 'https://alaz.so';

// Routes that are not prerendered pages: files, generated images and API routes.
const notAPage = /\.(md|mdx|txt|png|ico|svg|xml|json|css|js|woff2)$|^\/(_next|og|api|llms)(\/|$)/;
// The Markdown and text forms of a docs page, which next.config.mjs rewrites to a route handler.
const pageAsFile = /^(\/docs(?:\/.*)?)\.(md|txt)$/;
const hasScheme = /^([a-z][a-z0-9+.-]*:|\/\/)/i;

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function decode(text) {
  return text
    .replaceAll('&amp;', '&')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
}

function fragment(raw) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function matches(text, pattern) {
  return [...text.matchAll(pattern)].map((m) => m[1]);
}

let files;
try {
  files = htmlFiles(appDir);
} catch {
  console.error(`No built pages under ${appDir}. Run "npm run build" first.`);
  process.exit(1);
}

// Each page holds its markup and the React payload of the same tree. The payload also carries what
// the markup leaves out, such as the panel of a tab that is not selected, and writes links without
// the base path.
const pages = new Map();
for (const file of files) {
  const route = '/' + relative(appDir, file).split(sep).join('/').replace(/\.html$/, '');
  if (route.startsWith('/_')) continue;
  const html = readFileSync(file, 'utf8');
  const ids = new Set([
    ...matches(html, /\sid="([^"]*)"/g).map(decode),
    ...matches(html, /\\"id\\":\\"([^"\\]*)\\"/g),
  ]);
  pages.set(route === '/index' ? '/' : route, { html, ids });
}
if (pages.size === 0) {
  console.error(`No built pages under ${appDir}. Run "npm run build" first.`);
  process.exit(1);
}

const broken = [];
let checked = 0;

// Checks a link to `path` (without the base path) and `hash` (without the number sign).
function checkTarget(from, href, path, hash) {
  path = path.split('?')[0];
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  if (path === '') path = '/';
  let target = pages.get(path);
  if (!target) {
    const file = pageAsFile.exec(path);
    if (file) {
      checked++;
      if (!pages.has(file[1])) broken.push(`${from}: ${href} (no such page)`);
      return;
    }
    if (notAPage.test(path)) return;
  }
  checked++;
  if (!target) {
    broken.push(`${from}: ${href} (no such page)`);
  } else if (hash && !target.ids.has(fragment(hash))) {
    broken.push(`${from}: ${href} (no such heading)`);
  }
}

function split(rest) {
  const cut = rest.indexOf('#');
  return cut === -1 ? [rest, ''] : [rest.slice(0, cut), rest.slice(cut + 1)];
}

function underBasePath(href) {
  return href === basePath || (href.startsWith(basePath) && /^[/#?]/.test(href.slice(basePath.length)));
}

// `inPayload` is true for a link read from the React payload, where a path has no base path yet.
function check(from, href, inPayload) {
  if (href === '' || href === '#') return;
  if (href.startsWith('#')) {
    checkTarget(from, href, from, href.slice(1));
    return;
  }
  let local = href;
  if (hasScheme.test(href)) {
    if (!(href === siteOrigin + basePath || href.startsWith(`${siteOrigin}${basePath}/`))) return;
    local = href.slice(siteOrigin.length);
  } else if (!href.startsWith('/')) {
    if (!inPayload || href.startsWith('.')) {
      checked++;
      broken.push(`${from}: ${href} (relative link that matches no page)`);
    }
    return;
  }
  if (underBasePath(local)) {
    checkTarget(from, href, ...split(local.slice(basePath.length)));
  } else if (inPayload && local === href) {
    checkTarget(from, href, ...split(local));
  } else {
    checked++;
    broken.push(`${from}: ${href} (outside the base path ${basePath})`);
  }
}

for (const [route, { html }] of pages) {
  const inMarkup = new Set(matches(html, /<a\s[^>]*?\bhref="([^"]*)"/g).map(decode));
  for (const href of inMarkup) check(route, href, false);
  const inPayload = new Set(matches(html, /\\"href\\":\\"([^"\\]*)\\"/g));
  for (const href of inPayload) {
    const asMarkup = href.startsWith('/') && !underBasePath(href) ? basePath + (href === '/' ? '' : href) : href;
    if (!inMarkup.has(asMarkup)) check(route, href, true);
  }
}

if (broken.length > 0) {
  console.error(`${broken.length} broken internal link${broken.length === 1 ? '' : 's'}:`);
  for (const line of broken.sort()) console.error(`  ${line}`);
  process.exit(1);
}
console.log(`${checked} internal links checked on ${pages.size} pages, none broken.`);
