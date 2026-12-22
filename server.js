import express from 'express';
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  resolveOrigin,
  buildRobotsTxt,
  buildSitemapXml,
  buildLlmsTxt,
  buildWebManifest,
  buildArdManifest,
  injectSeoHead,
  SEO_PRESET_PAGES,
  STATIC_DOC_PAGES,
} from './lib/seo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, 'public');
const indexPath = path.join(publicDir, 'index.html');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.json({ limit: '16kb' }));

// Track latest content modification timestamp across public assets so sitemap & JSON-LD stay fresh
function getLatestModifiedDate() {
  const files = [
    'index.html',
    'app.js',
    'math.js',
    'exports.js',
    'embed.js',
    'print-btn.js',
    'styles.css',
    'docs.css',
    'og-image.png',
    ...STATIC_DOC_PAGES.map((d) => d.file),
  ];
  let latest = 0;
  for (const name of files) {
    try {
      const st = fs.statSync(path.join(publicDir, name));
      if (st.mtimeMs > latest) latest = st.mtimeMs;
    } catch {
      // ignore missing optional asset
    }
  }
  return new Date(latest || Date.now());
}

function getRequestOrigin(req) {
  return resolveOrigin({
    envAppUrl: process.env.APP_URL,
    forwardedProto: req.headers['x-forwarded-proto'],
    forwardedHost: req.headers['x-forwarded-host'],
    host: req.headers.host,
  });
}

// Hardened security & crawlability headers (zero inline script execution, zero eval)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleapis.com https://*.run.app",
    ].join('; ')
  );
  if (req.secure || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Dynamic robots.txt
app.get('/robots.txt', (req, res) => {
  const origin = getRequestOrigin(req);
  res.type('text/plain; charset=utf-8').send(buildRobotsTxt(origin));
});

// Dynamic sitemap.xml (auto-updated lastmod whenever site files change)
app.get('/sitemap.xml', (req, res) => {
  const origin = getRequestOrigin(req);
  const lastMod = getLatestModifiedDate();
  res.setHeader('Last-Modified', lastMod.toUTCString());
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('application/xml; charset=utf-8').send(
    buildSitemapXml(origin, lastMod.toISOString(), { includePresetsInSitemap: false })
  );
});

// Machine-readable summary for search & answer engines
app.get('/llms.txt', (req, res) => {
  const origin = getRequestOrigin(req);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('text/plain; charset=utf-8').send(buildLlmsTxt(origin));
});

// Web App Manifest
app.get('/manifest.webmanifest', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.type('application/manifest+json; charset=utf-8').json(buildWebManifest());
});

// Agentic Resource Discovery (ARD) manifest
app.get('/.well-known/ard.json', (req, res) => {
  const origin = getRequestOrigin(req);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('application/json; charset=utf-8').json(buildArdManifest(origin));
});

// Optional IndexNow key verification endpoint (only active when INDEXNOW_KEY env var is set)
const indexNowKey = (process.env.INDEXNOW_KEY || '').trim();
if (indexNowKey && /^[A-Za-z0-9-]{8,128}$/.test(indexNowKey)) {
  app.get(`/${indexNowKey}.txt`, (_req, res) => {
    res.type('text/plain; charset=utf-8').send(indexNowKey);
  });
}

// Optional IndexNow notification route (Bing / Yandex / Seznam / Naver)
// Note: Google uses sitemap lastmod + Search Console recrawls (anonymous ping was deprecated in 2023).
async function submitIndexNow(origin) {
  const key = (process.env.INDEXNOW_KEY || '').trim();
  if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    return { submitted: false, reason: 'INDEXNOW_KEY is not configured' };
  }
  const host = new URL(origin).host;
  const urlList = [
    `${origin}/`,
    ...STATIC_DOC_PAGES.map((d) => `${origin}${d.path}`),
  ];
  const resp = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host,
      key,
      keyLocation: `${origin}/${key}.txt`,
      urlList,
    }),
  });
  return { submitted: resp.ok, status: resp.status, urls: urlList.length };
}

