/**
 * PhaseLab pure mathematical engine.
 * Zero DOM dependencies — imported directly by both the browser app and node:test suite.
 */

export const PRESETS = {
  2: [
    // Linear systems
    { id: '2_sink', group: 'Linear Systems', name: 'Stable Node (Sink): [-1, 0; 0, -2]', mode: 'matrix', mat: [-1, 0, 0, -2] },
    { id: '2_tilted_sink', group: 'Linear Systems', name: 'Tilted Stable Node: [-2, 1; 1, -2]', mode: 'matrix', mat: [-2, 1, 1, -2] },
    { id: '2_source', group: 'Linear Systems', name: 'Unstable Node (Source): [2, 0; 0, 1]', mode: 'matrix', mat: [2, 0, 0, 1] },
    { id: '2_saddle', group: 'Linear Systems', name: 'Saddle Point: [1, 2; 2, 1]', mode: 'matrix', mat: [1, 2, 2, 1] },
    { id: '2_spiral_sink', group: 'Linear Systems', name: 'Stable Spiral: [-0.4, -2; 2, -0.4]', mode: 'matrix', mat: [-0.4, -2, 2, -0.4] },
    { id: '2_spiral_src', group: 'Linear Systems', name: 'Unstable Spiral: [0.3, -2; 2, 0.3]', mode: 'matrix', mat: [0.3, -2, 2, 0.3] },
    { id: '2_center', group: 'Linear Systems', name: 'Center (Closed Orbits): [0, -2; 2, 0]', mode: 'matrix', mat: [0, -2, 2, 0] },
    { id: '2_star', group: 'Linear Systems', name: 'Star / Proper Node: [-1.5, 0; 0, -1.5]', mode: 'matrix', mat: [-1.5, 0, 0, -1.5] },
    { id: '2_degen', group: 'Linear Systems', name: 'Degenerate Node: [-1, 1; 0, -1]', mode: 'matrix', mat: [-1, 1, 0, -1] },
    { id: '2_line', group: 'Linear Systems', name: 'Line of Equilibria: [-1, 2; 0, 0]', mode: 'matrix', mat: [-1, 2, 0, 0] },
    // Nonlinear ODEs
    { id: '2_vdp', group: 'Nonlinear ODEs', name: 'Van der Pol Oscillator', mode: 'equations', eq: { dx: 'y', dy: '1.2*(1 - x^2)*y - x' } },
    { id: '2_lotka', group: 'Nonlinear ODEs', name: 'Lotka–Volterra Predator-Prey', mode: 'equations', eq: { dx: 'x*(1.4 - 0.8*y)', dy: 'y*(0.6*x - 1.0)' } },
    { id: '2_pend', group: 'Nonlinear ODEs', name: 'Damped Pendulum', mode: 'equations', eq: { dx: 'y', dy: '-sin(x) - 0.35*y' } },
    { id: '2_duffing', group: 'Nonlinear ODEs', name: 'Duffing Oscillator (Double Well)', mode: 'equations', eq: { dx: 'y', dy: 'x - 0.45*x^3 - 0.25*y' } },
    { id: '2_hopf', group: 'Nonlinear ODEs', name: 'Hopf Limit Cycle', mode: 'equations', eq: { dx: '0.8*x - y - 0.25*x*(x^2 + y^2)', dy: 'x + 0.8*y - 0.25*y*(x^2 + y^2)' } },
    // Parametric solutions
    { id: '2_sol_sink', group: 'Parametric Solutions', name: 'Exponential Sink (c₁e⁻ᵗ, c₂e⁻²ᵗ)', mode: 'solution', sol: { x: 'c1*exp(-t)', y: 'c2*exp(-2*t)' }, c: { c1: 2.2, c2: 2.8 } },
    { id: '2_sol_spiral', group: 'Parametric Solutions', name: 'Damped Spiral Family', mode: 'solution', sol: { x: 'exp(-0.25*t)*(c1*cos(2*t) - c2*sin(2*t))', y: 'exp(-0.25*t)*(c1*sin(2*t) + c2*cos(2*t))' }, c: { c1: 2.5, c2: 0.5 } },
    { id: '2_sol_ellipse', group: 'Parametric Solutions', name: 'Harmonic Elliptic Orbit', mode: 'solution', sol: { x: 'c1*cos(1.5*t)', y: 'c2*sin(1.5*t)' }, c: { c1: 2.8, c2: 1.6 } },
  ],
  3: [
    // Linear 3D systems
    { id: '3_sink', group: 'Linear Systems', name: '3D Stable Sink: diag(-1, -2, -3)', mode: 'matrix', mat: [-1, 0, 0, 0, -2, 0, 0, 0, -3] },
    { id: '3_saddle1', group: 'Linear Systems', name: '3D Saddle (Index 1): diag(1.4, -1.5, -2.5)', mode: 'matrix', mat: [1.4, 0, 0, 0, -1.5, 0, 0, 0, -2.5] },
    { id: '3_spiral_sink', group: 'Linear Systems', name: 'Spiral Sink + Axial Decay', mode: 'matrix', mat: [-0.35, -2.2, 0, 2.2, -0.35, 0, 0, 0, -1.2] },
    { id: '3_shilnikov', group: 'Linear Systems', name: 'Spiral Saddle (Shilnikov Type)', mode: 'matrix', mat: [-0.3, -2.4, 0, 2.4, -0.3, 0, 0, 0, 0.9] },
    { id: '3_source', group: 'Linear Systems', name: '3D Unstable Source: diag(0.8, 1.3, 1.9)', mode: 'matrix', mat: [0.8, 0, 0, 0, 1.3, 0, 0, 0, 1.9] },
    // Nonlinear 3D attractors
    { id: '3_lorenz_classic', group: 'Nonlinear Attractors', name: 'Lorenz Butterfly (Classic: 10, 28, 8/3)', mode: 'equations', eq: { dx: '10*(y - x)', dy: 'x*(28 - z) - y', dz: 'x*y - (8/3)*z' } },
    { id: '3_lorenz', group: 'Nonlinear Attractors', name: 'Lorenz Attractor (Scaled)', mode: 'equations', eq: { dx: '2.5*(y - x)', dy: 'x*(7 - 2.5*z) - y', dz: '2.5*x*y - 0.8*z' } },
    { id: '3_rossler_classic', group: 'Nonlinear Attractors', name: 'Rössler Attractor (Classic: c = 5.7)', mode: 'equations', eq: { dx: '-(y + z)', dy: 'x + 0.2*y', dz: '0.2 + z*(x - 5.7)' } },
    { id: '3_rossler', group: 'Nonlinear Attractors', name: 'Rössler Attractor (Scaled)', mode: 'equations', eq: { dx: '-(y + z)', dy: 'x + 0.2*y', dz: '0.2 + z*(x - 2.2)' } },
    // Parametric 3D solutions
    { id: '3_sol_helix', group: 'Parametric Solutions', name: '3D Damped Helix', mode: 'solution', sol: { x: 'c1*exp(-0.25*t)*cos(2.5*t)', y: 'c1*exp(-0.25*t)*sin(2.5*t)', z: 'c3*exp(-0.6*t)' }, c: { c1: 2.6, c2: 1.0, c3: 2.8 } },
  ],
};

/**
 * Interactive bifurcation / parameter sliders for classic nonlinear presets.
 * Changing a slider rebuilds dx/dt, dy/dt, (dz/dt) expressions cleanly.
 */
