import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyze2x2,
  analyze3x3,
  compileSafeExpr,
  rk4Step,
  rk45Step,
  computeSeparatrixSeeds2D,
  computePotential1D,
  PRESET_PARAMS,
  findPresetById,
  findEquilibria2D,
  findEquilibria1D,
  computeEulerTable,
} from '../public/math.js';
import {
  generateSvgExport,
  generateCsvExport,
  generatePythonExport,
  generateTikzExport,
  generateEmbedSnippet,
  generatePdfBytes,
  generateVectorPdfBytes,
  dataUrlToBytes,
} from '../public/exports.js';

test('analyze2x2 classifies stable node, source, saddle, spiral, and center accurately', () => {
  const sink = analyze2x2([-1, 0, 0, -2]);
  assert.equal(sink.stabilityClass, 'stable');
  assert.equal(sink.tr, -3);
  assert.equal(sink.det, 2);
  assert.equal(sink.rank, 2);
  assert.equal(sink.nullity, 0);

  const source = analyze2x2([2, 0, 0, 1]);
  assert.equal(source.stabilityClass, 'unstable');
  assert.equal(source.det, 2);

  const saddle = analyze2x2([1, 2, 2, 1]);
  assert.equal(saddle.stabilityClass, 'unstable');
  assert.ok(saddle.det < 0);
  assert.match(saddle.stabilityText, /Saddle/i);

  const spiral = analyze2x2([-0.4, -2, 2, -0.4]);
  assert.equal(spiral.stabilityClass, 'stable');
  assert.match(spiral.stabilityText, /spiral/i);

  const center = analyze2x2([0, -2, 2, 0]);
  assert.equal(center.stabilityClass, 'neutral');
  assert.match(center.stabilityText, /Center/i);

  const zero = analyze2x2([0, 0, 0, 0]);
  assert.equal(zero.rank, 0);
  assert.equal(zero.nullity, 2);
});

test('analyze3x3 computes trace, determinant, and stability class for real and complex systems', () => {
  const sink = analyze3x3([-1, 0, 0, 0, -2, 0, 0, 0, -3]);
  assert.equal(sink.tr, -6);
  assert.equal(sink.det, -6);
  assert.equal(sink.stabilityClass, 'stable');
  assert.equal(sink.rank, 3);

  const shilnikov = analyze3x3([-0.3, -2.4, 0, 2.4, -0.3, 0, 0, 0, 0.9]);
  assert.equal(shilnikov.stabilityClass, 'unstable');
  assert.match(shilnikov.stabilityText, /spiral saddle/i);
});

test('rk4Step matches exact exponential decay x(t) = exp(-t)', () => {
  const evalDecay = (x, y, z) => ({ dx: -x, dy: -2 * y, dz: 0 });
  let p = { x: 1, y: 1, z: 0 };
  const h = 0.05;
  for (let i = 0; i < 20; i++) {
    p = rk4Step(evalDecay, p.x, p.y, p.z, h);
  }
  assert.ok(Math.abs(p.x - Math.exp(-1)) < 1e-6);
  assert.ok(Math.abs(p.y - Math.exp(-2)) < 1e-5);
});

