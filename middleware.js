// Real 404 for unknown paths.
// The Vercel project preset applies an SPA fallback (unknown paths return the
// homepage with HTTP 200), which search engines treat as soft-404 duplicates.
// This middleware runs before that fallback: known pages/assets pass through,
// everything else gets public/404.html with a genuine 404 status.

const KNOWN_PAGES = new Set([
  '/',
  '/examples/van-der-pol/',
  '/examples/lotka-volterra/',
  '/examples/lorenz-attractor-3d/',
  '/guides/jacobian-linearization/',
  '/slope-field/',
  '/examples/damped-pendulum/',
  '/examples/duffing-oscillator/',
  '/examples/saddle-point/',
  '/examples/rossler-attractor/',
  '/guides/equilibrium-classification/',
  '/guides/nullclines/',
  '/embed/',
  '/about/',
  '/examples/',
  '/guides/',
  '/reference/formula-sheet/',
  '/examples/hopf-bifurcation/',
  '/examples/competing-species/',
  '/examples/sir-model/',
  '/guides/how-to-sketch-phase-portrait/',
  '/equilibrium-point-calculator/',
  '/vector-field-plotter/',
  '/trace-determinant-diagram/',
  '/examples/center-orbit/',
  '/examples/stable-spiral/',
  '/features/',
]);

const KNOWN_FILES = new Set([
  '/robots.txt',
  '/sitemap.xml',
  '/llms.txt',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/favicon.svg',
  '/og-image.png',
  '/.well-known/ard.json',
  '/app.js',
  '/math.js',
  '/exports.js',
  '/embed.js',
  '/print-btn.js',
  '/theme-init.js',
  '/nav-prefetch.js',
  '/styles.css',
  '/docs.css',
  '/c7bc20a8595d4ee992668d0a476d598c.txt',
]);

export default async function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (request.headers.get('x-phaselab-404-fetch') === '1') return;

  const withSlash = path.endsWith('/') ? path : `${path}/`;
  if (
    KNOWN_PAGES.has(path) ||
    KNOWN_PAGES.has(withSlash) ||
    KNOWN_FILES.has(path) ||
    path.startsWith('/_vercel/') ||
    path.startsWith('/assets/aistudio/')
  ) {
    return;
  }

  try {
    const res = await fetch(new URL('/404.html', url.origin), {
      headers: { 'x-phaselab-404-fetch': '1' },
    });
    const body = await res.text();
    return new Response(body, {
      status: 404,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-cache, must-revalidate',
        'x-robots-tag': 'noindex',
      },
    });
  } catch {
    return new Response('Not found', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
}

export const config = {
  matcher: '/((?!_vercel/).*)',
};
