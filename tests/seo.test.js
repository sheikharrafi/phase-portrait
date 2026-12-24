import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveOrigin,
  buildRobotsTxt,
  buildSitemapXml,
  buildLlmsTxt,
  buildWebManifest,
  buildArdManifest,
  injectSeoHead,
  serializeJsonLd,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  SEO_PRESET_PAGES,
  STATIC_DOC_PAGES,
} from '../lib/seo.js';

test('resolveOrigin prefers valid APP_URL over request headers', () => {
  const origin = resolveOrigin({
    envAppUrl: 'https://phaselab.example.com/',
    forwardedProto: 'http',
    forwardedHost: 'internal.local:3000',
  });
  assert.equal(origin, 'https://phaselab.example.com');
});

test('resolveOrigin uses forwarded proto/host and rejects invalid hosts', () => {
  assert.equal(
    resolveOrigin({ forwardedProto: 'https', forwardedHost: 'demo.run.app' }),
    'https://demo.run.app'
  );
  assert.equal(
    resolveOrigin({ host: 'evil host/<script>' }),
    'http://localhost:3000'
  );
});

test('buildRobotsTxt references dynamic sitemap.xml and Agentmap', () => {
  const txt = buildRobotsTxt('https://phaselab.example.com');
  assert.match(txt, /User-agent: \*/);
  assert.match(txt, /Sitemap: https:\/\/phaselab\.example\.com\/sitemap\.xml/);
  assert.match(txt, /Agentmap: https:\/\/phaselab\.example\.com\/\.well-known\/ard\.json/);
  assert.match(txt, /Disallow: \/api\//);
});

test('buildSitemapXml omits query-param presets by default and supports optional preset mode', () => {
  const defaultXml = buildSitemapXml('https://phaselab.example.com', '2026-12-22T00:00:00.000Z');
  assert.match(defaultXml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(defaultXml, /<loc>https:\/\/phaselab\.example\.com\/<\/loc>/);
  assert.match(defaultXml, /<lastmod>2026-12-22<\/lastmod>/);
  assert.match(defaultXml, /<image:loc>https:\/\/phaselab\.example\.com\/og-image\.png<\/image:loc>/);
  assert.ok(!defaultXml.includes('?preset='), 'Default sitemap must omit query-param duplicates');
  for (const doc of STATIC_DOC_PAGES) {
    assert.ok(
      defaultXml.includes(`<loc>https://phaselab.example.com${doc.path}</loc>`),
      `Missing ${doc.path} in default sitemap`
    );
  }
  const withPresets = buildSitemapXml('https://phaselab.example.com', '2026-12-22T00:00:00.000Z', {
    includePresetsInSitemap: true,
  });
  for (const preset of SEO_PRESET_PAGES) {
    assert.ok(withPresets.includes(`?preset=${preset.id}`), `Missing preset ${preset.id} in preset sitemap`);
  }
});

test('SEO title and meta descriptions stay within Google and Bing length limits', () => {
  assert.ok(DEFAULT_TITLE.length >= 25 && DEFAULT_TITLE.length <= 60, `Title length ${DEFAULT_TITLE.length} out of range`);
  assert.ok(
    DEFAULT_DESCRIPTION.length >= 100 && DEFAULT_DESCRIPTION.length <= 155,
    `Description length ${DEFAULT_DESCRIPTION.length} out of range`
  );
  for (const doc of STATIC_DOC_PAGES) {
    assert.ok(doc.title.length >= 25 && doc.title.length <= 60, `Doc ${doc.path} title length ${doc.title.length} out of range`);
    assert.ok(
      doc.description.length >= 100 && doc.description.length <= 155,
      `Doc ${doc.path} desc length ${doc.description.length} out of range`
    );
  }
  for (const preset of SEO_PRESET_PAGES) {
    assert.ok(preset.title.length <= 60, `Preset ${preset.id} title too long (${preset.title.length})`);
    assert.ok(
      preset.description.length >= 90 && preset.description.length <= 160,
      `Preset ${preset.id} desc length ${preset.description.length} out of range`
    );
  }
});

test('buildLlmsTxt, buildWebManifest, and buildArdManifest return expected structured info', () => {
  const llms = buildLlmsTxt('https://phaselab.example.com');
  assert.match(llms, /# PhaseLab/);
  assert.match(llms, /Van der Pol/);
  for (const doc of STATIC_DOC_PAGES) {
    assert.ok(llms.includes(`https://phaselab.example.com${doc.path}`), `Missing ${doc.path} in llms.txt`);
  }
  const manifest = buildWebManifest();
  assert.equal(manifest.short_name, 'PhaseLab');
  assert.equal(manifest.display, 'standalone');
  const ard = buildArdManifest('https://phaselab.example.com');
  assert.equal(ard.specVersion, '1.0');
  assert.ok(Array.isArray(ard.entries) && ard.entries.length >= 1);
  assert.match(ard.entries[0].identifier, /^urn:air:phaselab\.example\.com:/);
  assert.equal(ard.entries[0].url, 'https://phaselab.example.com/llms.txt');
  assert.ok(Array.isArray(ard.entries[0].representativeQueries) && ard.entries[0].representativeQueries.length >= 2);
});

test('injectSeoHead maps preset canonicals to dedicated example pages and omits deprecated FAQPage JSON-LD', () => {
  const tpl = `<!DOCTYPE html><html><head><!-- SEO_META_START --><title>Old</title><!-- SEO_META_END --></head><body></body></html>`;
  const out = injectSeoHead(tpl, {
    origin: 'https://phaselab.example.com',
    presetId: '2_vdp',
    lastModIso: '2026-12-22T12:00:00.000Z',
    googleSiteVerification: 'abc123_XYZ-verification',
  });
  assert.match(out, /Van der Pol Oscillator Phase Portrait/);
  assert.match(out, /rel="canonical" href="https:\/\/phaselab\.example\.com\/examples\/van-der-pol\/"/);
  assert.match(out, /property="og:image" content="https:\/\/phaselab\.example\.com\/og-image\.png"/);
  assert.match(out, /name="google-site-verification" content="abc123_XYZ-verification"/);
  assert.match(out, /"@type":"WebApplication"/);
  assert.ok(!out.includes('"@type":"FAQPage"'), 'Deprecated FAQPage JSON-LD should be omitted');
  assert.match(out, /"url":"https:\/\/skrafi\.dev"/);
  assert.match(out, /"dateModified":"2026-12-22T12:00:00\.000Z"/);
  assert.match(out, /Jacobian linearization/);

  const unmapped = injectSeoHead(tpl, {
    origin: 'https://phaselab.example.com',
    presetId: '2_sink',
  });
  assert.match(unmapped, /rel="canonical" href="https:\/\/phaselab\.example\.com\/"/);
});

test('injectSeoHead ignores invalid verification tokens and escapes script tags in JSON-LD', () => {
  const out = injectSeoHead('<html><head><!-- SEO_META_START --><!-- SEO_META_END --></head></html>', {
    origin: 'https://phaselab.example.com',
    googleSiteVerification: '"><script>alert(1)</script>',
  });
  assert.ok(!out.includes('google-site-verification'));
  const serialized = serializeJsonLd({ note: '</script><script>' });
  assert.ok(!serialized.includes('</script>'));
});

// Soft-404 guard: Vercel must not use a framework SPA fallback, otherwise
// unknown paths return the homepage with HTTP 200 instead of public/404.html.
import { readFileSync as readFileSyncForVercel } from 'node:fs';
test('vercel.json disables framework SPA fallback so 404.html is served', () => {
  const config = JSON.parse(readFileSyncForVercel(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.framework, null);
  assert.equal(config.outputDirectory, 'public');
  assert.ok(!config.rewrites?.some((r) => r.destination === '/index.html'));
});

// Vercel Web Analytics guard: every real page must load the insights script
// (same-origin, allowed by CSP script-src/connect-src 'self').
import { readdirSync } from 'node:fs';
test('all public pages include Vercel Web Analytics script', () => {
  const skip = new Set(['embed/index.html', 'assets/aistudio/PhaseLab_Rank_1_Plan_9f5bf3f5.html']);
  const walk = (dir, prefix = '') => readdirSync(new URL(`../public/${dir}`, import.meta.url), { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(`${dir}${e.name}/`, `${prefix}${e.name}/`) : [`${prefix}${e.name}`]);
  const pages = walk('').filter((p) => p.endsWith('.html') && !skip.has(p));
  assert.ok(pages.length >= 27);
  for (const page of pages) {
    const html = readFileSyncForVercel(new URL(`../public/${page}`, import.meta.url), 'utf8');
    assert.ok(html.includes('<script defer src="/_vercel/insights/script.js"></script>'), page);
  }
});