test('compileSafeExpr parses math safely without eval and rejects unsafe inputs', () => {
  const fn = compileSafeExpr('2x - y^2 + sin(0)', ['x', 'y', 't']);
  assert.equal(fn(3, 2, 0), 2);

  // Unary minus binds looser than ^: -x^2 === -(x^2)
  assert.equal(compileSafeExpr('-x^2', ['x', 'y', 't'])(3, 0, 0), -9);
  // Right-associative power: 2^3^2 === 512
  assert.equal(compileSafeExpr('2^3^2', ['x', 'y', 't'])(0, 0, 0), 512);
  // Implicit multiplication & compact products
  assert.equal(compileSafeExpr('2(x+1) + xy', ['x', 'y', 't'])(2, 5, 0), 16);
  // Constants & functions
  assert.ok(Math.abs(compileSafeExpr('ln(e) + cos(pi)', ['x', 'y', 't'])(0, 0, 0) - 0) < 1e-12);
  // Scientific notation & parametric constants
  assert.equal(compileSafeExpr('1e-2*c1*exp(0)', ['c1', 'c2', 'c3', 't'])(50, 0, 0, 0), 0.5);

  // Reject unsafe identifiers, syntax injection, excessive length & nesting
  assert.throws(() => compileSafeExpr('window.location', ['x', 'y', 't']));
  assert.throws(() => compileSafeExpr('process.exit(1)', ['x', 'y', 't']));
  assert.throws(() => compileSafeExpr('constructor', ['x', 'y', 't']));
  assert.throws(() => compileSafeExpr('alert(1)', ['x', 'y', 't']));
  assert.throws(() => compileSafeExpr('x;y', ['x', 'y', 't']));
  assert.throws(() => compileSafeExpr('x'.repeat(250), ['x', 'y', 't']));
  assert.throws(() => compileSafeExpr('('.repeat(40) + 'x' + ')'.repeat(40), ['x', 'y', 't']));
  assert.throws(() => compileSafeExpr('   ', ['x', 'y', 't']));
});

test('all preset equation and solution expressions compile cleanly', () => {
  const eqVdp = findPresetById('2_vdp').preset.eq;
  assert.equal(compileSafeExpr(eqVdp.dy, ['x', 'y', 't'])(0, 1, 0), 1.2);
  const eqLotka = findPresetById('2_lotka').preset.eq;
  assert.ok(Number.isFinite(compileSafeExpr(eqLotka.dx, ['x', 'y', 't'])(2, 1, 0)));
  const eqLorenz = findPresetById('3_lorenz').preset.eq;
  assert.ok(Number.isFinite(compileSafeExpr(eqLorenz.dz, ['x', 'y', 'z', 't'])(1, 2, 3, 0)));
  const solHelix = findPresetById('3_sol_helix').preset.sol;
  assert.ok(Number.isFinite(compileSafeExpr(solHelix.x, ['c1', 'c2', 'c3', 't'])(2, 1, 2, 0.5)));
});

test('findPresetById locates classic 2D and 3D presets', () => {
  assert.equal(findPresetById('2_lotka')?.dim, 2);
  assert.equal(findPresetById('3_rossler')?.dim, 3);
  assert.equal(findPresetById('nonexistent'), null);
});

