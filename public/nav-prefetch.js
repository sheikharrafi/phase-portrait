/**
 * PhaseLab Zero-Delay Instant Navigation Engine & Shared Theme Toggle
 * - Eagerly warms a pre-parsed HTML document cache on idle (max 3 concurrent, CSP-safe).
 * - Performs near-0ms synchronous soft-navigation swaps across all Docs pages sharing docs.css,
 *   keeping the topbar mounted so fonts, CSS, and theme never flash or jump.
 * - Prefetches Plotter / Docs cross-shell assets cleanly in the background so switching
 *   between the live Plotter (/) and Docs feels instantaneous.
 * - Syncs light/dark theme across docs pages using the same localStorage key as the plotter.
 */
(function () {
  const THEME_KEY = 'phaselab_workstation_theme_v1';
  const MAX_CACHE = 32;
  const MAX_IDLE_CONCURRENCY = 3;
  const pageCache = new Map(); // pathname -> { doc, title, main, footer, metas, jsonLd, url, ts }
  const inflight = new Map();  // pathname -> Promise<entry|null>
  const prefetchedAssets = new Set();
  const prefetchedDocs = new Set();
  const idleQueue = [];
  let idleActive = 0;
  let navSeq = 0;

  const PRIMARY_DOCS = [
    '/features/',
    '/examples/',
    '/guides/',
    '/slope-field/',
    '/about/',
    '/reference/formula-sheet/',
    '/equilibrium-point-calculator/',
    '/vector-field-plotter/',
    '/trace-determinant-diagram/',
  ];

  const META_SELECTORS = [
    'meta[name="description"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[property="og:url"]',
    'meta[name="twitter:title"]',
    'meta[name="twitter:description"]',
    'link[rel="canonical"]',
  ];

  const parser = new DOMParser();
  const isDocPage = () => !!document.querySelector('.doc-topbar-inner');

  function canPrefetch() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn) return true;
    if (conn.saveData) return false;
    if (typeof conn.effectiveType === 'string' && /2g/.test(conn.effectiveType)) return false;
    return true;
  }

  function isSameOriginNavigable(rawHref) {
    if (!rawHref) return null;
    let url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch (_) {
      return null;
    }
    if (url.origin !== window.location.origin) return null;
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (/\.(png|jpg|jpeg|webp|svg|ico|pdf|csv|xml|txt|json|webmanifest|zip)$/i.test(url.pathname)) return null;
    if (url.pathname.startsWith('/api/')) return null;
    return url;
  }

  function isSoftNavCandidate(url) {
    if (!isDocPage() || !url) return false;
    // Skip Plotter (/), embed builder (/embed/ uses embed.js), and query deep-links
    if (url.pathname === '/' || url.pathname === '/index.html') return false;
    if (url.pathname === '/embed' || url.pathname === '/embed/') return false;
    if (url.search) return false;
    if (url.pathname === window.location.pathname) return false;
    return true;
  }

  function linkPrefetch(href, asType) {
    if (!canPrefetch() || !href) return;
    const key = (asType || '') + ':' + href;
    if (prefetchedAssets.has(key)) return;
    prefetchedAssets.add(key);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    if (asType) link.as = asType;
    link.href = href;
    document.head.appendChild(link);
  }

  function extractEntry(doc, finalUrl) {
    const main = doc.querySelector('main');
    if (!main) return null;
    const footer = doc.querySelector('.doc-footer');
    const metas = META_SELECTORS.map((sel) => {
      const el = doc.head.querySelector(sel);
      if (!el) return null;
      return {
        sel,
        isLink: sel.startsWith('link'),
        value: sel.startsWith('link') ? el.getAttribute('href') || '' : el.getAttribute('content') || '',
      };
    }).filter(Boolean);
    const ldEl = doc.head.querySelector('script[type="application/ld+json"]');
    return {
      title: doc.title || '',
      main,
      footer,
      metas,
      jsonLd: ldEl ? ldEl.textContent : '',
      url: finalUrl,
      ts: Date.now(),
    };
  }

  function setCache(key, entry) {
    if (!entry) return;
    if (pageCache.size >= MAX_CACHE) {
      const oldestKey = pageCache.keys().next().value;
      if (oldestKey !== undefined) pageCache.delete(oldestKey);
    }
    pageCache.set(key, entry);
  }

  function fetchDocHtml(pathname) {
    if (!canPrefetch()) return Promise.resolve(null);
    if (pageCache.has(pathname)) return Promise.resolve(pageCache.get(pathname));
    if (inflight.has(pathname)) return inflight.get(pathname);

    const p = fetch(pathname, {
      credentials: 'same-origin',
      headers: { Accept: 'text/html' },
    })
      .then((res) => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('text/html')) return null;
        return res.text().then((html) => {
          let finalUrl = pathname;
          try {
            finalUrl = new URL(res.url, window.location.href).pathname;
          } catch (_) {}
          // Safety check: only cache valid doc shell pages without extra page-specific scripts
          if (!html.includes('doc-topbar-inner') || html.includes('src="/embed.js"')) {
            return null;
          }
          // Pre-parse during idle fetch so clicking swaps the DOM in ~1-3ms
          const doc = parser.parseFromString(html, 'text/html');
          const entry = extractEntry(doc, finalUrl);
          if (!entry) return null;
          setCache(pathname, entry);
          if (finalUrl !== pathname) setCache(finalUrl, entry);
          return entry;
        });
      })
      .catch(() => null)
      .finally(() => {
        inflight.delete(pathname);
      });

    inflight.set(pathname, p);
    return p;
  }

  function enqueueIdleFetch(pathname) {
    if (pageCache.has(pathname) || inflight.has(pathname) || idleQueue.includes(pathname)) return;
    idleQueue.push(pathname);
    pumpIdleQueue();
  }

  function pumpIdleQueue() {
    while (idleActive < MAX_IDLE_CONCURRENCY && idleQueue.length > 0) {
      const next = idleQueue.shift();
      if (pageCache.has(next) || inflight.has(next)) continue;
      idleActive++;
      fetchDocHtml(next).finally(() => {
        idleActive--;
        pumpIdleQueue();
      });
    }
  }

  function prefetchForAnchor(anchor) {
    if (!anchor || !anchor.href) return;
    if (anchor.hasAttribute('download') || anchor.target === '_blank') return;
    const url = isSameOriginNavigable(anchor.getAttribute('href') || anchor.href);
    if (!url) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;

    if (isSoftNavCandidate(url)) {
      fetchDocHtml(url.pathname);
    } else if (!url.search && !prefetchedDocs.has(url.pathname)) {
      prefetchedDocs.add(url.pathname);
      linkPrefetch(url.pathname, 'document');
    }
  }

  function onIntent(ev) {
    const a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (a) prefetchForAnchor(a);
  }

  function syncHead(entry) {
    if (entry.title) document.title = entry.title;

    for (const m of entry.metas) {
      const dst = document.head.querySelector(m.sel);
      if (!dst) continue;
      if (m.isLink) dst.setAttribute('href', m.value);
      else dst.setAttribute('content', m.value);
    }

    if (entry.jsonLd) {
      const curLd = document.head.querySelector('script[type="application/ld+json"]');
      if (curLd) {
        curLd.textContent = entry.jsonLd;
      } else {
        const s = document.createElement('script');
        s.type = 'application/ld+json';
        s.textContent = entry.jsonLd;
        document.head.appendChild(s);
      }
    }
  }

  function syncNavCurrent(pathname) {
    document.querySelectorAll('.doc-nav a[href]').forEach((a) => {
      const u = isSameOriginNavigable(a.getAttribute('href'));
      if (u && u.pathname === pathname) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  function bindPrintButtons() {
    document.querySelectorAll('[data-print-page]').forEach((btn) => {
      if (btn.dataset.printBound === '1') return;
      btn.dataset.printBound = '1';
      btn.addEventListener('click', () => window.print());
    });
  }

  function applyDocEntry(entry, targetHref, hash, pushHistory, restoreScrollY) {
    const curMain = document.querySelector('main');
    if (!entry || !entry.main || !curMain) {
      window.location.href = targetHref;
      return;
    }

    const curFooter = document.querySelector('.doc-footer');

    syncHead(entry);
    curMain.replaceWith(document.importNode(entry.main, true));
    if (entry.footer && curFooter) {
      curFooter.replaceWith(document.importNode(entry.footer, true));
    }

    const finalPath = entry.url || new URL(targetHref, window.location.href).pathname;
    const fullUrl = finalPath + (hash || '');

    if (pushHistory) {
      history.replaceState({ phSoftNav: true, scrollY: window.scrollY }, '', window.location.href);
      history.pushState({ phSoftNav: true, scrollY: 0 }, '', fullUrl);
    }

    syncNavCurrent(finalPath);
    bindPrintButtons();

    // Instant scroll jump (bypasses CSS scroll-behavior: smooth so page transitions feel 0ms)
    if (typeof restoreScrollY === 'number') {
      window.scrollTo({ top: restoreScrollY, left: 0, behavior: 'instant' });
    } else if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) target.scrollIntoView({ behavior: 'instant' });
      else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    const liveMain = document.querySelector('main');
    if (liveMain) {
      if (!liveMain.hasAttribute('tabindex')) liveMain.setAttribute('tabindex', '-1');
      liveMain.focus({ preventScroll: true });
    }

    warmVisibleLinks();
  }

  function handleSoftClick(ev) {
    if (ev.defaultPrevented || ev.button !== 0) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const anchor = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!anchor || anchor.hasAttribute('download') || anchor.target === '_blank') return;

    const url = isSameOriginNavigable(anchor.getAttribute('href'));
    if (!isSoftNavCandidate(url)) return;

    ev.preventDefault();
    const seq = ++navSeq;
    const cached = pageCache.get(url.pathname);
    if (cached) {
      applyDocEntry(cached, url.href, url.hash, true);
      return;
    }

    fetchDocHtml(url.pathname).then((entry) => {
      if (seq !== navSeq) return;
      if (!entry) {
        window.location.href = url.href;
        return;
      }
      applyDocEntry(entry, url.href, url.hash, true);
    });
  }

  function handlePopState(ev) {
    if (!isDocPage()) return;
    const url = isSameOriginNavigable(window.location.href);
    if (!url || url.pathname === '/' || url.pathname === '/embed/' || url.search) {
      window.location.reload();
      return;
    }
    const seq = ++navSeq;
    const scrollY = ev.state && typeof ev.state.scrollY === 'number' ? ev.state.scrollY : 0;
    const cached = pageCache.get(url.pathname);
    if (cached) {
      applyDocEntry(cached, url.href, url.hash, false, scrollY);
      return;
    }
    fetchDocHtml(url.pathname).then((entry) => {
      if (seq !== navSeq) return;
      if (!entry) {
        window.location.reload();
        return;
      }
      applyDocEntry(entry, url.href, url.hash, false, scrollY);
    });
  }

  function scheduleIdle(fn) {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(fn, { timeout: 600 });
    } else {
      window.setTimeout(fn, 120);
    }
  }

  function warmVisibleLinks() {
    if (!canPrefetch() || !isDocPage()) return;
    scheduleIdle(() => {
      const links = document.querySelectorAll('.doc-main a[href], .doc-nav a[href]');
      let count = 0;
      for (const a of links) {
        if (count >= 12) break;
        const u = isSameOriginNavigable(a.getAttribute('href'));
        if (u && isSoftNavCandidate(u) && !pageCache.has(u.pathname)) {
          enqueueIdleFetch(u.pathname);
          count++;
        }
      }
    });
  }

  function warmPlotterFromDocs() {
    linkPrefetch('/', 'document');
    fetch('/', { credentials: 'same-origin', headers: { Accept: 'text/html' } })
      .then((r) => (r.ok ? r.text() : ''))
      .then((html) => {
        if (!html) return;
        const d = parser.parseFromString(html, 'text/html');
        d.querySelectorAll('link[rel="stylesheet"][href^="/"]').forEach((l) => {
          linkPrefetch(l.getAttribute('href'), 'style');
        });
        d.querySelectorAll('script[src^="/"]').forEach((s) => {
          linkPrefetch(s.getAttribute('src'), 'script');
        });
      })
      .catch(() => {});
    linkPrefetch('/math.js', 'script');
    linkPrefetch('/exports.js', 'script');
  }

  function warmAllPrimary() {
    if (!canPrefetch()) return;
    scheduleIdle(() => {
      if (isDocPage()) {
        // Seed current page clone into cache so returning Back is instantaneous
        const curPath = window.location.pathname;
        if (curPath !== '/embed/' && !pageCache.has(curPath)) {
          const curDoc = parser.parseFromString(document.documentElement.outerHTML, 'text/html');
          setCache(curPath, extractEntry(curDoc, curPath));
        }
        PRIMARY_DOCS.forEach((p) => {
          if (p !== curPath) enqueueIdleFetch(p);
        });
        warmVisibleLinks();
        // Warm Plotter assets slightly later so they don't compete with primary docs cache
        scheduleIdle(warmPlotterFromDocs);
      } else {
        // On Plotter (/): prefetch docs.css and primary top-nav docs gently
        linkPrefetch('/docs.css', 'style');
        const topFirst = ['/features/', '/examples/', '/guides/', '/slope-field/', '/embed/'];
        topFirst.forEach((p) => {
          if (!prefetchedDocs.has(p)) {
            prefetchedDocs.add(p);
            linkPrefetch(p, 'document');
          }
        });
      }
    });
  }

  // Inject crisp light/dark toggle inside .doc-topbar-inner on docs pages when not already present
  function initDocThemeToggle() {
    const bar = document.querySelector('.doc-topbar-inner');
    if (!bar || bar.querySelector('.doc-theme-btn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'doc-theme-btn';
    btn.setAttribute('aria-label', 'Switch color theme');
    btn.setAttribute('title', 'Switch light and dark theme');

    function syncIcon() {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      btn.textContent = dark ? '☀' : '☾';
      btn.setAttribute('aria-pressed', String(dark));
    }

    btn.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        try { localStorage.setItem(THEME_KEY, 'light'); } catch (_) {}
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        try { localStorage.setItem(THEME_KEY, 'dark'); } catch (_) {}
      }
      syncIcon();
    });

    syncIcon();
    bar.appendChild(btn);
  }

  document.addEventListener('pointerenter', onIntent, { capture: true, passive: true });
  document.addEventListener('focusin', onIntent, { capture: true, passive: true });
  document.addEventListener('touchstart', onIntent, { capture: true, passive: true });
  document.addEventListener('pointerdown', onIntent, { capture: true, passive: true });
  document.addEventListener('click', handleSoftClick);
  window.addEventListener('popstate', handlePopState);

  function boot() {
    initDocThemeToggle();
    bindPrintButtons();
    if (isDocPage()) {
      history.replaceState({ phSoftNav: true, scrollY: window.scrollY }, '', window.location.href);
    }
    warmAllPrimary();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