export const PRESET_PARAMS = {
  '2_vdp': {
    dim: 2,
    params: [{ key: 'mu', label: 'μ', min: 0, max: 4, step: 0.1, value: 1.2 }],
    build: (p) => ({
      dx: 'y',
      dy: `${fmt(p.mu, 2)}*(1 - x^2)*y - x`,
    }),
  },
  '2_hopf': {
    dim: 2,
    params: [
      { key: 'mu', label: 'μ', min: -1, max: 2, step: 0.1, value: 0.8 },
      { key: 'c', label: 'α', min: 0.1, max: 1, step: 0.05, value: 0.25 },
    ],
    build: (p) => ({
      dx: `${fmt(p.mu, 2)}*x - y - ${fmt(p.c, 2)}*x*(x^2 + y^2)`,
      dy: `x + ${fmt(p.mu, 2)}*y - ${fmt(p.c, 2)}*y*(x^2 + y^2)`,
    }),
  },
  '2_lotka': {
    dim: 2,
    params: [
      { key: 'alpha', label: 'α', min: 0.4, max: 2.6, step: 0.1, value: 1.4 },
      { key: 'beta', label: 'β', min: 0.2, max: 1.6, step: 0.1, value: 0.8 },
      { key: 'gamma', label: 'γ', min: 0.2, max: 1.6, step: 0.1, value: 0.6 },
      { key: 'delta', label: 'δ', min: 0.4, max: 2.2, step: 0.1, value: 1.0 },
    ],
    build: (p) => ({
      dx: `x*(${fmt(p.alpha, 2)} - ${fmt(p.beta, 2)}*y)`,
      dy: `y*(${fmt(p.gamma, 2)}*x - ${fmt(p.delta, 2)})`,
    }),
  },
  '2_pend': {
    dim: 2,
    params: [{ key: 'b', label: 'b', min: 0, max: 1.5, step: 0.05, value: 0.35 }],
    build: (p) => ({
      dx: 'y',
      dy: `-sin(x) - ${fmt(p.b, 2)}*y`,
    }),
  },
  '2_duffing': {
    dim: 2,
    params: [
      { key: 'beta', label: 'β', min: 0.1, max: 1.0, step: 0.05, value: 0.45 },
      { key: 'delta', label: 'δ', min: 0, max: 1.0, step: 0.05, value: 0.25 },
    ],
    build: (p) => ({
      dx: 'y',
      dy: `x - ${fmt(p.beta, 2)}*x^3 - ${fmt(p.delta, 2)}*y`,
    }),
  },
  '3_lorenz_classic': {
    dim: 3,
    params: [
      { key: 'sigma', label: 'σ', min: 1, max: 20, step: 0.5, value: 10 },
      { key: 'rho', label: 'ρ', min: 0.5, max: 35, step: 0.5, value: 28 },
    ],
    build: (p) => ({
      dx: `${fmt(p.sigma, 2)}*(y - x)`,
      dy: `x*(${fmt(p.rho, 2)} - z) - y`,
      dz: 'x*y - (8/3)*z',
    }),
  },
  '3_rossler_classic': {
    dim: 3,
    params: [
      { key: 'c', label: 'c', min: 1.5, max: 7.0, step: 0.1, value: 5.7 },
    ],
    build: (p) => ({
      dx: '-(y + z)',
      dy: 'x + 0.2*y',
      dz: `0.2 + z*(x - ${fmt(p.c, 2)})`,
    }),
  },
};

export function findPresetById(id) {
  for (const dim of [2, 3]) {
    const found = PRESETS[dim].find((p) => p.id === id);
    if (found) return { dim, preset: found };
  }
  return null;
}

export function fmt(n, d = 3) {
  if (!Number.isFinite(n) || Math.abs(n) < 1e-8) return '0';
  const r = Number(n.toFixed(d));
  return Object.is(r, -0) ? '0' : String(r);
}

export function fmtSigned(n, d = 3) {
  const v = Number(n.toFixed(d));
  if (Math.abs(v) < 1e-8) return '+ 0';
  return v >= 0 ? `+ ${fmt(v, d)}` : `- ${fmt(Math.abs(v), d)}`;
}

export function fmtComplex(re, im, d = 3) {
  if (Math.abs(im) < 1e-7) return fmt(re, d);
  if (Math.abs(re) < 1e-7) return `${fmt(im, d)}i`;
  return `${fmt(re, d)} ${im >= 0 ? '+' : '-'} ${fmt(Math.abs(im), d)}i`;
}

export function vecStr(v) {
  return `(${v.map((x) => fmt(x, 3)).join(', ')})ᵀ`;
}

const MATH_FUNCS = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  exp: Math.exp,
  log: Math.log,
  ln: Math.log,
  sqrt: Math.sqrt,
  abs: Math.abs,
};

const MATH_CONSTS = {
  pi: Math.PI,
  e: Math.E,
};

/**
 * Pure zero-eval math expression compiler using a tokenizer + recursive-descent parser.
 * Rejects unknown names, unsafe symbols, deeply nested expressions, and runaway lengths.
 */
export function compileSafeExpr(raw, allowedVars) {
  if (!raw || typeof raw !== 'string' || !raw.trim()) {
    throw new Error('Enter an expression');
  }
  if (raw.length > 240) {
    throw new Error('Expression is too long');
  }

  const s = raw.trim().toLowerCase();
  if (/[^0-9a-z+\-*/^().,\s]/.test(s)) {
    throw new Error('Unsupported symbol in expression');
  }

  const varIndex = new Map();
  allowedVars.forEach((v, idx) => varIndex.set(String(v).toLowerCase(), idx));

  // 1. Tokenize
  const rawTokens = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let start = i;
      let dots = 0;
      while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
        if (s[i] === '.') dots++;
        i++;
      }
      if (dots > 1) throw new Error('Invalid number');
      // Scientific notation e.g. 1e-3
      if (i < s.length && s[i] === 'e' && (s[i + 1] === '+' || s[i + 1] === '-' || (s[i + 1] >= '0' && s[i + 1] <= '9'))) {
        i++;
        if (s[i] === '+' || s[i] === '-') i++;
        let digits = 0;
        while (i < s.length && s[i] >= '0' && s[i] <= '9') {
          digits++;
          i++;
        }
        if (digits === 0) throw new Error('Invalid exponent');
      }
      const val = Number(s.slice(start, i));
      if (!Number.isFinite(val)) throw new Error('Invalid number');
      rawTokens.push({ type: 'num', value: val });
      continue;
    }
    if (ch >= 'a' && ch <= 'z') {
      let start = i;
      while (i < s.length && ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= '0' && s[i] <= '9'))) {
        i++;
      }
      const name = s.slice(start, i);
      if (Object.prototype.hasOwnProperty.call(MATH_FUNCS, name)) {
        rawTokens.push({ type: 'fn', value: name });
      } else if (Object.prototype.hasOwnProperty.call(MATH_CONSTS, name)) {
        rawTokens.push({ type: 'num', value: MATH_CONSTS[name] });
      } else if (varIndex.has(name)) {
        rawTokens.push({ type: 'var', value: varIndex.get(name), name });
      } else if (name.length > 1 && [...name].every((c) => varIndex.has(c))) {
        // Support compact implicit products like "xy" or "xt"
        for (const c of name) {
          rawTokens.push({ type: 'var', value: varIndex.get(c), name: c });
        }
      } else {
        throw new Error(`Unknown name "${name}"`);
      }
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^' || ch === '(' || ch === ')') {
      rawTokens.push({ type: ch, value: ch });
      i++;
      continue;
    }
    if (ch === ',') {
      throw new Error('Unexpected comma');
    }
    throw new Error(`Unexpected symbol "${ch}"`);
  }

  if (rawTokens.length === 0) throw new Error('Enter an expression');
  if (rawTokens.length > 160) throw new Error('Expression is too complex');

  // 2. Insert implicit multiplication tokens (e.g. 2x -> 2*x, )x -> )*x, x( -> x*(), num fn -> num * fn)
  const tokens = [];
  for (let k = 0; k < rawTokens.length; k++) {
    const cur = rawTokens[k];
    if (k > 0) {
      const prev = rawTokens[k - 1];
      const prevEndsValue = prev.type === 'num' || prev.type === 'var' || prev.type === ')';
      const curStartsValue = cur.type === 'num' || cur.type === 'var' || cur.type === 'fn' || cur.type === '(';
      if (prevEndsValue && curStartsValue) {
        tokens.push({ type: '*', value: '*' });
      }
    }
    tokens.push(cur);
  }

  // 3. Recursive-descent parser compiling directly to closures (no eval / no Function)
  let pos = 0;
  let depth = 0;
  const MAX_DEPTH = 32;

  const peek = () => tokens[pos] || null;
  const next = () => tokens[pos++] || null;

  function parseExpr() {
    let left = parseTerm();
    while (peek() && (peek().type === '+' || peek().type === '-')) {
      const op = next().type;
      const right = parseTerm();
      const l = left;
      const r = right;
      left = op === '+' ? (args) => l(args) + r(args) : (args) => l(args) - r(args);
    }
    return left;
  }

  function parseTerm() {
    let left = parseUnary();
    while (peek() && (peek().type === '*' || peek().type === '/')) {
      const op = next().type;
      const right = parseUnary();
      const l = left;
      const r = right;
      left = op === '*' ? (args) => l(args) * r(args) : (args) => l(args) / r(args);
    }
    return left;
  }

  function parseUnary() {
    const tok = peek();
    if (tok && tok.type === '+') {
      next();
      return parseUnary();
    }
    if (tok && tok.type === '-') {
      next();
      const operand = parseUnary();
      return (args) => -operand(args);
    }
    return parsePower();
  }

  function parsePower() {
    const base = parsePrimary();
    if (peek() && peek().type === '^') {
      next();
      const exponent = parseUnary(); // right-associative; allows x^-2 and -x^2 -> -(x^2)
      return (args) => Math.pow(base(args), exponent(args));
    }
    return base;
  }

  function parsePrimary() {
    if (++depth > MAX_DEPTH) throw new Error('Expression nesting is too deep');
    try {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end of expression');

      if (tok.type === 'num') {
        next();
        const v = tok.value;
        return () => v;
      }
      if (tok.type === 'var') {
        next();
        const idx = tok.value;
        return (args) => args[idx];
      }
      if (tok.type === 'fn') {
        next();
        const fn = MATH_FUNCS[tok.value];
        if (!peek() || peek().type !== '(') {
          throw new Error(`Expected "(" after ${tok.value}`);
        }
        next();
        const argNode = parseExpr();
        if (!peek() || peek().type !== ')') {
          throw new Error(`Missing ")" after ${tok.value}(`);
        }
        next();
        return (args) => fn(argNode(args));
      }
      if (tok.type === '(') {
        next();
        const inner = parseExpr();
        if (!peek() || peek().type !== ')') {
          throw new Error('Missing closing ")"');
        }
        next();
        return inner;
      }
      throw new Error(`Unexpected token "${tok.value}"`);
    } finally {
      depth--;
    }
  }

  const astEval = parseExpr();
  if (pos < tokens.length) {
    throw new Error(`Unexpected token "${tokens[pos].value}"`);
  }

  const compiled = (...args) => astEval(args);
  const testArgs = allowedVars.map((_, idx) => 0.5 + 0.2 * idx);
  const res = compiled(...testArgs);
  if (typeof res !== 'number') throw new Error('Expression must return a number');
  return compiled;
}