test('findEquilibria2D matches worked math for Van der Pol, Lotka-Volterra, center, and pendulum', () => {
  const evalPreset = (id) => {
    const eq = findPresetById(id).preset.eq;
    const fx = compileSafeExpr(eq.dx, ['x', 'y', 't']);
    const fy = compileSafeExpr(eq.dy, ['x', 'y', 't']);
    return (x, y) => ({ dx: fx(x, y, 0), dy: fy(x, y, 0) });
  };

  // Van der Pol: unique unstable spiral at (0, 0) with λ = 0.6 ± 0.8i
  const vdpEqs = findEquilibria2D(evalPreset('2_vdp'), { xMin: -4, xMax: 4, yMin: -4, yMax: 4 });
  assert.equal(vdpEqs.length, 1);
  assert.ok(Math.abs(vdpEqs[0].x) < 1e-6 && Math.abs(vdpEqs[0].y) < 1e-6);
  assert.equal(vdpEqs[0].typeKey, 'spiral_source');
  assert.ok(Math.abs(vdpEqs[0].eigenvalues[0].re - 0.6) < 1e-4);
  assert.ok(Math.abs(Math.abs(vdpEqs[0].eigenvalues[0].im) - 0.8) < 1e-4);
  assert.equal(vdpEqs[0].isNonHyperbolic, false);

  // Lotka-Volterra: (0,0) saddle + (5/3, 7/4) center WITH non-hyperbolic warning
  const lvEqs = findEquilibria2D(evalPreset('2_lotka'), { xMin: -1, xMax: 5, yMin: -1, yMax: 5 });
  assert.equal(lvEqs.length, 2);
  const coex = lvEqs.find((e) => e.x > 1);
  assert.ok(coex);
  assert.ok(Math.abs(coex.x - 5 / 3) < 1e-4);
  assert.ok(Math.abs(coex.y - 7 / 4) < 1e-4);
  assert.equal(coex.typeKey, 'center');
  assert.equal(coex.isNonHyperbolic, true);
  assert.ok(coex.warning.length > 10);

  // Pure nonlinear-mode center (-y, x) flags non-hyperbolic caution
  const centerEqs = findEquilibria2D((x, y) => ({ dx: -y, dy: x }), { xMin: -3, xMax: 3, yMin: -3, yMax: 3 });
  assert.equal(centerEqs.length, 1);
  assert.equal(centerEqs[0].typeKey, 'center');
  assert.equal(centerEqs[0].isNonHyperbolic, true);

  // Damped pendulum: (0, 0) stable spiral, (±π, 0) saddles
  const pendEqs = findEquilibria2D(evalPreset('2_pend'), { xMin: -4.5, xMax: 4.5, yMin: -3, yMax: 3 });
  const origin = pendEqs.find((e) => Math.abs(e.x) < 0.2);
  const posPi = pendEqs.find((e) => Math.abs(e.x - Math.PI) < 0.2);
  assert.ok(origin && origin.typeKey === 'spiral_sink');
  assert.ok(posPi && posPi.typeKey === 'saddle');
});

test('findEquilibria1D detects stable, unstable, and semi-stable tangent roots', () => {
  const logistic = findEquilibria1D(compileSafeExpr('x*(2-x)', ['x']), -1, 4);
  assert.equal(logistic.length, 2);
  assert.equal(logistic[0].kind, 'unstable');
  assert.equal(logistic[1].kind, 'stable');

  const tangent = findEquilibria1D(compileSafeExpr('x^2', ['x']), -3, 3);
  assert.equal(tangent.length, 1);
  assert.ok(Math.abs(tangent[0].x) < 1e-4);
  assert.equal(tangent[0].kind, 'semistable');
});

test('computeEulerTable matches hand-calculated AP Calculus steps for dy/dx = x + y', () => {
  const rows = computeEulerTable(compileSafeExpr('x+y', ['x', 'y']), 0, 1, 0.2, 5);
  assert.equal(rows.length, 6);
  assert.ok(Math.abs(rows[0].y - 1.0) < 1e-9);
  assert.ok(Math.abs(rows[1].y - 1.2) < 1e-9);
  assert.ok(Math.abs(rows[2].y - 1.48) < 1e-9);
  assert.ok(Math.abs(rows[5].y - 2.97664) < 1e-5);
});

test('exporters emit valid SVG, CSV, Python, TikZ, and iframe embed snippets', () => {
  const pts = [{ t: 0, x: 1, y: 2 }, { t: 0.1, x: 1.1, y: 1.9 }];
  const svg = generateSvgExport({
    title: 'Test <VdP>',
    subtitle: 'x′=y',
    trajectories: [{ points: pts, isUser: true }],
    equilibria: [{ x: 0, y: 0, typeKey: 'spiral_source' }],
  });
  assert.match(svg, /^<\?xml version="1\.0"/);
  assert.ok(svg.includes('Test &lt;VdP&gt;'), 'SVG must escape XML entities');
  assert.ok(svg.includes('<path d="M'));

  const csvEuler = generateCsvExport({
    mode: 'slope',
    eulerRows: [{ step: 0, x: 0, y: 1, slope: 1, dy: 0.2 }],
  });
  assert.match(csvEuler, /^step,x,y,dy_dx,delta_y\n0,0,1,1,0\.2/);

  const py = generatePythonExport({ mode: 'equations', dim: 2, eq2: { dx: 'y', dy: 'sin(x) - y^2' } });
  assert.ok(py.includes('np.sin(x)'));
  assert.ok(py.includes('y**2'));
  assert.ok(py.includes('plt.streamplot'));

  const tikz = generateTikzExport({ title: 'VdP_test', trajectories: [{ points: pts, isUser: false }] });
  assert.ok(tikz.includes('\\begin{tikzpicture}'));
  assert.ok(tikz.includes('VdP\\_test'));
  assert.ok(tikz.includes('\\addplot'));

  const embed = generateEmbedSnippet({ query: 'preset=2_vdp', width: '100%', height: 480 });
  assert.ok(embed.includes('https://phaselab.skrafi.dev/?embed=1&preset=2_vdp'));
  assert.ok(embed.includes('height="480"'));
});

