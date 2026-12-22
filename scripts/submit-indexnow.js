/**
 * Submit all PhaseLab URLs to IndexNow (Bing, Yandex, Seznam, Naver).
 * Usage:
 *   INDEXNOW_KEY=<your-key> APP_URL=https://phaselab.skrafi.dev npm run indexnow
 */
import { normalizeOrigin, SEO_PRESET_PAGES, STATIC_DOC_PAGES } from '../lib/seo.js';

const key = String(process.env.INDEXNOW_KEY || '').trim();
if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) {
  console.error('Error: Set a valid INDEXNOW_KEY environment variable (8-128 letters, digits, or hyphens).');
  process.exit(1);
}

const origin = normalizeOrigin(process.env.APP_URL || 'https://phaselab.skrafi.dev');
if (!origin) {
  console.error('Error: APP_URL must be a valid http(s) origin URL.');
  process.exit(1);
}

const host = new URL(origin).host;
const includePresets = String(process.env.INDEXNOW_INCLUDE_PRESETS || '').toLowerCase() === 'true';
const canonicalDocs = STATIC_DOC_PAGES.map((d) => `${origin}${d.path}`);
const urlList = includePresets
  ? [`${origin}/`, ...canonicalDocs, ...SEO_PRESET_PAGES.map((p) => `${origin}/?preset=${encodeURIComponent(p.id)}`)]
  : [`${origin}/`, ...canonicalDocs];

const payload = {
  host,
  key,
  keyLocation: `${origin}/${key}.txt`,
  urlList,
};

const resp = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

if (resp.status === 200 || resp.status === 202) {
  console.log(`IndexNow accepted ${urlList.length} URLs for ${host} (HTTP ${resp.status}).`);
  process.exit(0);
}

const hints = {
  400: 'Bad request (invalid JSON or parameter format).',
  403: `Key rejected — verify ${origin}/<INDEXNOW_KEY>.txt is live and contains only the key.`,
  422: 'Unprocessable entity — URLs must match host and key must match the schema.',
  429: 'Too many requests — wait before submitting again.',
};
console.error(`IndexNow failed (HTTP ${resp.status}): ${hints[resp.status] || 'Unexpected response.'}`);
process.exit(1);