export function normalizeNicely(vec) {
  const maxAbs = Math.max(...vec.map((v) => Math.abs(v)));
  if (maxAbs < 1e-9) return vec.map(() => 0);
  const scaled = vec.map((v) => v / maxAbs);
  const firstNonZero = scaled.find((v) => Math.abs(v) > 1e-6);
  const sign = firstNonZero < 0 ? -1 : 1;
  const clean = scaled.map((v) => (Math.abs(v) < 1e-7 ? 0 : v * sign));

  for (let k = 1; k <= 6; k++) {
    const cand = clean.map((v) => v * k);
    if (cand.every((v) => Math.abs(v - Math.round(v)) < 1e-4)) {
      return cand.map((v) => Math.round(v));
    }
  }
  return clean.map((v) => Number(v.toFixed(3)));
}

export function computeRank(mat, n) {
  const M = [];
  for (let r = 0; r < n; r++) {
    M.push(mat.slice(r * n, (r + 1) * n));
  }
  let rank = 0;
  for (let col = 0; col < n && rank < n; col++) {
    let pivot = rank;
    for (let r = rank + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (Math.abs(M[pivot][col]) < 1e-7) continue;
    [M[rank], M[pivot]] = [M[pivot], M[rank]];
    const div = M[rank][col];
    for (let c = col; c < n; c++) M[rank][c] /= div;
    for (let r = 0; r < n; r++) {
      if (r !== rank && Math.abs(M[r][col]) > 1e-9) {
        const factor = M[r][col];
        for (let c = col; c < n; c++) M[r][c] -= factor * M[rank][c];
      }
    }
    rank++;
  }
  return rank;
}

export function realNullspace(mat, n, lambda) {
  const M = [];
  for (let r = 0; r < n; r++) {
    const row = [];
    for (let c = 0; c < n; c++) {
      row.push(mat[r * n + c] - (r === c ? lambda : 0));
    }
    M.push(row);
  }

  const pivotCols = [];
  let rowIdx = 0;
  for (let col = 0; col < n && rowIdx < n; col++) {
    let best = rowIdx;
    for (let r = rowIdx + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[best][col])) best = r;
    }
    if (Math.abs(M[best][col]) < 1e-6) continue;
    [M[rowIdx], M[best]] = [M[best], M[rowIdx]];
    const piv = M[rowIdx][col];
    for (let c = col; c < n; c++) M[rowIdx][c] /= piv;
    for (let r = 0; r < n; r++) {
      if (r !== rowIdx && Math.abs(M[r][col]) > 1e-9) {
        const f = M[r][col];
        for (let c = col; c < n; c++) M[r][c] -= f * M[rowIdx][c];
      }
    }
    pivotCols.push(col);
    rowIdx++;
  }

  const freeCols = [];
  for (let c = 0; c < n; c++) {
    if (!pivotCols.includes(c)) freeCols.push(c);
  }
  if (freeCols.length === 0) freeCols.push(n - 1);

  const basis = [];
  for (const fCol of freeCols) {
    const vec = new Array(n).fill(0);
    vec[fCol] = 1;
    for (let r = 0; r < pivotCols.length; r++) {
      vec[pivotCols[r]] = -M[r][fCol];
    }
    basis.push(normalizeNicely(vec));
  }
  return basis;
}

export function complexEigenvector(mat, n, alpha, beta) {
  const dim2 = 2 * n;
  const B = Array.from({ length: dim2 }, () => new Array(dim2).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const val = mat[r * n + c] - (r === c ? alpha : 0);
      B[r][c] = val;
      B[r + n][c + n] = val;
    }
    B[r][r + n] = beta;
    B[r + n][r] = -beta;
  }
  const pivCols = [];
  let row = 0;
  for (let col = 0; col < dim2 && row < dim2; col++) {
    let best = row;
    for (let r = row + 1; r < dim2; r++) {
      if (Math.abs(B[r][col]) > Math.abs(B[best][col])) best = r;
    }
    if (Math.abs(B[best][col]) < 1e-6) continue;
    [B[row], B[best]] = [B[best], B[row]];
    const p = B[row][col];
    for (let c = col; c < dim2; c++) B[row][c] /= p;
    for (let r = 0; r < dim2; r++) {
      if (r !== row && Math.abs(B[r][col]) > 1e-9) {
        const f = B[r][col];
        for (let c = col; c < dim2; c++) B[r][c] -= f * B[row][c];
      }
    }
    pivCols.push(col);
    row++;
  }
  let freeCol = 0;
  for (let c = 0; c < dim2; c++) {
    if (!pivCols.includes(c)) {
      freeCol = c;
      break;
    }
  }
  const sol = new Array(dim2).fill(0);
  sol[freeCol] = 1;
  for (let r = 0; r < pivCols.length; r++) {
    sol[pivCols[r]] = -B[r][freeCol];
  }
  const u = sol.slice(0, n);
  const w = sol.slice(n, 2 * n);
  const scale = Math.max(...u.map(Math.abs), ...w.map(Math.abs)) || 1;
  return {
    u: u.map((v) => Number((v / scale).toFixed(3))),
    w: w.map((v) => Number((v / scale).toFixed(3))),
  };
}

