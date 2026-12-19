import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyze2x2,
  analyze3x3,
  compileSafeExpr,
  rk4Step,
  findPresetById,
} from '../public/math.js';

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