function timingSafeMatch(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

let lastPingAt = 0;
app.post('/api/seo/ping', async (req, res) => {
  const configuredKey = (process.env.INDEXNOW_KEY || '').trim();
  if (!configuredKey || !/^[A-Za-z0-9-]{8,128}$/.test(configuredKey)) {
    return res.status(202).json({ submitted: false, reason: 'INDEXNOW_KEY is not configured' });
  }
  const authHeader = String(req.headers.authorization || '');
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerKey = String(req.headers['x-indexnow-key'] || '').trim();
  if (!timingSafeMatch(bearer || headerKey, configuredKey)) {
    return res.status(401).json({ submitted: false, error: 'Unauthorized' });
  }
  const now = Date.now();
  if (now - lastPingAt < 60_000) {
    return res.status(429).json({ submitted: false, error: 'Please wait before pinging again' });
  }
  lastPingAt = now;

  try {
    const origin = getRequestOrigin(req);
    const result = await submitIndexNow(origin);
    return res.status(result.submitted ? 200 : 202).json(result);
  } catch (err) {
    return res.status(502).json({ submitted: false, error: 'Ping failed' });
  }
});

// Explicitly allowlisted prerendered worked examples & guides (301 enforces trailing-slash canonical)
const notFoundPath = path.join(publicDir, '404.html');
for (const doc of STATIC_DOC_PAGES) {
  const noSlash = doc.path.replace(/\/+$/, '');
  const filePath = path.join(publicDir, doc.file);
  app.get([noSlash, doc.path], (req, res) => {
    if (req.path === noSlash) {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      return res.redirect(301, `${doc.path}${qs}`);
    }
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
    return res.sendFile(filePath);
  });
}

// Serve genuine HTTP 404 for direct /404.html requests (before express.static can return 200)
app.get('/404.html', (_req, res) => {
  res.status(404).setHeader('Cache-Control', 'no-cache, must-revalidate');
  return res.type('text/html; charset=utf-8').sendFile(notFoundPath);
});

// Serve static public assets ONLY (never exposes server.js, package.json, or lib/)
// Always revalidate JS/CSS via ETag so browser refreshes never mix old CSS/JS with new HTML
app.use(
  express.static(publicDir, {
    index: false,
    dotfiles: 'ignore',
    etag: true,
    lastModified: true,
    setHeaders(res, filePath) {
      if (/\.(css|js|mjs|webmanifest)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  })
);

function getAssetVersion() {
  const files = ['styles.css', 'app.js', 'math.js', 'exports.js', 'embed.js', 'print-btn.js', 'theme-init.js'];
  const hash = crypto.createHash('sha1');
  for (const name of files) {
    try {
      const st = fs.statSync(path.join(publicDir, name));
      hash.update(`${name}:${st.mtimeMs}:${st.size}|`);
    } catch {
      // ignore missing file
    }
  }
  return hash.digest('hex').slice(0, 8);
}

// Dynamic HTML delivery with live canonical, OG tags, JSON-LD dateModified, versioned asset URLs & conditional 304
function serveHtml(req, res) {
  const template = fs.readFileSync(indexPath, 'utf8');
  const origin = getRequestOrigin(req);
  const lastMod = getLatestModifiedDate();
  const assetVer = getAssetVersion();
  const presetParam = typeof req.query.preset === 'string' ? req.query.preset.trim() : '';
  const presetId = SEO_PRESET_PAGES.some((p) => p.id === presetParam) ? presetParam : '';

  const versioned = template
    .replace(/href="\/styles\.css"/g, `href="/styles.css?v=${assetVer}"`)
    .replace(/src="\/theme-init\.js"/g, `src="/theme-init.js?v=${assetVer}"`)
    .replace(/src="\/app\.js"/g, `src="/app.js?v=${assetVer}"`);

  const html = injectSeoHead(versioned, {
    origin,
    presetId,
    lastModIso: lastMod.toISOString(),
    googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION,
  });

  const etag = `"${crypto.createHash('sha1').update(html).digest('hex').slice(0, 16)}"`;
  res.setHeader('ETag', etag);
  res.setHeader('Last-Modified', lastMod.toUTCString());
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');

  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }
  return res.type('text/html; charset=utf-8').send(html);
}

app.get(['/', '/index.html'], serveHtml);

// Real HTTP 404 for all unknown routes (eliminates soft-404)
app.use((req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  if ((req.method === 'GET' || req.method === 'HEAD') && req.accepts('html') && fs.existsSync(notFoundPath)) {
    return res.status(404).type('text/html; charset=utf-8').sendFile(notFoundPath);
  }
  return res.status(404).type('text/plain; charset=utf-8').send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`PhaseLab server running at http://${HOST}:${PORT}`);
  // Automatically notify IndexNow on startup when both APP_URL & INDEXNOW_KEY are configured
  if (process.env.APP_URL && process.env.INDEXNOW_KEY) {
    const origin = resolveOrigin({ envAppUrl: process.env.APP_URL });
    submitIndexNow(origin)
      .then((r) => console.log('[SEO] IndexNow startup ping:', r))
      .catch((e) => console.warn('[SEO] IndexNow startup ping skipped:', e.message));
  }
});