export function solveGeneralized(mat, n, lambda, v) {
  const M = [];
  for (let r = 0; r < n; r++) {
    const row = [];
    for (let c = 0; c < n; c++) {
      row.push(mat[r * n + c] - (r === c ? lambda : 0));
    }
    row.push(v[r]);
    M.push(row);
  }
  let rIdx = 0;
  const pivCols = [];
  for (let col = 0; col < n && rIdx < n; col++) {
    let best = rIdx;
    for (let r = rIdx + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[best][col])) best = r;
    }
    if (Math.abs(M[best][col]) < 1e-6) continue;
    [M[rIdx], M[best]] = [M[best], M[rIdx]];
    const p = M[rIdx][col];
    for (let c = col; c <= n; c++) M[rIdx][c] /= p;
    for (let r = 0; r < n; r++) {
      if (r !== rIdx && Math.abs(M[r][col]) > 1e-9) {
        const f = M[r][col];
        for (let c = col; c <= n; c++) M[r][c] -= f * M[rIdx][c];
      }
    }
    pivCols.push(col);
    rIdx++;
  }
  const w = new Array(n).fill(0);
  for (let r = 0; r < pivCols.length; r++) {
    w[pivCols[r]] = Number(M[r][n].toFixed(3));
  }
  return w;
}

export function analyze2x2(m) {
  const [a, b, c, d] = m;
  const tr = a + d;
  const det = a * d - b * c;
  const disc = tr * tr - 4 * det;
  const rank = computeRank(m, 2);
  const nullity = 2 - rank;
  const eps = 1e-7;

  const charPoly = `λ² ${fmtSigned(-tr)}λ ${fmtSigned(det)} = 0`;
  let eigenvalsText = '';
  let eigenvecsText = '';
  let genSolText = '';
  let stabilityClass = 'stable';
  let stabilityText = '';
  let eqText = Math.abs(det) > eps ? 'Isolated origin (0, 0)ᵀ' : '';
  const eigenLines = [];
  const eigenvalues = [];

  if (Math.abs(det) <= eps) {
    const l2 = tr;
    const b0 = realNullspace(m, 2, 0);
    eqText = rank === 0 ? 'Entire plane ℝ²' : `Line: span{ ${vecStr(b0[0])} }`;

    if (rank === 0) {
      stabilityClass = 'neutral';
      stabilityText = 'Zero system — every point is equilibrium';
      eigenvalsText = 'λ₁ = 0, λ₂ = 0';
      eigenvecsText = 'All nonzero vectors in ℝ²';
      genSolText = 'X(t) = c₁(1, 0)ᵀ + c₂(0, 1)ᵀ';
      eigenvalues.push({ re: 0, im: 0 }, { re: 0, im: 0 });
    } else if (Math.abs(tr) <= eps) {
      stabilityClass = 'unstable';
      stabilityText = 'Degenerate zero eigenvalue — unstable shear';
      eigenvalsText = 'λ₁ = 0, λ₂ = 0';
      const w = solveGeneralized(m, 2, 0, b0[0]);
      eigenvecsText = `v₁ = ${vecStr(b0[0])}, w = ${vecStr(w)}`;
      genSolText = `X(t) = c₁${vecStr(b0[0])} + c₂(t${vecStr(b0[0])} + ${vecStr(w)})`;
      eigenLines.push({ vx: b0[0][0], vy: b0[0][1], lambda: 0 });
      eigenvalues.push({ re: 0, im: 0 }, { re: 0, im: 0 });
    } else {
      const b2 = realNullspace(m, 2, l2);
      stabilityClass = tr < 0 ? 'neutral' : 'unstable';
      stabilityText = tr < 0
        ? 'Line of equilibria — neutrally stable'
        : 'Line of equilibria — unstable';
      eigenvalsText = `λ₁ = 0, λ₂ = ${fmt(l2)}`;
      eigenvecsText = `v₁ = ${vecStr(b0[0])}, v₂ = ${vecStr(b2[0])}`;
      genSolText = `X(t) = c₁${vecStr(b0[0])} + c₂${vecStr(b2[0])}e^(${fmt(l2)}t)`;
      eigenLines.push({ vx: b0[0][0], vy: b0[0][1], lambda: 0 });
      eigenLines.push({ vx: b2[0][0], vy: b2[0][1], lambda: l2 });
      eigenvalues.push({ re: 0, im: 0 }, { re: l2, im: 0 });
    }
  } else if (disc > eps) {
    const sq = Math.sqrt(disc);
    const l1 = (tr + sq) / 2;
    const l2 = (tr - sq) / 2;
    const v1 = realNullspace(m, 2, l1)[0];
    const v2 = realNullspace(m, 2, l2)[0];

    eigenvalsText = `λ₁ = ${fmt(l1)}, λ₂ = ${fmt(l2)}`;
    eigenvecsText = `v₁ = ${vecStr(v1)}, v₂ = ${vecStr(v2)}`;
    genSolText = `X(t) = c₁${vecStr(v1)}e^(${fmt(l1)}t) + c₂${vecStr(v2)}e^(${fmt(l2)}t)`;
    eigenLines.push({ vx: v1[0], vy: v1[1], lambda: l1 });
    eigenLines.push({ vx: v2[0], vy: v2[1], lambda: l2 });
    eigenvalues.push({ re: l1, im: 0 }, { re: l2, im: 0 });

    if (det < 0) {
      stabilityClass = 'unstable';
      stabilityText = 'Saddle point — unstable';
    } else if (tr < 0) {
      stabilityClass = 'stable';
      stabilityText = 'Stable node (sink) — asymptotically stable';
    } else {
      stabilityClass = 'unstable';
      stabilityText = 'Unstable node (source) — unstable';
    }
  } else if (Math.abs(disc) <= eps) {
    const l = tr / 2;
    eigenvalsText = `λ₁ = λ₂ = ${fmt(l)} (repeated)`;
    eigenvalues.push({ re: l, im: 0 }, { re: l, im: 0 });
    const basis = realNullspace(m, 2, l);
    if (basis.length >= 2) {
      eigenvecsText = 'v₁ = (1, 0)ᵀ, v₂ = (0, 1)ᵀ (proper star)';
      genSolText = `X(t) = c₁(1, 0)ᵀe^(${fmt(l)}t) + c₂(0, 1)ᵀe^(${fmt(l)}t)`;
      eigenLines.push({ vx: 1, vy: 0, lambda: l }, { vx: 0, vy: 1, lambda: l });
      stabilityClass = l < 0 ? 'stable' : 'unstable';
      stabilityText = l < 0 ? 'Star node — asymptotically stable' : 'Star node — unstable';
    } else {
      const v1 = basis[0];
      const w = solveGeneralized(m, 2, l, v1);
      eigenvecsText = `v₁ = ${vecStr(v1)}, gen. w = ${vecStr(w)}`;
      genSolText = `X(t) = [c₁${vecStr(v1)} + c₂(t${vecStr(v1)} + ${vecStr(w)})]e^(${fmt(l)}t)`;
      eigenLines.push({ vx: v1[0], vy: v1[1], lambda: l });
      stabilityClass = l < 0 ? 'stable' : 'unstable';
      stabilityText = l < 0 ? 'Degenerate node — asymptotically stable' : 'Degenerate node — unstable';
    }
  } else {
    const alpha = tr / 2;
    const beta = Math.sqrt(-disc) / 2;
    const { u, w } = complexEigenvector(m, 2, alpha, beta);
    eigenvalsText = `λ = ${fmtComplex(alpha, beta)} (conj. pair)`;
    eigenvecsText = `v = ${vecStr(u)} ± i${vecStr(w)}`;
    eigenvalues.push({ re: alpha, im: beta }, { re: alpha, im: -beta });
    const expPart = Math.abs(alpha) < eps ? '' : `e^(${fmt(alpha)}t)`;
    genSolText = `X(t) = ${expPart}[c₁(${vecStr(u)}cos(${fmt(beta)}t) - ${vecStr(w)}sin(${fmt(beta)}t)) + c₂(${vecStr(u)}sin(${fmt(beta)}t) + ${vecStr(w)}cos(${fmt(beta)}t))]`;

    if (Math.abs(alpha) < eps) {
      stabilityClass = 'neutral';
      stabilityText = 'Center — neutrally stable closed orbits';
    } else if (alpha < 0) {
      stabilityClass = 'stable';
      stabilityText = 'Stable spiral — asymptotically stable';
    } else {
      stabilityClass = 'unstable';
      stabilityText = 'Unstable spiral — unstable';
    }
  }

  const w0 = eigenLines.length >= 2
    ? Math.abs(eigenLines[0].vx * eigenLines[1].vy - eigenLines[0].vy * eigenLines[1].vx)
    : 1;
  const wronskianText = `W(t) = ${fmt(w0)}·e^(${fmt(tr)}t) ≠ 0 (independent)`;

  return {
    dim: 2,
    tr,
    det,
    thirdTitle: 'Discrim',
    thirdVal: disc,
    rank,
    nullity,
    charPoly,
    eigenvalsText,
    eigenvecsText,
    wronskianText,
    eqText,
    genSolText,
    stabilityClass,
    stabilityText,
    eigenLines,
    eigenvalues,
  };
}

