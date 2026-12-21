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

test('buildSitemapXml emits valid XML with lastmod and preset deep links', () => {
  const xml = buildSitemapXml('https://phaselab.example.com', '2026-12-18T00:00:00.000Z');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<loc>https:\/\/phaselab\.example\.com\/<\/loc>/);
  assert.match(xml, /<lastmod>2026-12-18<\/lastmod>/);
  assert.match(xml, /<image:loc>https:\/\/phaselab\.example\.com\/og-image\.png<\/image:loc>/);
  for (const preset of SEO_PRESET_PAGES) {
    assert.ok(xml.includes(`?preset=${preset.id}`), `Missing preset ${preset.id} in sitemap`);
  }
  const canonicalOnly = buildSitemapXml('https://phaselab.example.com', '2026-12-18T00:00:00.000Z', {
    includePresetsInSitemap: false,
  });
  assert.ok(!canonicalOnly.includes('?preset='), 'Static canonical sitemap must omit query-param duplicates');
});

test('SEO title and meta descriptions stay within Google and Bing length limits', () => {
  assert.ok(DEFAULT_TITLE.length >= 25 && DEFAULT_TITLE.length <= 60, `Title length ${DEFAULT_TITLE.length} out of range`);
  assert.ok(
    DEFAULT_DESCRIPTION.length >= 100 && DEFAULT_DESCRIPTION.length <= 155,
    `Description length ${DEFAULT_DESCRIPTION.length} out of range`
  );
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

test('injectSeoHead injects canonical, OG image, JSON-LD, and optional GSC verification safely', () => {
  const tpl = `<!DOCTYPE html><html><head><!-- SEO_META_START --><title>Old</title><!-- SEO_META_END --></head><body></body></html>`;
  const out = injectSeoHead(tpl, {
    origin: 'https://phaselab.example.com',
    presetId: '2_vdp',
    lastModIso: '2026-12-18T12:00:00.000Z',
    googleSiteVerification: 'abc123_XYZ-verification',
  });
  assert.match(out, /Van der Pol Oscillator Phase Portrait/);
  assert.match(out, /rel="canonical" href="https:\/\/phaselab\.example\.com\/\?preset=2_vdp"/);
  assert.match(out, /property="og:image" content="https:\/\/phaselab\.example\.com\/og-image\.png"/);
  assert.match(out, /name="google-site-verification" content="abc123_XYZ-verification"/);
  assert.match(out, /"@type":"WebApplication"/);
  assert.match(out, /"@type":"FAQPage"/);
  assert.match(out, /"url":"https:\/\/skrafi\.dev"/);
  assert.match(out, /"dateModified":"2026-12-18T12:00:00\.000Z"/);
  assert.match(out, /Jacobian matrix/);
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