test('rk45Step matches exact exponential decay with high accuracy and tiny error estimate', () => {
  const evalDecay = (x, y) => ({ dx: -x, dy: -2 * y, dz: 0 });
  let p = { x: 1, y: 1, z: 0 };
  const h = 0.05;
  let maxErr = 0;
  for (let i = 0; i < 20; i++) {
    const step = rk45Step(evalDecay, p.x, p.y, p.z, h);
    maxErr = Math.max(maxErr, step.err);
    p = step;
  }
  assert.ok(Math.abs(p.x - Math.exp(-1)) < 1e-8, `Expected x near e^-1, got ${p.x}`);
  assert.ok(Math.abs(p.y - Math.exp(-2)) < 1e-7, `Expected y near e^-2, got ${p.y}`);
  assert.ok(maxErr < 1e-6, `Expected tiny Dormand-Prince error estimate, got ${maxErr}`);
});

test('computeSeparatrixSeeds2D emits 4 manifold seeds for a 2D saddle equilibrium', () => {
  const saddle = analyze2x2([1, 2, 2, 1]);
  const seeds = computeSeparatrixSeeds2D(
    [{ x: 0, y: 0, det: saddle.det, typeKey: 'saddle', eigenLines: saddle.eigenLines }],
    0.05
  );
  assert.equal(seeds.length, 4);
  const unstableCount = seeds.filter((s) => s.kind === 'unstable').length;
  const stableCount = seeds.filter((s) => s.kind === 'stable').length;
  assert.equal(unstableCount, 2);
  assert.equal(stableCount, 2);
  for (const s of seeds) {
    assert.ok(Math.abs(Math.hypot(s.x, s.y) - 0.05) < 1e-6);
  }
});

test('computePotential1D integrates V(x) = -integral f(x) dx with valley minimum at x = 0 for f(x) = -x', () => {
  const pot = computePotential1D((x) => -x, -2, 2, 200);
  assert.ok(pot.length >= 200);
  let minPt = pot[0];
  for (const pt of pot) {
    if (pt.v < minPt.v) minPt = pt;
  }
  assert.ok(Math.abs(minPt.x) < 0.05, `Expected minimum near x=0, got ${minPt.x}`);
  const endPt = pot[pot.length - 1];
  assert.ok(Math.abs(endPt.v - 2.0) < 0.05, `Expected V(2) ≈ 2, got ${endPt.v}`);
});