export function solveCubic(a2, a1, a0) {
  const p = a1 - (a2 * a2) / 3;
  const q = (2 * a2 * a2 * a2) / 27 - (a2 * a1) / 3 + a0;
  const disc = (q * q) / 4 + (p * p * p) / 27;
  const shift = -a2 / 3;
  const eps = 1e-9;

  const polishReal = (r0) => {
    let r = r0;
    for (let i = 0; i < 8; i++) {
      const f = ((r + a2) * r + a1) * r + a0;
      const df = (3 * r + 2 * a2) * r + a1;
      if (Math.abs(df) < 1e-12) break;
      r -= f / df;
    }
    return r;
  };

  if (disc > eps) {
    const sqrtD = Math.sqrt(disc);
    const u = Math.cbrt(-q / 2 + sqrtD);
    const v = Math.cbrt(-q / 2 - sqrtD);
    const r1 = polishReal(u + v + shift);
    const b1 = a2 + r1;
    const b0 = a1 + r1 * b1;
    const alpha = -b1 / 2;
    const beta = Math.sqrt(Math.max(0, b0 - alpha * alpha));
    return {
      type: 'complex',
      roots: [
        { re: r1, im: 0 },
        { re: alpha, im: beta },
        { re: alpha, im: -beta },
      ],
    };
  }

  const r = Math.sqrt(Math.max(0, -(p * p * p) / 27));
  const cosPhi = r === 0 ? 0 : Math.min(1, Math.max(-1, -q / (2 * r)));
  const phi = Math.acos(cosPhi);
  const mag = 2 * Math.cbrt(r);
  const roots = [
    polishReal(mag * Math.cos(phi / 3) + shift),
    polishReal(mag * Math.cos((phi + 2 * Math.PI) / 3) + shift),
    polishReal(mag * Math.cos((phi + 4 * Math.PI) / 3) + shift),
  ].sort((x, y) => y - x);
  return {
    type: 'real',
    roots: roots.map((val) => ({ re: val, im: 0 })),
  };
}

export function analyze3x3(m) {
  const [a, b, c, d, e, f, g, h, i] = m;
  const tr = a + e + i;
  const m2 = (a * e - b * d) + (a * i - c * g) + (e * i - f * h);
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  const rank = computeRank(m, 3);
  const nullity = 3 - rank;
  const eps = 1e-6;

  const charPoly = `λ³ ${fmtSigned(-tr)}λ² ${fmtSigned(m2)}λ ${fmtSigned(-det)} = 0`;
  const cubic = solveCubic(-tr, m2, -det);
  const roots = cubic.roots;

  let eigenvalsText = '';
  let eigenvecsText = '';
  let genSolText = '';
  const eigenLines = [];

  if (cubic.type === 'complex') {
    const r1 = roots[0].re;
    const alpha = roots[1].re;
    const beta = roots[1].im;
    const v1 = realNullspace(m, 3, r1)[0];
    const { u, w } = complexEigenvector(m, 3, alpha, beta);

    eigenvalsText = `λ₁ = ${fmt(r1)}, λ₂,₃ = ${fmtComplex(alpha, beta)}`;
    eigenvecsText = `v₁=${vecStr(v1)}, v₂,₃=${vecStr(u)}±i${vecStr(w)}`;
    const expC = Math.abs(alpha) < eps ? '' : `e^(${fmt(alpha)}t)`;
    genSolText = `X(t) = c₁${vecStr(v1)}e^(${fmt(r1)}t) + ${expC}[c₂(${vecStr(u)}cos(${fmt(beta)}t) - ${vecStr(w)}sin(${fmt(beta)}t)) + c₃(${vecStr(u)}sin(${fmt(beta)}t) + ${vecStr(w)}cos(${fmt(beta)}t))]`;
    eigenLines.push({ vx: v1[0], vy: v1[1], vz: v1[2], lambda: r1 });
  } else {
    const clusters = [];
    for (const rt of roots) {
      const existing = clusters.find((cl) => Math.abs(cl.val - rt.re) < 1e-4);
      if (existing) existing.mult++;
      else clusters.push({ val: rt.re, mult: 1 });
    }

    eigenvalsText = roots.map((r, idx) => `λ${idx + 1}=${fmt(r.re)}`).join(', ');
    const vecParts = [];
    const solParts = [];
    let cIdx = 1;

    for (const cl of clusters) {
      const basis = realNullspace(m, 3, cl.val);
      const expStr = Math.abs(cl.val) < eps ? '' : `e^(${fmt(cl.val)}t)`;
      if (cl.mult === 1 || basis.length >= cl.mult) {
        const take = Math.min(cl.mult, basis.length);
        for (let k = 0; k < take; k++) {
          vecParts.push(`v${cIdx}=${vecStr(basis[k])}`);
          solParts.push(`c${cIdx}${vecStr(basis[k])}${expStr}`);
          eigenLines.push({ vx: basis[k][0], vy: basis[k][1], vz: basis[k][2], lambda: cl.val });
          cIdx++;
        }
        if (take < cl.mult) {
          const w = solveGeneralized(m, 3, cl.val, basis[0]);
          vecParts.push(`w${cIdx}=${vecStr(w)}`);
          solParts.push(`c${cIdx}(t${vecStr(basis[0])}+${vecStr(w)})${expStr}`);
          cIdx++;
        }
      } else {
        const v1 = basis[0];
        vecParts.push(`v${cIdx}=${vecStr(v1)}`);
        solParts.push(`c${cIdx}${vecStr(v1)}${expStr}`);
        eigenLines.push({ vx: v1[0], vy: v1[1], vz: v1[2], lambda: cl.val });
        cIdx++;
        let prev = v1;
        for (let k = 1; k < cl.mult; k++) {
          const wk = solveGeneralized(m, 3, cl.val, prev);
          vecParts.push(`w${cIdx}=${vecStr(wk)}`);
          solParts.push(`c${cIdx}(t${vecStr(prev)}+${vecStr(wk)})${expStr}`);
          prev = wk;
          cIdx++;
        }
      }
    }
    eigenvecsText = vecParts.join(', ');
    genSolText = `X(t) = ${solParts.join(' + ')}`;
  }

  let eqText = 'Isolated origin (0, 0, 0)ᵀ';
  if (nullity > 0) {
    const nullBasis = realNullspace(m, 3, 0);
    if (nullity === 3) eqText = 'Entire space ℝ³';
    else if (nullity === 1) eqText = `Line: span{ ${vecStr(nullBasis[0])} }`;
    else eqText = `Plane: span{ ${nullBasis.slice(0, 2).map(vecStr).join(', ')} }`;
  }

  const maxRe = Math.max(...roots.map((r) => r.re));
  const minRe = Math.min(...roots.map((r) => r.re));
  const posCount = roots.filter((r) => r.re > eps).length;
  const negCount = roots.filter((r) => r.re < -eps).length;
  const zeroCount = roots.filter((r) => Math.abs(r.re) <= eps).length;

  let stabilityClass = 'stable';
  let stabilityText = '';

  if (maxRe < -eps) {
    stabilityClass = 'stable';
    stabilityText = cubic.type === 'complex'
      ? '3D spiral sink — asymptotically stable'
      : '3D stable node — asymptotically stable';
  } else if (minRe > eps) {
    stabilityClass = 'unstable';
    stabilityText = cubic.type === 'complex'
      ? '3D spiral source — unstable'
      : '3D unstable node — unstable';
  } else if (posCount > 0 && negCount > 0) {
    stabilityClass = 'unstable';
    stabilityText = cubic.type === 'complex'
      ? `3D spiral saddle (index ${posCount}) — unstable`
      : `3D saddle point (index ${posCount}) — unstable`;
  } else if (zeroCount > 0 && posCount === 0) {
    stabilityClass = 'neutral';
    stabilityText = cubic.type === 'complex'
      ? 'Center-sink manifold — neutrally stable'
      : `Nullspace dim ${nullity} — neutrally stable`;
  } else {
    stabilityClass = 'unstable';
    stabilityText = 'Degenerate non-hyperbolic — unstable';
  }

  return {
    dim: 3,
    tr,
    det,
    thirdTitle: 'Minors M₂',
    thirdVal: m2,
    rank,
    nullity,
    charPoly,
    eigenvalsText,
    eigenvecsText,
    wronskianText: `W(t) = W(0)·e^(${fmt(tr)}t) ≠ 0 (fundamental set)`,
    eqText,
    genSolText,
    stabilityClass,
    stabilityText,
    eigenLines,
    eigenvalues: roots,
  };
}

