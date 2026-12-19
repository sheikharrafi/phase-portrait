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
    { id: '3_lorenz', group: 'Nonlinear Attractors', name: 'Lorenz Attractor (Scaled)', mode: 'equations', eq: { dx: '2.5*(y - x)', dy: 'x*(7 - 2.5*z) - y', dz: '2.5*x*y - 0.8*z' } },
    { id: '3_rossler', group: 'Nonlinear Attractors', name: 'Rössler Attractor (Scaled)', mode: 'equations', eq: { dx: '-(y + z)', dy: 'x + 0.2*y', dz: '0.2 + z*(x - 2.2)' } },
    // Parametric 3D solutions
    { id: '3_sol_helix', group: 'Parametric Solutions', name: '3D Damped Helix', mode: 'solution', sol: { x: 'c1*exp(-0.25*t)*cos(2.5*t)', y: 'c1*exp(-0.25*t)*sin(2.5*t)', z: 'c3*exp(-0.6*t)' }, c: { c1: 2.6, c2: 1.0, c3: 2.8 } },
  ],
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