test('generatePdfBytes emits valid PDF 1.4 with embedded JPEG stream length and footer', () => {
  const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]);
  const bytes = generatePdfBytes({
    title: 'Van der Pol (μ = 1.2)',
    subtitle: "x' = y, y' = 1.2*(1-x^2)*y - x",
    metaLines: ['Solver: RK4 | Mode: 2D'],
    jpegBytes: fakeJpeg,
    imgWidth: 1200,
    imgHeight: 720,
  });
  const txt = new TextDecoder('latin1').decode(bytes);
  assert.ok(txt.startsWith('%PDF-1.4\n'), 'PDF must start with %PDF-1.4 header');
  assert.ok(txt.includes('/Filter /DCTDecode /Length 12'), 'PDF must embed JPEG byte length');
  assert.ok(txt.includes('Van der Pol \\(mu = 1.2\\)'), 'PDF must escape parens and transliterate Greek mu safely');
  assert.ok(txt.includes('Generated with PhaseLab'), 'PDF must include PhaseLab footer');
  assert.ok(txt.trimEnd().endsWith('%%EOF'), 'PDF must terminate with %%EOF');

  const decoded = dataUrlToBytes('data:image/jpeg;base64,/9j/2Q==');
  assert.deepEqual(Array.from(decoded), [0xff, 0xd8, 0xff, 0xd9]);
});

test('PRESET_PARAMS builders compile cleanly and Classic Lorenz/Rössler presets exist', () => {
  for (const [presetId, cfg] of Object.entries(PRESET_PARAMS)) {
    const defaults = {};
    for (const p of cfg.params) defaults[p.key] = p.value;
    const eq = cfg.build(defaults);
    const vars = cfg.dim === 3 ? ['x', 'y', 'z'] : ['x', 'y'];
    const fx = compileSafeExpr(eq.dx, vars);
    const fy = compileSafeExpr(eq.dy, vars);
    assert.ok(Number.isFinite(fx(1, 1, 1)), `${presetId} dx finite`);
    assert.ok(Number.isFinite(fy(1, 1, 1)), `${presetId} dy finite`);
    if (cfg.dim === 3) {
      const fz = compileSafeExpr(eq.dz, vars);
      assert.ok(Number.isFinite(fz(1, 1, 1)), `${presetId} dz finite`);
    }
  }
  const lorenz = findPresetById('3_lorenz_classic');
  assert.ok(lorenz && lorenz.dim === 3);
  const rossler = findPresetById('3_rossler_classic');
  assert.ok(rossler && rossler.dim === 3);
});

test('generateVectorPdfBytes emits true vector PDF with paths and no raster image', () => {
  const bytes = generateVectorPdfBytes({
    title: 'Stable spiral',
    subtitle: "x' = -0.4x - 2y",
    metaLines: ['Solver: RK45 | Mode: 2D'],
    bounds: { xMin: -5, xMax: 5, yMin: -4, yMax: 4 },
    fieldSegments: [{ x1: -1, y1: 0, x2: 1, y2: 0 }],
    nullclineSegments: [{ x1: -5, y1: 1, x2: 5, y2: 1, axis: 'x' }],
    trajectories: [{ points: [{ x: 3, y: 0 }, { x: 0, y: 3 }, { x: -2, y: 0 }], isUser: true }],
    equilibria: [{ x: 0, y: 0, typeKey: 'spiral_sink' }],
  });
  const txt = new TextDecoder('latin1').decode(bytes);
  assert.ok(txt.startsWith('%PDF-1.4\n'));
  assert.ok(!txt.includes('/Subtype /Image'), 'vector PDF must not embed a raster image');
  assert.ok(!txt.includes('/DCTDecode'));
  assert.ok(txt.includes(' m ') && txt.includes(' l ') && txt.includes(' S'), 'must draw vector paths');
  assert.ok(txt.includes('vector PDF'));
  assert.ok(txt.trimEnd().endsWith('%%EOF'));
  // phase-line variant
  const pl = generateVectorPdfBytes({
    title: 'Phase line',
    bounds: { xMin: -2, xMax: 2, yMin: -1, yMax: 1 },
    phaseLine: { xMin: -2, xMax: 2, curvePts: [{ x: -2, y: -1 }, { x: 0, y: 0 }, { x: 2, y: 1 }], roots: [{ x: 0, kind: 'stable' }] },
  });
  assert.ok(new TextDecoder('latin1').decode(pl).trimEnd().endsWith('%%EOF'));
});