export function rk4Step(evalFn, x, y, z, h) {
  const k1 = evalFn(x, y, z);
  const k2 = evalFn(x + 0.5 * h * k1.dx, y + 0.5 * h * k1.dy, z + 0.5 * h * k1.dz);
  const k3 = evalFn(x + 0.5 * h * k2.dx, y + 0.5 * h * k2.dy, z + 0.5 * h * k2.dz);
  const k4 = evalFn(x + h * k3.dx, y + h * k3.dy, z + h * k3.dz);
  return {
    x: x + (h / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx),
    y: y + (h / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy),
    z: z + (h / 6) * (k1.dz + 2 * k2.dz + 2 * k3.dz + k4.dz),
  };
}

// =========================================================================
// Batch B: Slope Field (dy/dx), 1D Phase Line (dx/dt), Newton Equilibria
// =========================================================================

export const SLOPE_PRESETS = [
  { id: 'slope_xy', name: 'dy/dx = x + y (Classic AP Exam)', expr: 'x + y', x0: 0, y0: 1, h: 0.5 },
  { id: 'slope_y', name: 'dy/dx = y (Exponential Growth)', expr: 'y', x0: 0, y0: 1, h: 0.5 },
  { id: 'slope_logistic', name: 'dy/dx = 0.5·y·(3 − y) (Logistic)', expr: '0.5*y*(3 - y)', x0: 0, y0: 0.5, h: 0.5 },
  { id: 'slope_circle', name: 'dy/dx = −x / y (Circles)', expr: '-x / y', x0: 0, y0: 2, h: 0.25 },
  { id: 'slope_cos', name: 'dy/dx = cos(x) (Antiderivatives)', expr: 'cos(x)', x0: 0, y0: 0, h: 0.5 },
  { id: 'slope_saddle', name: 'dy/dx = x^2 − y (Isocline Curve)', expr: 'x^2 - y', x0: -1, y0: 1, h: 0.5 },
];

export const PHASELINE_PRESETS = [
  { id: 'line_logistic', name: "x′ = x(2 − x) (Logistic)", expr: 'x*(2 - x)' },
  { id: 'line_saddle', name: "x′ = 1 − x² (Two Equilibria)", expr: '1 - x^2' },
  { id: 'line_bistable', name: "x′ = x(1 − x)(x − 2) (Bistable)", expr: 'x*(1 - x)*(x - 2)' },
  { id: 'line_semi', name: "x′ = x² (Semi-Stable Trap)", expr: 'x^2' },
  { id: 'line_sin', name: "x′ = sin(x) (Periodic)", expr: 'sin(x)' },
];

export function rk4SlopeStep(slopeFn, x, y, h) {
  const safeVal = (px, py) => {
    const v = slopeFn(px, py);
    return Number.isFinite(v) ? v : NaN;
  };
  const k1 = safeVal(x, y);
  if (!Number.isFinite(k1)) return NaN;
  const k2 = safeVal(x + 0.5 * h, y + 0.5 * h * k1);
  if (!Number.isFinite(k2)) return NaN;
  const k3 = safeVal(x + 0.5 * h, y + 0.5 * h * k2);
  if (!Number.isFinite(k3)) return NaN;
  const k4 = safeVal(x + h, y + h * k3);
  if (!Number.isFinite(k4)) return NaN;
  return y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
}

export function computeEulerTable(slopeFn, x0, y0, h = 0.5, steps = 6) {
  const rows = [];
  let x = Number(x0);
  let y = Number(y0);
  const stepSize = Number(h);
  const count = Math.max(1, Math.min(20, Math.floor(steps)));
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(stepSize) || stepSize === 0) {
    return rows;
  }
  for (let i = 0; i <= count; i++) {
    const slope = slopeFn(x, y);
    if (!Number.isFinite(slope)) {
      rows.push({ step: i, x, y, slope: NaN, dy: NaN });
      break;
    }
    const dy = stepSize * slope;
    rows.push({ step: i, x, y, slope, dy });
    x = x + stepSize;
    y = y + dy;
    if (!Number.isFinite(y) || Math.abs(y) > 1e6) break;
  }
  return rows;
}

export function numericalJacobian2D(evalFn, x, y, eps = 1e-5) {
  const xp = evalFn(x + eps, y, 0);
  const xm = evalFn(x - eps, y, 0);
  const yp = evalFn(x, y + eps, 0);
  const ym = evalFn(x, y - eps, 0);
  const inv = 1 / (2 * eps);
  return [
    (xp.dx - xm.dx) * inv,
    (yp.dx - ym.dx) * inv,
    (xp.dy - xm.dy) * inv,
    (yp.dy - ym.dy) * inv,
  ];
}

export function classifyEquilibrium2D(jac, { isLinear = false } = {}) {
  const analysis = analyze2x2(jac);
  const [e1, e2] = analysis.eigenvalues;
  const tol = 1e-4;
  const zeroDetTol = 1e-5;
  const hasZeroReal = Math.abs(e1.re) < tol || Math.abs(e2.re) < tol;
  const isDegenerate = Math.abs(analysis.det) < zeroDetTol || Math.abs(analysis.thirdVal) < 1e-4;
  const isPureCenter = Math.abs(analysis.tr) < tol && analysis.det > zeroDetTol;

  let shortLabel = 'Equilibrium';
  let typeKey = 'other';
  let isNonHyperbolic = false;
  let warning = '';

  if (isPureCenter) {
    isNonHyperbolic = !isLinear;
    typeKey = 'center';
    shortLabel = isLinear ? 'Center' : 'Center (unconfirmed)';
    warning = isLinear
      ? 'Purely imaginary eigenvalues yield closed harmonic orbits for this exact linear system.'
      : 'Non-hyperbolic center (Re(λ) ≈ 0): linearization alone cannot prove closed orbits in a nonlinear system. Confirm with a conserved quantity, Lyapunov function, or symmetry.';
  } else if (Math.abs(analysis.det) < zeroDetTol) {
    isNonHyperbolic = !isLinear;
    typeKey = 'degenerate';
    shortLabel = analysis.rank === 0 ? 'Zero Jacobian' : 'Non-isolated / det ≈ 0';
    if (!isLinear) {
      warning = 'Non-hyperbolic equilibrium (det(J) ≈ 0): Hartman–Grobman does not apply. Higher-order terms decide local stability.';
    }
  } else if (analysis.det < 0) {
    typeKey = 'saddle';
    shortLabel = 'Saddle';
  } else if (analysis.thirdVal < -1e-4) {
    if (hasZeroReal) {
      isNonHyperbolic = !isLinear;
      typeKey = 'center';
      shortLabel = 'Center / borderline spiral';
      warning = 'Eigenvalues lie very close to the imaginary axis. Numerical precision or higher-order terms can switch stability.';
    } else if (analysis.tr < 0) {
      typeKey = 'spiral_sink';
      shortLabel = 'Stable spiral';
    } else {
      typeKey = 'spiral_source';
      shortLabel = 'Unstable spiral';
    }
  } else {
    typeKey = analysis.tr < 0 ? 'sink' : 'source';
    shortLabel = Math.abs(analysis.thirdVal) < 1e-4
      ? (analysis.tr < 0 ? 'Degenerate sink' : 'Degenerate source')
      : (analysis.tr < 0 ? 'Stable node' : 'Unstable node');
    if (isDegenerate && !isLinear) {
      warning = 'Repeated eigenvalue (Δ ≈ 0): a small nonlinear perturbation can turn a degenerate node into a spiral.';
    }
  }

  return {
    ...analysis,
    jacobian: jac.map((v) => (Math.abs(v) < 1e-8 ? 0 : v)),
    shortLabel,
    typeKey,
    isNonHyperbolic,
    warning,
  };
}

