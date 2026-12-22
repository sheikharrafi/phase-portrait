/**
 * Technical SEO, sitemap, robots.txt, manifest, and HTML head injection helpers.
 * Pure functions with zero framework dependencies so they are easy to unit test.
 */

export const SITE_NAME = 'PhaseLab';
export const DEFAULT_TITLE = 'PhaseLab — 2D & 3D Phase Portrait Plotter & ODE Tool';
export const DEFAULT_DESCRIPTION =
  'Free 2D & 3D phase portrait plotter. Graph vector fields, nullclines, x(t) time series, eigenvalues, Poincaré diagrams, and RK4 ODE curves.';

/**
 * Normalize an origin URL (no trailing slash, only http/https).
 * Falls back to empty string if invalid.
 */
export function normalizeOrigin(raw) {
  if (!raw || typeof raw !== 'string') return '';
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return `${u.protocol}//${u.host}`;
  } catch {
    return '';
  }
}

/**
 * Resolve the canonical public origin from environment or request metadata.
 * Prefers APP_URL when configured so canonical links never drift behind proxies.
 */
export function resolveOrigin({ envAppUrl, forwardedProto, forwardedHost, host } = {}) {
  const fromEnv = normalizeOrigin(envAppUrl);
  if (fromEnv) return fromEnv;

  const rawHost = String(forwardedHost || host || '').split(',')[0].trim();
  if (!rawHost || !/^[a-zA-Z0-9.:-]+$/.test(rawHost)) {
    return 'http://localhost:3000';
  }
  const rawProto = String(forwardedProto || '').split(',')[0].trim().toLowerCase();
  const isLocal = rawHost.startsWith('localhost') || rawHost.startsWith('127.0.0.1');
  const proto = rawProto === 'https' || rawProto === 'http'
    ? rawProto
    : (isLocal ? 'http' : 'https');

  return normalizeOrigin(`${proto}://${rawHost}`) || 'http://localhost:3000';
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Prerendered static worked-example & guide routes (always included in sitemap.xml).
 */
export const STATIC_DOC_PAGES = [
  {
    path: '/examples/van-der-pol/',
    file: 'examples/van-der-pol/index.html',
    title: 'Van der Pol Oscillator Phase Portrait — PhaseLab',
    description: 'Worked Van der Pol oscillator phase portrait (μ = 1.2): equilibrium (0,0), Jacobian matrix, exact eigenvalues 0.6 ± 0.8i, nullclines, and limit cycle.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/examples/lotka-volterra/',
    file: 'examples/lotka-volterra/index.html',
    title: 'Lotka–Volterra Phase Portrait & Nullclines — PhaseLab',
    description: 'Worked Lotka–Volterra predator-prey analysis: equilibria (0,0) and (5/3, 7/4), Jacobian eigenvalues ±1.1832i, nullclines, and conserved integral.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/examples/lorenz-attractor-3d/',
    file: 'examples/lorenz-attractor-3d/index.html',
    title: '3D Lorenz System Equilibria & Stability — PhaseLab',
    description: 'Worked 3D Lorenz phase space analysis (scaled σ=2.5, ρ=7, β=0.8): exact eigenvalues at (0,0,0) and C±, Routh–Hurwitz check, and chaos threshold.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/guides/jacobian-linearization/',
    file: 'guides/jacobian-linearization/index.html',
    title: 'Jacobian Matrix & Linearization Guide — PhaseLab',
    description: 'How to classify equilibria with the Jacobian matrix and Hartman–Grobman theorem, with a worked damped pendulum example and center warning.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/slope-field/',
    file: 'slope-field/index.html',
    title: "Slope Field Plotter & Euler's Method Guide — PhaseLab",
    description: "Interactive slope field plotter for dy/dx = f(x,y) with RK4 curves and AP Calculus Euler's method table. Worked x + y and logistic examples included.",
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/examples/damped-pendulum/',
    file: 'examples/damped-pendulum/index.html',
    title: 'Damped Pendulum Phase Portrait & Stability — PhaseLab',
    description: 'Worked damped pendulum phase portrait (x′=y, y′=-sin(x)-0.35y): spiral sinks at (0,0), saddles at (±π,0), eigenvalues, and separatrix behavior.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/examples/duffing-oscillator/',
    file: 'examples/duffing-oscillator/index.html',
    title: 'Duffing Oscillator Phase Portrait & Wells — PhaseLab',
    description: 'Worked damped Duffing double-well oscillator analysis: saddle at (0,0), spiral sinks at (±1.4907,0), Jacobian eigenvalues, and basins of attraction.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/examples/saddle-point/',
    file: 'examples/saddle-point/index.html',
    title: 'Saddle Point Phase Portrait & Eigenvalues — PhaseLab',
    description: 'Worked 2D saddle point analysis for A=[1,2;2,1]: eigenvalues 3 and -1, stable/unstable eigenvectors, Wronskian, and general solution X(t).',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/examples/rossler-attractor/',
    file: 'examples/rossler-attractor/index.html',
    title: '3D Rössler Attractor Equilibria & Analysis — PhaseLab',
    description: 'Worked 3D Rössler phase space analysis (a=0.2, b=0.2, c=2.2): exact equilibria, 3×3 Jacobian eigenvalues, index-1/2 spiral saddles, and folding.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/guides/equilibrium-classification/',
    file: 'guides/equilibrium-classification/index.html',
    title: '2×2 Equilibrium Classification & Trace-Det Map — PhaseLab',
    description: 'Complete 2×2 linear ODE equilibrium classification table using trace, determinant, and discriminant: sinks, sources, saddles, spirals, and centers.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/guides/nullclines/',
    file: 'guides/nullclines/index.html',
    title: 'Nullclines Guide & Flow Direction Rules — PhaseLab',
    description: 'Learn how to sketch x-nullclines and y-nullclines, locate equilibria, and determine flow arrows in 2D nonlinear ODEs with a Lotka–Volterra example.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/embed/',
    file: 'embed/index.html',
    title: 'Embed Interactive Phase Portraits (HTML) — PhaseLab',
    description: 'Generate responsive iframe embed code for PhaseLab 1D, slope field, 2D, and 3D phase portraits for Canvas LMS, Notion, blogs, and course websites.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/about/',
    file: 'about/index.html',
    title: 'About PhaseLab — Author, Methods & Citation',
    description: 'Learn who built PhaseLab (Sheikh Arrafi, SK.Arrafi), how RK4, Newton–Raphson, and Jacobian classification work, numerical limits, and how to cite it.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/examples/',
    file: 'examples/index.html',
    title: 'Phase Portrait Worked Examples Hub — PhaseLab',
    description: '12 worked phase portrait examples with equilibria, Jacobians, eigenvalues, nullclines, and live PhaseLab links: nonlinear, linear, and 3D chaos.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/guides/',
    file: 'guides/index.html',
    title: 'ODE & Phase Portrait Guides Hub — PhaseLab',
    description: 'Reference guides for differential equations and phase plane analysis: Jacobian linearization, nullclines, 2×2 stability, slope fields, and formula sheet.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/reference/formula-sheet/',
    file: 'reference/formula-sheet/index.html',
    title: 'ODE & Phase Portrait Formula Sheet (Print) — PhaseLab',
    description: 'Printable one-page ODE and phase portrait cheat sheet: 2×2 stability table, Poincaré diagram, Jacobian, nullclines, 1D potential well, Euler, and RK4.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/examples/hopf-bifurcation/',
    file: 'examples/hopf-bifurcation/index.html',
    title: 'Hopf Bifurcation & Limit Cycle Example — PhaseLab',
    description: 'Worked supercritical Hopf bifurcation phase portrait: polar form r′ = r(0.8 − 0.25r²), eigenvalues 0.8 ± i, and exact attracting limit cycle r* = √3.2.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/examples/competing-species/',
    file: 'examples/competing-species/index.html',
    title: 'Competing Species Phase Portrait Example — PhaseLab',
    description: 'Worked Lotka–Volterra competing species model: four equilibria (0,0), (3,0), (0,2), and saddle (1,1), nullclines, eigenvalues, and exclusion separatrix.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/examples/sir-model/',
    file: 'examples/sir-model/index.html',
    title: 'SIR Epidemic Model Phase Portrait & R₀ — PhaseLab',
    description: 'Worked SIR epidemic model phase plane: basic reproduction number R₀ = βS₀/γ, herd immunity threshold S* = γ/β, and non-hyperbolic equilibria line.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/guides/how-to-sketch-phase-portrait/',
    file: 'guides/how-to-sketch-phase-portrait/index.html',
    title: 'How to Sketch a Phase Portrait (6 Steps) — PhaseLab',
    description: 'Sketch a 2D phase portrait by hand in 6 exam steps: equilibria, nullclines, sign regions, Jacobian linearization, separatrices, and flow curves.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/equilibrium-point-calculator/',
    file: 'equilibrium-point-calculator/index.html',
    title: 'Equilibrium Point Calculator & Jacobian — PhaseLab',
    description: 'Find 2D equilibrium points, compute the Jacobian matrix, check eigenvalues, and test Hartman-Grobman stability with worked examples and PhaseLab links.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/vector-field-plotter/',
    file: 'vector-field-plotter/index.html',
    title: '2D & 3D Vector Field Plotter Guide — PhaseLab',
    description: 'Plot 2D and 3D direction vector fields, normalize arrow lengths, trace integral curves, and inspect stagnation points with worked ODE examples.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/trace-determinant-diagram/',
    file: 'trace-determinant-diagram/index.html',
    title: 'Trace-Determinant (Poincaré) Diagram — PhaseLab',
    description: 'Interactive guide to the Poincaré trace-determinant plane: classify nodes, saddles, spirals, centers, and bifurcation lines with Δ = Tr² − 4Det.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/examples/center-orbit/',
    file: 'examples/center-orbit/index.html',
    title: 'Center & Closed Orbits Phase Portrait — PhaseLab',
    description: 'Worked harmonic center phase portrait A = [0,-2;2,0]: purely imaginary eigenvalues ±2i, circular orbits, conserved energy, and non-hyperbolic warning.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/examples/stable-spiral/',
    file: 'examples/stable-spiral/index.html',
    title: 'Stable Spiral (Focus) Phase Portrait — PhaseLab',
    description: 'Worked stable spiral sink A = [-0.4,-2;2,-0.4]: complex eigenvalues -0.4 ± 2i, spiral period, decay envelope, and exact general solution X(t).',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/features/',
    file: 'features/index.html',
    title: 'PhaseLab Features, Guide & Tool Comparison',
    description: 'All PhaseLab features: 1D phase lines, slope fields, 2D/3D portraits, live sliders, PDF/SVG/Python/TikZ exports, shortcuts, and tool comparison.',
    priority: '0.9',
    changefreq: 'monthly',
  },
];

/**
 * Indexable preset routes so search engines can discover classic phase portraits
 * (e.g., Van der Pol oscillator, Lotka-Volterra, Lorenz attractor, saddle point).
 */
export const SEO_PRESET_PAGES = [
  {
    id: '2_sink',
    title: 'Stable Node (Sink) Phase Portrait — PhaseLab',
    description: 'Interactive 2D phase portrait of a stable node (sink) with negative real eigenvalues, eigenvector lines, and Poincaré trace-determinant classification.',
    priority: '0.8',
  },
  {
    id: '2_saddle',
    title: 'Saddle Point Phase Portrait Plotter — PhaseLab',
    description: 'Explore a 2D saddle point phase portrait with opposite-sign eigenvalues, stable and unstable manifolds, vector field arrows, and RK4 trajectories.',
    priority: '0.8',
  },
  {
    id: '2_spiral_sink',
    title: 'Stable Spiral (Focus) Phase Portrait — PhaseLab',
    description: 'Plot a damped spiral sink phase portrait driven by complex conjugate eigenvalues with negative real part, live particle tracers, and exact general solution.',
    priority: '0.8',
  },
  {
    id: '2_center',
    title: 'Center & Closed Orbits Phase Portrait — PhaseLab',
    description: 'Visualize purely imaginary eigenvalues and closed harmonic orbits in a 2D phase portrait with direction fields and live trajectory animation.',
    priority: '0.7',
  },
  {
    id: '2_vdp',
    title: 'Van der Pol Oscillator Phase Portrait — PhaseLab',
    description: 'Simulate the nonlinear Van der Pol oscillator limit cycle with 4th-order Runge-Kutta integration, nullclines, and interactive initial condition seeding.',
    priority: '0.9',
  },
  {
    id: '2_lotka',
    title: 'Lotka-Volterra Predator-Prey Phase Portrait — PhaseLab',
    description: 'Interactive Lotka-Volterra predator-prey phase portrait showing closed population cycles, nullclines, and vector field flow.',
    priority: '0.9',
  },
  {
    id: '2_pend',
    title: 'Damped Pendulum Phase Portrait — PhaseLab',
    description: 'Analyze the nonlinear damped pendulum in phase space with separatrix behavior, saddle points, and spiral equilibria.',
    priority: '0.8',
  },
  {
    id: '2_duffing',
    title: 'Duffing Oscillator Phase Portrait — PhaseLab',
    description: 'Explore double-well potential trajectories of the damped Duffing oscillator using real-time RK4 phase plane integration.',
    priority: '0.8',
  },
  {
    id: '3_lorenz',
    title: '3D Lorenz Attractor Phase Space — PhaseLab',
    description: 'Orbit the chaotic 3D Lorenz attractor in interactive phase space with smooth inertial rotation, preset views, and high-DPI PNG export.',
    priority: '0.9',
  },
  {
    id: '3_rossler',
    title: '3D Rössler Attractor Phase Space — PhaseLab',
    description: 'Inspect the 3D Rössler spiral attractor with real-time RK4 trajectories, vector lattice overlay, and camera plane presets.',
    priority: '0.8',
  },
  {
    id: '3_lorenz_classic',
    title: 'Classic Lorenz Butterfly Attractor (10,28,8/3) — PhaseLab',
    description: 'Explore the classic chaotic 3D Lorenz butterfly attractor (σ=10, ρ=28, β=8/3) with interactive orbit, RK4 integration, and live ρ slider.',
    priority: '0.9',
  },
  {
    id: '3_rossler_classic',
    title: 'Classic Rössler Chaotic Attractor (c=5.7) — PhaseLab',
    description: 'Inspect the classic chaotic 3D Rössler attractor (a=0.2, b=0.2, c=5.7) with spiral folding bands and interactive camera rotation.',
    priority: '0.8',
  },
  {
    id: '3_shilnikov',
    title: '3D Spiral Saddle (Shilnikov) Phase Space — PhaseLab',
    description: 'Visualize a 3D linear spiral saddle with complex conjugate contracting plane and unstable axial eigenvector.',
    priority: '0.7',
  },
];

export const PRESET_CANONICAL_PATH = {
  '2_vdp': '/examples/van-der-pol/',
  '2_lotka': '/examples/lotka-volterra/',
  '2_pend': '/examples/damped-pendulum/',
  '2_duffing': '/examples/duffing-oscillator/',
  '2_saddle': '/examples/saddle-point/',
  '2_hopf': '/examples/hopf-bifurcation/',
  '2_center': '/examples/center-orbit/',
  '2_spiral_sink': '/examples/stable-spiral/',
  '3_lorenz': '/examples/lorenz-attractor-3d/',
  '3_lorenz_classic': '/examples/lorenz-attractor-3d/',
  '3_rossler': '/examples/rossler-attractor/',
  '3_rossler_classic': '/examples/rossler-attractor/',
};

export const FAQ_ITEMS = [
  {
    q: 'What is a phase portrait plot?',
    a: 'A phase portrait plot is a geometric picture of all trajectories of a dynamical system in state space. Each curve shows how variables such as position and velocity, or predator and prey populations, evolve over time without explicitly graphing time on an axis.',
  },
  {
    q: 'How do eigenvalues determine stability in a 2×2 linear system?',
    a: 'For X′ = AX, negative real parts produce asymptotically stable sinks (nodes or spirals), positive real parts produce unstable sources, opposite-sign real eigenvalues create an unstable saddle point, and purely imaginary eigenvalues yield a neutrally stable center with closed orbits.',
  },
  {
    q: 'How do nullclines help analyze nonlinear ODE systems?',
    a: 'The x-nullcline is where dx/dt = 0 (trajectories cross vertically) and the y-nullcline is where dy/dt = 0 (trajectories cross horizontally). Every point where both nullclines intersect is an equilibrium point of the system.',
  },
  {
    q: 'Which numerical method does PhaseLab use for trajectories?',
    a: 'PhaseLab integrates both linear and nonlinear differential equations forward and backward in time using adaptive-capped 4th-order Runge-Kutta (RK4), which provides accurate phase curves for stiff spirals, limit cycles, and 3D chaotic attractors like Lorenz and Rössler.',
  },
  {
    q: 'Can I plot custom nonlinear equations and 3D systems?',
    a: 'Yes. Switch to the Equations tab to enter custom expressions for dx/dt, dy/dt, and dz/dt using sin, cos, tan, exp, ln, sqrt, abs, pi, and powers (^), or use the Solution tab to graph parametric families X(t) with live c₁, c₂, c₃ sliders.',
  },
  {
    q: 'How does the Poincaré trace-determinant diagram work?',
    a: 'For any 2×2 matrix A, the trace Tr(A) and determinant det(A) uniquely classify the equilibrium at the origin. The parabola det = Tr²/4 separates real eigenvalues (nodes) from complex conjugate eigenvalues (spirals), while det < 0 always indicates a saddle point.',
  },
  {
    q: 'What is the difference between a phase portrait and a slope field?',
    a: 'A slope field plots dy/dx = f(x, y) for a single first-order differential equation with x on the horizontal axis and y on the vertical axis. A phase portrait plots an autonomous system of two or more coupled equations, showing how state variables evolve together parametrically in time with direction arrows.',
  },
  {
    q: 'How do you find equilibria and linearize a nonlinear system using the Jacobian matrix?',
    a: 'Set dx/dt = 0 and dy/dt = 0 to locate all equilibrium points (x*, y*). Then compute the Jacobian matrix J of partial derivatives at each equilibrium. By the Hartman–Grobman theorem, when J is hyperbolic (no eigenvalue has zero real part), the nonlinear flow near (x*, y*) matches the linear system X′ = J X.',
  },
  {
    q: 'What is a limit cycle and a Hopf bifurcation?',
    a: 'A limit cycle is an isolated closed trajectory in phase space that attracts or repels nearby orbits, as seen in the Van der Pol oscillator. A Hopf bifurcation occurs when a complex conjugate eigenvalue pair crosses the imaginary axis as a parameter varies, causing an equilibrium to switch stability and birth or absorb a limit cycle.',
  },
  {
    q: 'Can I view time-series graphs x(t) and y(t) alongside the phase portrait?',
    a: 'Yes. Switch the view toggle in the top-right corner of the graph from Phase to Time to inspect x(t), y(t), and (in 3D) z(t) against time t, synchronized with the playback scrubber and RK4 trajectory engine.',
  },
];

export function buildRobotsTxt(origin) {
  const safeOrigin = normalizeOrigin(origin) || 'http://localhost:3000';
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${safeOrigin}/sitemap.xml`,
    `Agentmap: ${safeOrigin}/.well-known/ard.json`,
    '',
  ].join('\n');
}

export function buildSitemapXml(origin, lastModIso, { includePresetsInSitemap = false } = {}) {
  const safeOrigin = normalizeOrigin(origin) || 'http://localhost:3000';
  const lastmod = /^\d{4}-\d{2}-\d{2}/.test(String(lastModIso || ''))
    ? String(lastModIso).slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const entries = [
    {
      loc: `${safeOrigin}/`,
      priority: '1.0',
      changefreq: 'weekly',
      image: {
        loc: `${safeOrigin}/og-image.png`,
        title: 'PhaseLab 2D and 3D Phase Portrait Plotter',
      },
    },
    ...STATIC_DOC_PAGES.map((doc) => ({
      loc: `${safeOrigin}${doc.path}`,
      priority: doc.priority,
      changefreq: doc.changefreq,
      image: null,
    })),
    ...(includePresetsInSitemap
      ? SEO_PRESET_PAGES.map((p) => ({
          loc: `${safeOrigin}/?preset=${encodeURIComponent(p.id)}`,
          priority: p.priority,
          changefreq: 'monthly',
          image: null,
        }))
      : []),
  ];

  const urlsXml = entries
    .map((entry) => {
      const imgBlock = entry.image
        ? [
            '    <image:image>',
            `      <image:loc>${escapeXml(entry.image.loc)}</image:loc>`,
            `      <image:title>${escapeXml(entry.image.title)}</image:title>`,
            '    </image:image>',
          ].join('\n')
        : '';
      return [
        '  <url>',
        `    <loc>${escapeXml(entry.loc)}</loc>`,
        `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
        `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`,
        `    <priority>${escapeXml(entry.priority)}</priority>`,
        imgBlock,
        '  </url>',
      ].filter(Boolean).join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    urlsXml,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildLlmsTxt(origin) {
  const safeOrigin = normalizeOrigin(origin) || 'http://localhost:3000';
  const docLines = STATIC_DOC_PAGES.map(
    (doc) => `- [${doc.title.replace(' — PhaseLab', '')}](${safeOrigin}${doc.path}): ${doc.description}`
  ).join('\n');
  const presetLines = SEO_PRESET_PAGES.map(
    (p) => `- [${p.title.replace(' — PhaseLab', '')}](${safeOrigin}/?preset=${p.id}): ${p.description}`
  ).join('\n');

  return [
    `# ${SITE_NAME}`,
    '',
    `> ${DEFAULT_DESCRIPTION}`,
    '',
    '## Core Capabilities',
    '- Interactive 2×2 and 3×3 linear ODE phase portrait plotting with exact eigenvalues, eigenvectors, Wronskian, generalized eigenbasis, and Poincaré (Tr, Det) stability diagram.',
    '- Custom nonlinear ODE system plotter with forward/backward RK4 integration, direction vector field, and marching-squares nullclines.',
    '- Synchronized Phase / Time view toggle to inspect both phase space trajectories and x(t), y(t), z(t) time-series curves.',
    '- Parametric solution family plotter X(t) with interactive c₁, c₂, c₃ integration constant sliders.',
    '- 3D phase space viewer with inertial orbit, plane projections (Iso, XY, XZ, YZ), and Lorenz/Rössler attractors.',
    '- High-DPI PNG export, shareable deep-link URLs, algebraic report copy, and local saved history.',
    '',
    '## Reference Topics Covered',
    '- 2×2 linear equilibrium classification table (nodes, saddles, spirals, centers, degenerate nodes, lines of equilibria).',
    '- Characteristic polynomial, discriminant, canonical general solutions X(t), and Abel Wronskian identity.',
    '- Nonlinear equilibrium analysis, Jacobian matrix linearization, Hartman–Grobman theorem, and limit cycles.',
    '- 4th-order Runge-Kutta (RK4) stage equations and 3D attractor classification (Shilnikov, Lorenz, Rössler).',
    '',
    '## Worked Examples & Guides',
    docLines,
    '',
    '## Direct Example Links',
    presetLines,
    '',
    '## Author & Links',
    '- Created by Sheikh Arrafi (SK.Arrafi): https://skrafi.dev',
    '- GitHub: https://github.com/sheikharrafi',
    '',
    `## Sitemap`,
    `- ${safeOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildWebManifest() {
  return {
    name: DEFAULT_TITLE,
    short_name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    background_color: '#f8f8f8',
    theme_color: '#2d7049',
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any maskable',
      },
    ],
  };
}

export function buildArdManifest(origin) {
  const safeOrigin = normalizeOrigin(origin) || 'http://localhost:3000';
  let host = 'localhost';
  try {
    host = new URL(safeOrigin).hostname;
  } catch {
    host = 'localhost';
  }

  return {
    specVersion: '1.0',
    host: {
      displayName: SITE_NAME,
      url: `${safeOrigin}/`,
    },
    entries: [
      {
        identifier: `urn:air:${host}:docs:llms-txt`,
        displayName: 'PhaseLab Documentation & Preset Index',
        description: DEFAULT_DESCRIPTION,
        type: 'text/markdown',
        url: `${safeOrigin}/llms.txt`,
        representativeQueries: [
          'plot a 2D phase portrait with vector field and nullclines',
          'analyze eigenvalues and stability of a 2x2 linear ODE system',
          'view x(t) and y(t) time series for a Van der Pol oscillator',
          'visualize the 3D Lorenz attractor and Rössler attractor in phase space',
          'calculate Jacobian linearization and Poincaré trace determinant diagram',
        ],
      },
    ],
  };
}

export function buildJsonLd(origin, lastModIso, canonicalUrl) {
  const safeOrigin = normalizeOrigin(origin) || 'http://localhost:3000';
  const dateModified = lastModIso || new Date().toISOString();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${safeOrigin}/#app`,
        name: SITE_NAME,
        alternateName: 'PhaseLab Phase Portrait Plotter',
        url: canonicalUrl || `${safeOrigin}/`,
        description: DEFAULT_DESCRIPTION,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'Mathematics & Dynamical Systems',
        educationalLevel: 'Undergraduate, Graduate, Engineering',
        operatingSystem: 'All',
        browserRequirements: 'Requires HTML5 Canvas and JavaScript',
        isAccessibleForFree: true,
        dateModified,
        author: {
          '@type': 'Person',
          name: 'Sheikh Arrafi',
          alternateName: 'SK.Arrafi',
          url: 'https://skrafi.dev',
          affiliation: {
            '@type': 'CollegeOrUniversity',
            name: 'University of Dhaka',
          },
          sameAs: [
            'https://skrafi.dev',
            'https://github.com/sheikharrafi',
          ],
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        teaches: [
          'Phase portraits and phase plane analysis',
          'Eigenvalues, eigenvectors, and linear stability',
          'Poincaré trace-determinant classification',
          'Nullclines, equilibria, and Jacobian linearization',
          'Runge-Kutta (RK4) numerical ODE integration',
          'Limit cycles, bifurcations, and 3D chaotic attractors',
        ],
        featureList: [
          '2D and 3D phase portrait plotter',
          'Phase space and x(t), y(t), z(t) time-series view toggle',
          'Direction vector field and slope field visualization',
          'Exact 2x2 and 3x3 eigenvalues, eigenvectors, and Wronskian',
          'Marching-squares nullclines (dx/dt = 0, dy/dt = 0)',
          '4th-order Runge-Kutta (RK4) trajectory integrator',
          'Poincaré trace-determinant stability plane',
          'Parametric solution family plotter with c1, c2, c3 sliders',
          'Nonlinear presets: Van der Pol, Lotka-Volterra, Damped Pendulum, Duffing, Hopf, Lorenz, Rössler',
          'High-DPI PNG export and shareable preset URLs',
        ],
        screenshot: `${safeOrigin}/og-image.png`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'PhaseLab',
            item: `${safeOrigin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Phase Portrait Plotter',
            item: canonicalUrl || `${safeOrigin}/`,
          },
        ],
      },
    ],
  };
}

/**
 * Safely serialize JSON-LD so `</script>` cannot break out of the tag.
 */
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * Inject request-aware canonical URL, OpenGraph metadata, optional Search Console
 * verification meta tag, and live JSON-LD into index.html template markers.
 */
export function injectSeoHead(html, { origin, presetId, lastModIso, googleSiteVerification } = {}) {
  const safeOrigin = normalizeOrigin(origin) || 'http://localhost:3000';
  const preset = presetId ? SEO_PRESET_PAGES.find((p) => p.id === presetId) : null;
  const title = preset ? preset.title : DEFAULT_TITLE;
  const description = preset ? preset.description : DEFAULT_DESCRIPTION;
  const mappedPath = preset && PRESET_CANONICAL_PATH[preset.id]
    ? PRESET_CANONICAL_PATH[preset.id]
    : '/';
  const canonicalUrl = `${safeOrigin}${mappedPath}`;
  const ogImage = `${safeOrigin}/og-image.png`;
  const jsonLd = buildJsonLd(safeOrigin, lastModIso, canonicalUrl);

  const verificationTag =
    googleSiteVerification && /^[A-Za-z0-9_-]{8,128}$/.test(String(googleSiteVerification).trim())
      ? `  <meta name="google-site-verification" content="${escapeHtml(String(googleSiteVerification).trim())}" />\n`
      : '';

  const block = [
    `  <title>${escapeHtml(title)}</title>`,
    `  <meta name="description" content="${escapeHtml(description)}" />`,
    `  <meta name="author" content="Sheikh Arrafi (SK.Arrafi)" />`,
    `  <meta name="keywords" content="phase portrait plot, phase portrait plotter, phase plane calculator, 2D phase portrait, 3D phase space viewer, vector field plotter, direction field generator, slope field calculator, ODE solver online, autonomous differential equations, eigenvalue stability calculator, eigenvector plot, Wronskian calculator, nullclines calculator, Jacobian linearization, Runge-Kutta RK4, time series ODE plot, limit cycle, Hopf bifurcation, Lorenz attractor 3D, Rössler attractor, Van der Pol oscillator, Lotka-Volterra predator prey, damped pendulum separatrix, Duffing oscillator, Poincaré trace determinant diagram, dynamical systems" />`,
    `  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `  <meta property="og:type" content="website" />`,
    `  <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `  <meta property="og:locale" content="en_US" />`,
    `  <meta property="og:title" content="${escapeHtml(title)}" />`,
    `  <meta property="og:description" content="${escapeHtml(description)}" />`,
    `  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `  <meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `  <meta property="og:image:width" content="1200" />`,
    `  <meta property="og:image:height" content="630" />`,
    `  <meta property="og:image:alt" content="PhaseLab interactive 2D phase portrait with trajectories, vector field, and nullclines" />`,
    `  <meta name="twitter:card" content="summary_large_image" />`,
    `  <meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `  <meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    `${verificationTag}  <script type="application/ld+json">${serializeJsonLd(jsonLd)}</script>`,
  ].join('\n');

  const markerRe = /<!--\s*SEO_META_START\s*-->[\s\S]*?<!--\s*SEO_META_END\s*-->/;
  if (markerRe.test(html)) {
    return html.replace(markerRe, `<!-- SEO_META_START -->\n${block}\n  <!-- SEO_META_END -->`);
  }
  return html.replace('</head>', `${block}\n</head>`);
}