export function findEquilibria2D(
  evalFn,
  bounds = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 },
  options = {}
) {
  const { gridN = 7, maxRoots = 16, dedupTol = 2e-3, residTol = 1e-6, isLinear = false } = options;
  const xMin = Number(bounds.xMin);
  const xMax = Number(bounds.xMax);
  const yMin = Number(bounds.yMin);
  const yMax = Number(bounds.yMax);
  const spanX = Math.max(0.5, xMax - xMin);
  const spanY = Math.max(0.5, yMax - yMin);

  const seeds = [[0, 0]];
  for (let i = 0; i < gridN; i++) {
    const fx = gridN === 1 ? 0.5 : (i + 0.5) / gridN;
    for (let j = 0; j < gridN; j++) {
      const fy = gridN === 1 ? 0.5 : (j + 0.5) / gridN;
      seeds.push([xMin + fx * spanX, yMin + fy * spanY]);
    }
  }

  const found = [];

  for (const [sx, sy] of seeds) {
    let x = sx;
    let y = sy;
    let converged = false;

    for (let iter = 0; iter < 36; iter++) {
      const val = evalFn(x, y, 0);
      if (!Number.isFinite(val.dx) || !Number.isFinite(val.dy)) break;
      const err = Math.hypot(val.dx, val.dy);
      if (err < residTol) {
        converged = true;
        break;
      }

      const [j00, j01, j10, j11] = numericalJacobian2D(evalFn, x, y);
      if (!Number.isFinite(j00) || !Number.isFinite(j01) || !Number.isFinite(j10) || !Number.isFinite(j11)) break;

      let stepX = 0;
      let stepY = 0;
      const det = j00 * j11 - j01 * j10;
      if (Math.abs(det) > 1e-10) {
        stepX = -(j11 * val.dx - j01 * val.dy) / det;
        stepY = -(-j10 * val.dx + j00 * val.dy) / det;
      } else {
        // Tiny Levenberg–Marquardt fallback near singular Jacobians
        const damp = 1e-3;
        const a = j00 * j00 + j10 * j10 + damp;
        const b = j00 * j01 + j10 * j11;
        const d = j01 * j01 + j11 * j11 + damp;
        const r0 = j00 * val.dx + j10 * val.dy;
        const r1 = j01 * val.dx + j11 * val.dy;
        const mDet = a * d - b * b;
        if (Math.abs(mDet) < 1e-14) break;
        stepX = -(d * r0 - b * r1) / mDet;
        stepY = -(-b * r0 + a * r1) / mDet;
      }

      if (!Number.isFinite(stepX) || !Number.isFinite(stepY)) break;
      // Cap oversized jumps
      const stepMag = Math.hypot(stepX, stepY);
      const maxJump = Math.max(spanX, spanY) * 0.5;
      if (stepMag > maxJump) {
        stepX *= maxJump / stepMag;
        stepY *= maxJump / stepMag;
      }

      // Backtracking line search
      let alpha = 1;
      let accepted = false;
      for (let ls = 0; ls < 8; ls++) {
        const nx = x + alpha * stepX;
        const ny = y + alpha * stepY;
        const nv = evalFn(nx, ny, 0);
        if (Number.isFinite(nv.dx) && Number.isFinite(nv.dy)) {
          const nErr = Math.hypot(nv.dx, nv.dy);
          if (nErr < err || nErr < residTol) {
            x = nx;
            y = ny;
            accepted = true;
            break;
          }
        }
        alpha *= 0.5;
      }
      if (!accepted) break;
      if (Math.hypot(x - sx, y - sy) > Math.max(spanX, spanY) * 4) break;
    }

    if (!converged) continue;
    const marginX = spanX * 0.08;
    const marginY = spanY * 0.08;
    if (x < xMin - marginX || x > xMax + marginX || y < yMin - marginY || y > yMax + marginY) continue;

    const finalVal = evalFn(x, y, 0);
    const residual = Math.hypot(finalVal.dx, finalVal.dy);
    if (!Number.isFinite(residual) || residual > residTol * 10) continue;

    const cleanX = Math.abs(x) < 1e-6 ? 0 : x;
    const cleanY = Math.abs(y) < 1e-6 ? 0 : y;

    const existing = found.find((r) => Math.hypot(r.x - cleanX, r.y - cleanY) < dedupTol);
    if (existing) {
      if (residual < existing.residual) {
        existing.x = cleanX;
        existing.y = cleanY;
        existing.residual = residual;
      }
      continue;
    }
    found.push({ x: cleanX, y: cleanY, residual });
  }

  found.sort((a, b) => (Math.abs(a.x - b.x) > 1e-3 ? a.x - b.x : a.y - b.y));
  return found.slice(0, maxRoots).map((pt) => {
    const jac = numericalJacobian2D(evalFn, pt.x, pt.y);
    const info = classifyEquilibrium2D(jac, { isLinear });
    return {
      x: pt.x,
      y: pt.y,
      residual: pt.residual,
      ...info,
    };
  });
}

export function findEquilibria1D(fFn, xMin = -5, xMax = 5, samples = 300) {
  const step = (xMax - xMin) / samples;
  const candidates = [];

  const safeF = (x) => {
    const v = fFn(x);
    return Number.isFinite(v) ? v : NaN;
  };

  let prevX = xMin;
  let prevF = safeF(prevX);

  for (let i = 1; i <= samples; i++) {
    const curX = xMin + i * step;
    const curF = safeF(curX);
    if (Number.isFinite(prevF) && Number.isFinite(curF)) {
      if (Math.abs(prevF) < 1e-7) {
        candidates.push(prevX);
      } else if (prevF * curF < 0) {
        // Bisection refinement
        let a = prevX;
        let b = curX;
        let fa = prevF;
        for (let it = 0; it < 44; it++) {
          const mid = 0.5 * (a + b);
          const fm = safeF(mid);
          if (!Number.isFinite(fm)) break;
          if (Math.abs(fm) < 1e-10) {
            a = b = mid;
            break;
          }
          if (fa * fm < 0) {
            b = mid;
          } else {
            a = mid;
            fa = fm;
          }
        }
        candidates.push(0.5 * (a + b));
      } else if (i < samples) {
        // Detect tangent / even-multiplicity roots (e.g. x' = x^2 -> semi-stable at 0)
        const nextF = safeF(curX + step);
        if (Number.isFinite(nextF) && Math.abs(curF) <= Math.abs(prevF) && Math.abs(curF) <= Math.abs(nextF)) {
          // Golden-section search on |f(x)| inside [prevX, curX + step]
          let a = prevX;
          let b = curX + step;
          const phi = 0.6180339887498949;
          let c = b - phi * (b - a);
          let d = a + phi * (b - a);
          let fc = Math.abs(safeF(c));
          let fd = Math.abs(safeF(d));
          for (let it = 0; it < 40; it++) {
            if (fc < fd) {
              b = d; d = c; fd = fc; c = b - phi * (b - a); fc = Math.abs(safeF(c));
            } else {
              a = c; c = d; fc = fd; d = a + phi * (b - a); fd = Math.abs(safeF(d));
            }
          }
          const root = 0.5 * (a + b);
          if (Math.abs(safeF(root)) < 1e-5) candidates.push(root);
        }
      }
    }
    prevX = curX;
    prevF = curF;
  }

  const roots = [];
  for (const r of candidates) {
    if (r < xMin - 1e-3 || r > xMax + 1e-3) continue;
    const fVal = safeF(r);
    if (!Number.isFinite(fVal) || Math.abs(fVal) > 1e-4) continue;
    const cleanR = Math.abs(r) < 1e-5 ? 0 : r;
    if (roots.some((ex) => Math.abs(ex.x - cleanR) < 5e-3)) continue;

    const eps = 1e-4;
    const df = (safeF(cleanR + eps) - safeF(cleanR - eps)) / (2 * eps);
    const leftVal = safeF(cleanR - 0.02);
    const rightVal = safeF(cleanR + 0.02);
    let kind = 'neutral';
    let label = 'Non-isolated / flat';
    if (leftVal > 0 && rightVal < 0) {
      kind = 'stable';
      label = 'Stable (attractor)';
    } else if (leftVal < 0 && rightVal > 0) {
      kind = 'unstable';
      label = 'Unstable (repeller)';
    } else if ((leftVal > 0 && rightVal > 0) || (leftVal < 0 && rightVal < 0)) {
      kind = 'semistable';
      label = leftVal > 0 ? 'Semi-stable (→ • →)' : 'Semi-stable (← • ←)';
    }

    roots.push({
      x: cleanR,
      df: Math.abs(df) < 1e-6 ? 0 : df,
      kind,
      label,
    });
  }

  return roots.sort((a, b) => a.x - b.x);
}

// =========================================================================
// Adaptive Dormand–Prince RK45, Saddle Separatrix Seeds, & 1D Potential
// =========================================================================

/**
 * Single Dormand–Prince 5(4) embedded Runge–Kutta step.
 * Returns updated state, embedded 4th/5th-order error norm, and next state.
 */
export function rk45Step(evalFn, x, y, z, h) {
  const k1 = evalFn(x, y, z);
  const k2 = evalFn(
    x + h * (1 / 5) * k1.dx,
    y + h * (1 / 5) * k1.dy,
    z + h * (1 / 5) * k1.dz
  );
  const k3 = evalFn(
    x + h * ((3 / 40) * k1.dx + (9 / 40) * k2.dx),
    y + h * ((3 / 40) * k1.dy + (9 / 40) * k2.dy),
    z + h * ((3 / 40) * k1.dz + (9 / 40) * k2.dz)
  );
  const k4 = evalFn(
    x + h * ((44 / 45) * k1.dx - (56 / 15) * k2.dx + (32 / 9) * k3.dx),
    y + h * ((44 / 45) * k1.dy - (56 / 15) * k2.dy + (32 / 9) * k3.dy),
    z + h * ((44 / 45) * k1.dz - (56 / 15) * k2.dz + (32 / 9) * k3.dz)
  );
  const k5 = evalFn(
    x + h * ((19372 / 6561) * k1.dx - (25360 / 2187) * k2.dx + (64448 / 6561) * k3.dx - (212 / 729) * k4.dx),
    y + h * ((19372 / 6561) * k1.dy - (25360 / 2187) * k2.dy + (64448 / 6561) * k3.dy - (212 / 729) * k4.dy),
    z + h * ((19372 / 6561) * k1.dz - (25360 / 2187) * k2.dz + (64448 / 6561) * k3.dz - (212 / 729) * k4.dz)
  );
  const k6 = evalFn(
    x + h * ((9017 / 3168) * k1.dx - (355 / 33) * k2.dx + (46732 / 5247) * k3.dx + (49 / 176) * k4.dx - (5103 / 18656) * k5.dx),
    y + h * ((9017 / 3168) * k1.dy - (355 / 33) * k2.dy + (46732 / 5247) * k3.dy + (49 / 176) * k4.dy - (5103 / 18656) * k5.dy),
    z + h * ((9017 / 3168) * k1.dz - (355 / 33) * k2.dz + (46732 / 5247) * k3.dz + (49 / 176) * k4.dz - (5103 / 18656) * k5.dz)
  );

  // 5th-order solution
  const x5 = x + h * ((35 / 384) * k1.dx + (500 / 1113) * k3.dx + (125 / 192) * k4.dx - (2187 / 6784) * k5.dx + (11 / 84) * k6.dx);
  const y5 = y + h * ((35 / 384) * k1.dy + (500 / 1113) * k3.dy + (125 / 192) * k4.dy - (2187 / 6784) * k5.dy + (11 / 84) * k6.dy);
  const z5 = z + h * ((35 / 384) * k1.dz + (500 / 1113) * k3.dz + (125 / 192) * k4.dz - (2187 / 6784) * k5.dz + (11 / 84) * k6.dz);

  const k7 = evalFn(x5, y5, z5);

  // Error estimate (5th - 4th order difference)
  const e1 = 71 / 57600, e3 = -71 / 16695, e4 = 71 / 1920, e5 = -17253 / 339200, e6 = 22 / 525, e7 = -1 / 40;
  const ex = h * (e1 * k1.dx + e3 * k3.dx + e4 * k4.dx + e5 * k5.dx + e6 * k6.dx + e7 * k7.dx);
  const ey = h * (e1 * k1.dy + e3 * k3.dy + e4 * k4.dy + e5 * k5.dy + e6 * k6.dy + e7 * k7.dy);
  const ez = h * (e1 * k1.dz + e3 * k3.dz + e4 * k4.dz + e5 * k5.dz + e6 * k6.dz + e7 * k7.dz);

  const err = Math.hypot(ex, ey, ez);
  return { x: x5, y: y5, z: z5, err };
}

/**
 * Generates stable/unstable manifold seed directions (±ε v) around 2D saddle equilibria.
 */
export function computeSeparatrixSeeds2D(equilibria = [], eps = 0.045) {
  const seeds = [];
  for (const eq of equilibria) {
    const isSaddle = eq.typeKey === 'saddle' || (Number.isFinite(eq.det) && eq.det < -1e-6);
    if (!isSaddle || !Array.isArray(eq.eigenLines)) continue;
    for (const line of eq.eigenLines) {
      const len = Math.hypot(line.vx, line.vy);
      if (len < 1e-8) continue;
      const ux = line.vx / len;
      const uy = line.vy / len;
      const isUnstable = line.lambda > 0;
      for (const sgn of [-1, 1]) {
        seeds.push({
          x: eq.x + sgn * eps * ux,
          y: eq.y + sgn * eps * uy,
          eqX: eq.x,
          eqY: eq.y,
          dir: isUnstable ? 1 : -1,
          kind: isUnstable ? 'unstable' : 'stable',
        });
      }
    }
  }
  return seeds;
}

/**
 * Computes the 1D potential energy curve V(x) = -∫ f(x) dx via composite trapezoidal integration.
 * Shifted so V(0) ≈ 0 (or min/max balanced cleanly around zero).
 */
export function computePotential1D(fFn, xMin = -5, xMax = 5, samples = 240) {
  const n = Math.max(40, Math.floor(samples));
  const dx = (xMax - xMin) / n;
  const pts = [];
  let acc = 0;
  let prevF = fFn(xMin);
  if (!Number.isFinite(prevF)) prevF = 0;
  pts.push({ x: xMin, v: 0 });
  for (let i = 1; i <= n; i++) {
    const x = xMin + i * dx;
    let curF = fFn(x);
    if (!Number.isFinite(curF) || Math.abs(curF) > 1e4) {
      pts.push({ x, v: NaN });
      prevF = 0;
      continue;
    }
    acc += -0.5 * (prevF + curF) * dx;
    pts.push({ x, v: acc });
    prevF = curF;
  }
  // Re-center around the value closest to x = 0 (or mean)
  let zeroRef = pts.reduce((best, p) =>
    Number.isFinite(p.v) && Math.abs(p.x) < Math.abs(best.x) ? p : best,
    { x: Infinity, v: 0 }
  );
  const shift = Number.isFinite(zeroRef.v) ? zeroRef.v : 0;
  return pts.map((p) => ({ x: p.x, v: Number.isFinite(p.v) ? p.v - shift : NaN }));
}

