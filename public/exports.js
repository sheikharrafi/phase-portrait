/**
 * PhaseLab pure vector, data & code exporters.
 * Zero DOM dependencies — tested directly via node:test.
 */

import { fmt } from './math.js';

export function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function niceTickStep(span) {
  const raw = Math.max(span, 1e-6) / 8;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const frac = raw / pow;
  if (frac <= 1.2) return pow;
  if (frac <= 2.5) return 2 * pow;
  if (frac <= 5.5) return 5 * pow;
  return 10 * pow;
}

/**
 * Generates a crisp, publication-grade standalone SVG of the current 2D / Slope / 1D plot.
 */
export function generateSvgExport({
  width = 800,
  height = 560,
  title = 'PhaseLab Plot',
  subtitle = '',
  bounds = { xMin: -5, xMax: 5, yMin: -4, yMax: 4 },
  fieldSegments = [],
  nullclineSegments = [],
  trajectories = [],
  equilibria = [],
  phaseLine = null,
} = {}) {
  const padL = 54;
  const padR = 26;
  const padT = subtitle ? 64 : 48;
  const padB = 46;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const { xMin, xMax, yMin, yMax } = bounds;
  const sx = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const sy = (y) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const lines = [];
  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  lines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
  );
  lines.push(`<defs><clipPath id="plotClip"><rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}"/></clipPath><marker id="axArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L7 4L1 7z" fill="#1e293b"/></marker></defs>`);
  lines.push(`<rect width="${width}" height="${height}" fill="#ffffff"/>`);
  lines.push(
    `<text x="${padL}" y="26" font-family="Georgia, serif" font-size="18" font-weight="700" fill="#0f172a">${escapeXml(title)}</text>`
  );
  if (subtitle) {
    lines.push(
      `<text x="${padL}" y="46" font-family="ui-monospace, Menlo, monospace" font-size="12" fill="#475569">${escapeXml(subtitle)}</text>`
    );
  }

  if (phaseLine) {
    // 1D phase line + dx/dt graph
    const { xMin: lx0, xMax: lx1, curvePts = [], roots = [] } = phaseLine;
    const ys = curvePts.map((p) => p.y).filter(Number.isFinite);
    const maxY = Math.max(1, ...ys.map(Math.abs)) * 1.15;
    const mapX = (x) => padL + ((x - lx0) / (lx1 - lx0)) * plotW;
    const mapY = (y) => padT + ((maxY - y) / (2 * maxY)) * (plotH - 60);
    const lineY = padT + plotH - 22;

    lines.push(`<rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH - 60}" fill="#fafaf9" stroke="#cbd5e1"/>`);
    lines.push(`<line x1="${padL}" y1="${mapY(0).toFixed(1)}" x2="${padL + plotW}" y2="${mapY(0).toFixed(1)}" stroke="#1e293b" stroke-width="1.5"/>`);
    if (curvePts.length > 1) {
      const d = curvePts
        .filter((p) => Number.isFinite(p.y))
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`)
        .join(' ');
      lines.push(`<path d="${d}" fill="none" stroke="#1d4ed8" stroke-width="2.4" clip-path="url(#plotClip)"/>`);
    }
    lines.push(`<line x1="${padL}" y1="${lineY}" x2="${padL + plotW}" y2="${lineY}" stroke="#0f172a" stroke-width="2.2" marker-end="url(#axArrow)"/>`);
    for (const r of roots) {
      const rx = mapX(r.x).toFixed(1);
      const fill = r.kind === 'stable' ? '#15803d' : (r.kind === 'unstable' ? '#ffffff' : '#d97706');
      const stroke = r.kind === 'stable' ? '#15803d' : (r.kind === 'unstable' ? '#dc2626' : '#d97706');
      lines.push(`<circle cx="${rx}" cy="${lineY}" r="6" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`);
      lines.push(`<text x="${rx}" y="${lineY + 18}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" fill="#0f172a">${escapeXml(fmt(r.x, 2))}</text>`);
    }
  } else {
    // Grid & ticks
    const stepX = niceTickStep(xMax - xMin);
    const stepY = niceTickStep(yMax - yMin);
    lines.push(`<g stroke="#e2e8f0" stroke-width="1">`);
    for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax + 1e-9; x += stepX) {
      const px = sx(x).toFixed(1);
      lines.push(`<line x1="${px}" y1="${padT}" x2="${px}" y2="${padT + plotH}"/>`);
    }
    for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax + 1e-9; y += stepY) {
      const py = sy(y).toFixed(1);
      lines.push(`<line x1="${padL}" y1="${py}" x2="${padL + plotW}" y2="${py}"/>`);
    }
    lines.push(`</g>`);

    // Axes (crisp, bold, with arrowheads)
    const axY = Math.min(padT + plotH, Math.max(padT, sy(0)));
    const axX = Math.min(padL + plotW, Math.max(padL, sx(0)));
    lines.push(`<g stroke="#1e293b" stroke-width="1.6">`);
    lines.push(`<line x1="${padL}" y1="${axY.toFixed(1)}" x2="${padL + plotW}" y2="${axY.toFixed(1)}" marker-end="url(#axArrow)"/>`);
    lines.push(`<line x1="${axX.toFixed(1)}" y1="${padT + plotH}" x2="${axX.toFixed(1)}" y2="${padT}" marker-end="url(#axArrow)"/>`);
    lines.push(`</g>`);

    // Tick labels
    lines.push(`<g font-family="ui-monospace, Menlo, monospace" font-size="10.5" fill="#334155">`);
    for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax + 1e-9; x += stepX) {
      if (Math.abs(x) < 1e-9) continue;
      lines.push(`<text x="${sx(x).toFixed(1)}" y="${padT + plotH + 16}" text-anchor="middle">${escapeXml(fmt(x, 2))}</text>`);
    }
    for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax + 1e-9; y += stepY) {
      if (Math.abs(y) < 1e-9) continue;
      lines.push(`<text x="${padL - 8}" y="${(sy(y) + 3.5).toFixed(1)}" text-anchor="end">${escapeXml(fmt(y, 2))}</text>`);
    }
    lines.push(`</g>`);

    lines.push(`<g clip-path="url(#plotClip)">`);
    // Vector / slope field segments
    if (fieldSegments.length) {
      lines.push(`<g stroke="#8e96a3" stroke-width="1.15" stroke-linecap="round">`);
      for (const seg of fieldSegments) {
        lines.push(
          `<line x1="${sx(seg.x1).toFixed(1)}" y1="${sy(seg.y1).toFixed(1)}" x2="${sx(seg.x2).toFixed(1)}" y2="${sy(seg.y2).toFixed(1)}"/>`
        );
      }
      lines.push(`</g>`);
    }

    // Nullclines
    for (const seg of nullclineSegments) {
      const color = seg.axis === 'x' ? '#15803d' : '#d97706';
      lines.push(
        `<line x1="${sx(seg.x1).toFixed(1)}" y1="${sy(seg.y1).toFixed(1)}" x2="${sx(seg.x2).toFixed(1)}" y2="${sy(seg.y2).toFixed(1)}" stroke="${color}" stroke-width="1.7" stroke-dasharray="5 4"/>`
      );
    }

    // Trajectories
    for (const traj of trajectories) {
      const pts = traj.points || [];
      if (pts.length < 2) continue;
      const color = traj.color || (traj.isUser ? '#dc2626' : '#1d4ed8');
      const sw = traj.isUser ? 2.5 : 1.75;
      const d = pts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`)
        .join(' ');
      lines.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`);
    }

    // Equilibria markers
    for (const eq of equilibria) {
      const ex = sx(eq.x).toFixed(1);
      const ey = sy(eq.y).toFixed(1);
      const stable = eq.typeKey === 'sink' || eq.typeKey === 'spiral_sink';
      const fill = stable ? '#15803d' : '#ffffff';
      const stroke = stable ? '#15803d' : (eq.typeKey === 'center' ? '#d97706' : '#dc2626');
      lines.push(`<circle cx="${ex}" cy="${ey}" r="5.2" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`);
    }
    lines.push(`</g>`);

    lines.push(`<rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="none" stroke="#c8cdd6" stroke-width="1"/>`);
    lines.push(`<text x="${padL + plotW / 2}" y="${height - 10}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#1b1c1f">x</text>`);
    lines.push(`<text x="16" y="${padT + plotH / 2}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#1b1c1f">y</text>`);
  }

  lines.push(
    `<text x="${width - padR}" y="${height - 8}" text-anchor="end" font-family="ui-sans-serif, sans-serif" font-size="10" fill="#8b909a">phaselab.skrafi.dev</text>`
  );
  lines.push(`</svg>`);
  return lines.join('\n');
}

/**
 * Generates clean CSV numerical output for trajectories or Euler method tables.
 */
export function generateCsvExport({ mode = '2d', dim = 2, trajectories = [], eulerRows = [] } = {}) {
  if (mode === 'slope' && eulerRows.length > 0) {
    const out = ['step,x,y,dy_dx,delta_y'];
    for (const r of eulerRows) {
      out.push(`${r.step},${r.x},${r.y},${Number.isFinite(r.slope) ? r.slope : ''},${Number.isFinite(r.dy) ? r.dy : ''}`);
    }
    return out.join('\n') + '\n';
  }
  const header = dim === 3 ? 'curve_id,t,x,y,z' : (mode === 'slope' ? 'curve_id,x,y' : 'curve_id,t,x,y');
  const out = [header];
  trajectories.forEach((traj, idx) => {
    const pts = traj.points || [];
    for (const p of pts) {
      if (dim === 3) {
        out.push(`${idx + 1},${Number(p.t ?? 0).toFixed(5)},${Number(p.x).toFixed(6)},${Number(p.y).toFixed(6)},${Number(p.z ?? 0).toFixed(6)}`);
      } else if (mode === 'slope') {
        out.push(`${idx + 1},${Number(p.x).toFixed(6)},${Number(p.y).toFixed(6)}`);
      } else {
        out.push(`${idx + 1},${Number(p.t ?? 0).toFixed(5)},${Number(p.x).toFixed(6)},${Number(p.y).toFixed(6)}`);
      }
    }
  });
  return out.join('\n') + '\n';
}

function toPythonExpr(expr) {
  return String(expr ?? '0')
    .replace(/\^/g, '**')
    .replace(/\bln\(/gi, 'np.log(')
    .replace(/\blog\(/gi, 'np.log(')
    .replace(/\bsin\(/gi, 'np.sin(')
    .replace(/\bcos\(/gi, 'np.cos(')
    .replace(/\btan\(/gi, 'np.tan(')
    .replace(/\basin\(/gi, 'np.arcsin(')
    .replace(/\bacos\(/gi, 'np.arccos(')
    .replace(/\batan\(/gi, 'np.arctan(')
    .replace(/\bsinh\(/gi, 'np.sinh(')
    .replace(/\bcosh\(/gi, 'np.cosh(')
    .replace(/\btanh\(/gi, 'np.tanh(')
    .replace(/\bexp\(/gi, 'np.exp(')
    .replace(/\bsqrt\(/gi, 'np.sqrt(')
    .replace(/\babs\(/gi, 'np.abs(')
    .replace(/\bpi\b/gi, 'np.pi');
}

/**
 * Generates a runnable Python (NumPy + SciPy + Matplotlib) script matching the current system.
 */
export function generatePythonExport({
  mode = 'matrix',
  dim = 2,
  mat2 = [-1, 0, 0, -2],
  mat3 = [-1, 0, 0, 0, -2, 0, 0, 0, -3],
  eq2 = { dx: 'y', dy: '-x' },
  eq3 = { dx: 'y', dy: '-x', dz: '-z' },
  slopeExpr = 'x + y',
  phaseLineExpr = 'x*(2 - x)',
  bounds = { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
  title = 'PhaseLab Export',
} = {}) {
  const safeTitle = String(title).replace(/"/g, '\\"');
  if (mode === 'slope') {
    const pyF = toPythonExpr(slopeExpr);
    return [
      `# Generated by PhaseLab (https://phaselab.skrafi.dev/slope-field/)`,
      `import numpy as np`,
      `import matplotlib.pyplot as plt`,
      `from scipy.integrate import solve_ivp`,
      ``,
      `def f(x, y):`,
      `    return ${pyF}`,
      ``,
      `x = np.linspace(${fmt(bounds.xMin, 2)}, ${fmt(bounds.xMax, 2)}, 22)`,
      `y = np.linspace(${fmt(bounds.yMin, 2)}, ${fmt(bounds.yMax, 2)}, 22)`,
      `X, Y = np.meshgrid(x, y)`,
      `with np.errstate(divide='ignore', invalid='ignore'):`,
      `    S = f(X, Y)`,
      `U = np.ones_like(S)`,
      `V = S`,
      `N = np.hypot(U, V)`,
      `U, V = np.where(np.isfinite(N) & (N > 0), U / N, 0), np.where(np.isfinite(N) & (N > 0), V / N, 0)`,
      ``,
      `plt.figure(figsize=(7, 5))`,
      `plt.quiver(X, Y, U, V, angles='xy', headlength=0, headaxislength=0, color='#6b7280', alpha=0.8)`,
      `for y0 in [-2, -1, 0, 1, 2]:`,
      `    sol = solve_ivp(lambda t, y: [f(t, y[0])], [0, ${fmt(bounds.xMax, 2)}], [y0], max_step=0.05)`,
      `    plt.plot(sol.t, sol.y[0], color='#2f6696', lw=1.6)`,
      `plt.xlim(${fmt(bounds.xMin, 2)}, ${fmt(bounds.xMax, 2)})`,
      `plt.ylim(${fmt(bounds.yMin, 2)}, ${fmt(bounds.yMax, 2)})`,
      `plt.xlabel('x'); plt.ylabel('y')`,
      `plt.title("${safeTitle}")`,
      `plt.grid(True, alpha=0.25)`,
      `plt.tight_layout()`,
      `plt.show()`,
      ``,
    ].join('\n');
  }

  if (mode === '1d') {
    const pyF = toPythonExpr(phaseLineExpr);
    return [
      `# Generated by PhaseLab (https://phaselab.skrafi.dev)`,
      `import numpy as np`,
      `import matplotlib.pyplot as plt`,
      ``,
      `def f(x):`,
      `    return ${pyF}`,
      ``,
      `x = np.linspace(${fmt(bounds.xMin, 2)}, ${fmt(bounds.xMax, 2)}, 400)`,
      `y = f(x)`,
      ``,
      `plt.figure(figsize=(7, 4))`,
      `plt.plot(x, y, color='#2f6696', lw=2, label="f(x)")`,
      `plt.axhline(0, color='#374151', lw=1)`,
      `plt.xlabel('x'); plt.ylabel("dx/dt")`,
      `plt.title("${safeTitle}")`,
      `plt.grid(True, alpha=0.25)`,
      `plt.legend()`,
      `plt.tight_layout()`,
      `plt.show()`,
      ``,
    ].join('\n');
  }

  if (dim === 3) {
    const dx = mode === 'matrix'
      ? `${mat3[0]}*x + ${mat3[1]}*y + ${mat3[2]}*z`
      : toPythonExpr(eq3.dx);
    const dy = mode === 'matrix'
      ? `${mat3[3]}*x + ${mat3[4]}*y + ${mat3[5]}*z`
      : toPythonExpr(eq3.dy);
    const dz = mode === 'matrix'
      ? `${mat3[6]}*x + ${mat3[7]}*y + ${mat3[8]}*z`
      : toPythonExpr(eq3.dz);
    return [
      `# Generated by PhaseLab (https://phaselab.skrafi.dev)`,
      `import numpy as np`,
      `import matplotlib.pyplot as plt`,
      `from scipy.integrate import solve_ivp`,
      ``,
      `def rhs(t, state):`,
      `    x, y, z = state`,
      `    return [${dx}, ${dy}, ${dz}]`,
      ``,
      `t_eval = np.linspace(0, 25, 3000)`,
      `sol = solve_ivp(rhs, [0, 25], [1.0, 1.0, 1.0], t_eval=t_eval, method='RK45')`,
      ``,
      `fig = plt.figure(figsize=(7, 6))`,
      `ax = fig.add_subplot(111, projection='3d')`,
      `ax.plot(sol.y[0], sol.y[1], sol.y[2], lw=1.1, color='#2f6696')`,
      `ax.set_xlabel('x'); ax.set_ylabel('y'); ax.set_zlabel('z')`,
      `ax.set_title("${safeTitle}")`,
      `plt.tight_layout()`,
      `plt.show()`,
      ``,
    ].join('\n');
  }

  const dx = mode === 'matrix' ? `${mat2[0]}*x + ${mat2[1]}*y` : toPythonExpr(eq2.dx);
  const dy = mode === 'matrix' ? `${mat2[2]}*x + ${mat2[3]}*y` : toPythonExpr(eq2.dy);
  return [
    `# Generated by PhaseLab (https://phaselab.skrafi.dev)`,
    `import numpy as np`,
    `import matplotlib.pyplot as plt`,
    `from scipy.integrate import solve_ivp`,
    ``,
    `def rhs(t, state):`,
    `    x, y = state`,
    `    return [${dx}, ${dy}]`,
    ``,
    `x = np.linspace(${fmt(bounds.xMin, 2)}, ${fmt(bounds.xMax, 2)}, 22)`,
    `y = np.linspace(${fmt(bounds.yMin, 2)}, ${fmt(bounds.yMax, 2)}, 22)`,
    `X, Y = np.meshgrid(x, y)`,
    `U, V = rhs(0, (X, Y))`,
    `N = np.hypot(U, V)`,
    `U_n, V_n = np.where(N > 0, U / N, 0), np.where(N > 0, V / N, 0)`,
    ``,
    `plt.figure(figsize=(7, 5.5))`,
    `plt.quiver(X, Y, U_n, V_n, color='#9ca3af', alpha=0.8)`,
    `plt.streamplot(X, Y, U, V, color='#2f6696', density=1.2, linewidth=1.2)`,
    `plt.xlim(${fmt(bounds.xMin, 2)}, ${fmt(bounds.xMax, 2)})`,
    `plt.ylim(${fmt(bounds.yMin, 2)}, ${fmt(bounds.yMax, 2)})`,
    `plt.xlabel('x'); plt.ylabel('y')`,
    `plt.title("${safeTitle}")`,
    `plt.grid(True, alpha=0.2)`,
    `plt.tight_layout()`,
    `plt.show()`,
    ``,
  ].join('\n');
}

/**
 * Generates compilable LaTeX TikZ / pgfplots code for assignments and papers.
 */
export function generateTikzExport({
  title = 'PhaseLab Plot',
  bounds = { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
  trajectories = [],
  equilibria = [],
  maxCurves = 12,
  maxPointsPerCurve = 120,
} = {}) {
  const safeTitle = String(title).replace(/[%#&_{}]/g, '\\$&');
  const out = [
    `% Generated by PhaseLab (https://phaselab.skrafi.dev)`,
    `% Requires: \\usepackage{pgfplots}\\pgfplotsset{compat=1.18}`,
    `\\begin{tikzpicture}`,
    `\\begin{axis}[`,
    `  title={${safeTitle}},`,
    `  xlabel={$x$}, ylabel={$y$},`,
    `  xmin=${fmt(bounds.xMin, 2)}, xmax=${fmt(bounds.xMax, 2)},`,
    `  ymin=${fmt(bounds.yMin, 2)}, ymax=${fmt(bounds.yMax, 2)},`,
    `  grid=both, grid style={line width=.2pt, draw=gray!25},`,
    `  axis lines=middle,`,
    `  width=10cm, height=8cm,`,
    `]`,
  ];

  trajectories.slice(0, maxCurves).forEach((traj) => {
    const pts = traj.points || [];
    if (pts.length < 2) return;
    const stride = Math.max(1, Math.ceil(pts.length / maxPointsPerCurve));
    const coords = [];
    for (let i = 0; i < pts.length; i += stride) {
      const p = pts[i];
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      if (p.x < bounds.xMin - 2 || p.x > bounds.xMax + 2 || p.y < bounds.yMin - 2 || p.y > bounds.yMax + 2) continue;
      coords.push(`(${p.x.toFixed(3)},${p.y.toFixed(3)})`);
    }
    if (coords.length < 2) return;
    const color = traj.isUser ? 'red!70!black' : 'blue!70!black';
    const thick = traj.isUser ? 'thick' : 'semithick';
    out.push(`\\addplot[color=${color}, ${thick}, no marks] coordinates {`);
    out.push(`  ${coords.join(' ')}`);
    out.push(`};`);
  });

  if (equilibria.length) {
    for (const eq of equilibria) {
      const stable = eq.typeKey === 'sink' || eq.typeKey === 'spiral_sink';
      const style = stable ? 'only marks, mark=*, mark size=2.4pt, color=green!50!black' : 'only marks, mark=o, mark size=2.6pt, color=red!70!black, thick';
      out.push(`\\addplot[${style}] coordinates { (${eq.x.toFixed(3)},${eq.y.toFixed(3)}) };`);
    }
  }

  out.push(`\\end{axis}`);
  out.push(`\\end{tikzpicture}`);
  return out.join('\n') + '\n';
}

/**
 * Generates a clean responsive iframe embed snippet for teachers & course pages.
 */
export function generateEmbedSnippet({
  origin = 'https://phaselab.skrafi.dev',
  query = '',
  width = '100%',
  height = 520,
  title = 'PhaseLab Interactive Phase Portrait',
} = {}) {
  const safeOrigin = String(origin).replace(/\/+$/, '');
  const cleanQ = String(query || '').replace(/^\?/, '');
  const fullQuery = cleanQ ? `?embed=1&${cleanQ}` : '?embed=1';
  return `<iframe src="${safeOrigin}/${fullQuery}" width="${escapeXml(width)}" height="${Number(height) || 520}" style="border:1px solid #d5d8de;border-radius:8px;width:${escapeXml(width)};max-width:100%;" title="${escapeXml(title)}" loading="lazy" allowfullscreen></iframe>`;
}

/**
 * Decodes a data:image/jpeg;base64,... URL into raw Uint8Array bytes.
 */
export function dataUrlToBytes(dataUrl) {
  const str = String(dataUrl || '');
  const comma = str.indexOf(',');
  const b64 = comma >= 0 ? str.slice(comma + 1) : str;
  if (typeof atob === 'function') {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

function pdfEscape(str) {
  return String(str ?? '')
    .replace(/[^\x20-\x7E]/g, (ch) => {
      const map = { '′': "'", '−': '-', '–': '-', '—': '-', '×': 'x', '≤': '<=', '≥': '>=', '±': '+/-', 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'μ': 'mu', 'σ': 'sigma', 'ρ': 'rho', 'λ': 'lambda', 'π': 'pi', 'Δ': 'Delta', 'ᵀ': '^T', '₁': '1', '₂': '2', '₃': '3', '²': '^2', '³': '^3', '√': 'sqrt' };
      return map[ch] || '?';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Pure-JS PDF 1.4 generator (landscape US Letter 792x612 pt).
 * Embeds a JPEG canvas snapshot using /DCTDecode plus Helvetica header/footer text.
 * Zero external CDN dependencies — fully CSP-safe and offline-ready.
 */
export function generatePdfBytes({
  title = 'PhaseLab Phase Portrait',
  subtitle = '',
  metaLines = [],
  jpegBytes,
  imgWidth = 1200,
  imgHeight = 720,
} = {}) {
  const bytes = jpegBytes instanceof Uint8Array ? jpegBytes : new Uint8Array(0);
  const pageW = 792;
  const pageH = 612;
  const margin = 36;
  const headerTop = pageH - margin;
  const imgBoxTop = headerTop - (metaLines.length > 0 ? 78 : 54);
  const imgBoxBottom = margin + 26;
  const availW = pageW - margin * 2;
  const availH = Math.max(120, imgBoxTop - imgBoxBottom);

  const safeW = Math.max(1, Number(imgWidth) || 1200);
  const safeH = Math.max(1, Number(imgHeight) || 720);
  const scale = Math.min(availW / safeW, availH / safeH);
  const drawW = safeW * scale;
  const drawH = safeH * scale;
  const drawX = margin + (availW - drawW) * 0.5;
  const drawY = imgBoxBottom + (availH - drawH) * 0.5;

  const contentParts = [
    'q',
    '0.11 0.14 0.19 rg',
    'BT /F2 17 Tf',
    `${margin} ${headerTop - 16} Td (${pdfEscape(title)}) Tj ET`,
  ];
  if (subtitle) {
    contentParts.push(
      '0.35 0.39 0.45 rg',
      'BT /F1 10.5 Tf',
      `${margin} ${headerTop - 33} Td (${pdfEscape(subtitle).slice(0, 125)}) Tj ET`
    );
  }
  metaLines.slice(0, 2).forEach((line, i) => {
    contentParts.push(
      '0.26 0.30 0.36 rg',
      'BT /F1 9 Tf',
      `${margin} ${headerTop - 49 - i * 12} Td (${pdfEscape(line).slice(0, 138)}) Tj ET`
    );
  });
  // Thin rule under header
  contentParts.push(
    '0.82 0.85 0.89 RG 0.7 w',
    `${margin} ${imgBoxTop + 8} m ${pageW - margin} ${imgBoxTop + 8} l S`,
  );
  // Subtle frame around plot image
  contentParts.push(
    '0.84 0.87 0.90 RG 0.6 w',
    `${drawX.toFixed(2)} ${drawY.toFixed(2)} ${drawW.toFixed(2)} ${drawH.toFixed(2)} re S`,
  );
  if (bytes.length > 0) {
    contentParts.push(
      'q',
      `${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm`,
      '/Im1 Do',
      'Q'
    );
  }
  // Footer
  contentParts.push(
    '0.45 0.50 0.56 rg',
    'BT /F1 8.5 Tf',
    `${margin} ${margin - 2} Td (Generated with PhaseLab - https://phaselab.skrafi.dev) Tj ET`,
    'Q'
  );

  const enc = new TextEncoder();
  const contentBytes = enc.encode(contentParts.join('\n') + '\n');

  const chunks = [];
  let offset = 0;
  const offsets = [0];
  const pushStr = (s) => {
    const b = enc.encode(s);
    chunks.push(b);
    offset += b.length;
  };
  const pushBytes = (b) => {
    chunks.push(b);
    offset += b.length;
  };
  const startObj = (num) => {
    offsets[num] = offset;
    pushStr(`${num} 0 obj\n`);
  };
  const endObj = () => pushStr('\nendobj\n');

  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>');
  endObj();

  startObj(2);
  pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  endObj();

  startObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] ` +
    `/Resources << /Font << /F1 4 0 R /F2 5 0 R >> /XObject << /Im1 6 0 R >> >> ` +
    `/Contents 7 0 R >>`
  );
  endObj();

  startObj(4);
  pushStr('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  endObj();

  startObj(5);
  pushStr('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  endObj();

  startObj(6);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${Math.round(safeW)} /Height ${Math.round(safeH)} ` +
    `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`
  );
  pushBytes(bytes);
  pushStr('\nendstream');
  endObj();

  startObj(7);
  pushStr(`<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr('endstream');
  endObj();

  const xrefOffset = offset;
  pushStr(`xref\n0 8\n0000000000 65535 f \n`);
  for (let i = 1; i <= 7; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const total = new Uint8Array(offset);
  let pos = 0;
  for (const c of chunks) {
    total.set(c, pos);
    pos += c.length;
  }
  return total;
}

function hexRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
  if (!m) return [0.11, 0.33, 0.85];
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
const rgb = (hex) => hexRgb(hex).map((v) => v.toFixed(3)).join(' ');

/**
 * True vector PDF (no embedded raster image): grid, field segments,
 * nullclines, trajectories and equilibria are drawn with PDF path
 * operators, so the figure stays sharp at any zoom/print size.
 * Accepts the same scene data as generateSvgExport.
 */
export function generateVectorPdfBytes({
  title = 'PhaseLab Plot',
  subtitle = '',
  metaLines = [],
  bounds = { xMin: -5, xMax: 5, yMin: -4, yMax: 4 },
  fieldSegments = [],
  nullclineSegments = [],
  trajectories = [],
  equilibria = [],
  phaseLine = null,
} = {}) {
  const pageW = 792, pageH = 612, margin = 36;
  const headerTop = pageH - margin;
  const plotL = margin + 34, plotR = pageW - margin - 10;
  const plotT = headerTop - (metaLines.length ? 86 : 62);
  const plotB = margin + 34;
  const plotW = plotR - plotL, plotH = plotT - plotB;
  const { xMin, xMax, yMin, yMax } = bounds;
  const sx = (x) => plotL + ((x - xMin) / (xMax - xMin)) * plotW;
  const sy = (y) => plotB + ((y - yMin) / (yMax - yMin)) * plotH;
  const f = (v) => Number(v).toFixed(2);
  const c = ['q', '1 J', '1 j'];
  const text = (x, y, size, font, color, str, align = 'left') => {
    const s = pdfEscape(str);
    const w = s.length * size * 0.52;
    const tx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    c.push(`${rgb(color)} rg`, `BT /${font} ${size} Tf ${f(tx)} ${f(y)} Td (${s}) Tj ET`);
  };
  const line = (x1, y1, x2, y2) => c.push(`${f(x1)} ${f(y1)} m ${f(x2)} ${f(y2)} l S`);
  const clipPlot = () => c.push(`${f(plotL)} ${f(plotB)} ${f(plotW)} ${f(plotH)} re W n`);

  text(margin, headerTop - 16, 17, 'F2', '#1c2430', title);
  if (subtitle) text(margin, headerTop - 33, 10.5, 'F1', '#596475', String(subtitle).slice(0, 125));
  metaLines.slice(0, 2).forEach((l, i) => text(margin, headerTop - 49 - i * 12, 9, 'F1', '#424d5c', String(l).slice(0, 138)));
  c.push(`${rgb('#d1d9e3')} RG 0.7 w`); line(margin, plotT + 10, pageW - margin, plotT + 10);
  // plot background + frame
  c.push(`${rgb('#fafaf9')} rg`, `${f(plotL)} ${f(plotB)} ${f(plotW)} ${f(plotH)} re f`);
  c.push(`${rgb('#c8cdd6')} RG 1 w`, `${f(plotL)} ${f(plotB)} ${f(plotW)} ${f(plotH)} re S`);

  if (phaseLine) {
    const { xMin: lx0, xMax: lx1, curvePts = [], roots = [] } = phaseLine;
    const ys = curvePts.map((p) => p.y).filter(Number.isFinite);
    const maxY = Math.max(1, ...ys.map(Math.abs)) * 1.15;
    const mx = (x) => plotL + ((x - lx0) / (lx1 - lx0)) * plotW;
    const my = (y) => plotB + 34 + ((y + maxY) / (2 * maxY)) * (plotH - 52);
    c.push('q'); clipPlot();
    c.push(`${rgb('#1e293b')} RG 1.2 w`); line(plotL, my(0), plotR, my(0));
    const pts = curvePts.filter((p) => Number.isFinite(p.y));
    if (pts.length > 1) {
      c.push(`${rgb('#1d4ed8')} RG 2.2 w`);
      c.push(pts.map((p, i) => `${f(mx(p.x))} ${f(my(p.y))} ${i ? 'l' : 'm'}`).join(' ') + ' S');
    }
    const lineY = plotB + 16;
    c.push(`${rgb('#0f172a')} RG 2 w`); line(plotL, lineY, plotR, lineY);
    for (const r of roots) {
      const col = r.kind === 'stable' ? '#15803d' : r.kind === 'unstable' ? '#dc2626' : '#d97706';
      c.push(`${rgb(r.kind === 'stable' ? col : '#ffffff')} rg`, `${rgb(col)} RG 2 w`);
      const cx = mx(r.x), rad = 5, k = rad * 0.5523;
      c.push(`${f(cx + rad)} ${f(lineY)} m ${f(cx + rad)} ${f(lineY + k)} ${f(cx + k)} ${f(lineY + rad)} ${f(cx)} ${f(lineY + rad)} c ${f(cx - k)} ${f(lineY + rad)} ${f(cx - rad)} ${f(lineY + k)} ${f(cx - rad)} ${f(lineY)} c ${f(cx - rad)} ${f(lineY - k)} ${f(cx - k)} ${f(lineY - rad)} ${f(cx)} ${f(lineY - rad)} c ${f(cx + k)} ${f(lineY - rad)} ${f(cx + rad)} ${f(lineY - k)} ${f(cx + rad)} ${f(lineY)} c B`);
      text(cx, lineY - 14, 9, 'F1', '#0f172a', fmt(r.x, 2), 'center');
    }
    c.push('Q');
  } else {
    const stepX = niceTickStep(xMax - xMin), stepY = niceTickStep(yMax - yMin);
    c.push(`${rgb('#e2e8f0')} RG 0.7 w`);
    for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax + 1e-9; x += stepX) line(sx(x), plotB, sx(x), plotT);
    for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax + 1e-9; y += stepY) line(plotL, sy(y), plotR, sy(y));
    c.push(`${rgb('#1e293b')} RG 1.4 w`);
    if (yMin < 0 && yMax > 0) line(plotL, sy(0), plotR, sy(0));
    if (xMin < 0 && xMax > 0) line(sx(0), plotB, sx(0), plotT);
    for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax + 1e-9; x += stepX) {
      if (Math.abs(x) > 1e-9) text(sx(x), plotB - 14, 9, 'F1', '#334155', fmt(x, 2), 'center');
    }
    for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax + 1e-9; y += stepY) {
      if (Math.abs(y) > 1e-9) text(plotL - 6, sy(y) - 3, 9, 'F1', '#334155', fmt(y, 2), 'right');
    }
    c.push('q'); clipPlot();
    if (fieldSegments.length) {
      c.push(`${rgb('#8e96a3')} RG 1 w`);
      for (const s of fieldSegments) line(sx(s.x1), sy(s.y1), sx(s.x2), sy(s.y2));
    }
    for (const s of nullclineSegments) {
      c.push(`${rgb(s.axis === 'x' ? '#15803d' : '#d97706')} RG 1.5 w`, '[5 4] 0 d');
      line(sx(s.x1), sy(s.y1), sx(s.x2), sy(s.y2));
      c.push('[] 0 d');
    }
    for (const traj of trajectories) {
      const pts = (traj.points || []).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
      if (pts.length < 2) continue;
      c.push(`${rgb(traj.color || (traj.isUser ? '#dc2626' : '#1d4ed8'))} RG ${traj.isUser ? 2.4 : 1.7} w`);
      c.push(pts.map((p, i) => `${f(sx(p.x))} ${f(sy(p.y))} ${i ? 'l' : 'm'}`).join(' ') + ' S');
    }
    for (const eq of equilibria) {
      const stable = eq.typeKey === 'sink' || eq.typeKey === 'spiral_sink';
      const col = stable ? '#15803d' : eq.typeKey === 'center' ? '#d97706' : '#dc2626';
      const cx = sx(eq.x), cy = sy(eq.y), rad = 5, k = rad * 0.5523;
      c.push(`${rgb(stable ? col : '#ffffff')} rg`, `${rgb(col)} RG 2 w`);
      c.push(`${f(cx + rad)} ${f(cy)} m ${f(cx + rad)} ${f(cy + k)} ${f(cx + k)} ${f(cy + rad)} ${f(cx)} ${f(cy + rad)} c ${f(cx - k)} ${f(cy + rad)} ${f(cx - rad)} ${f(cy + k)} ${f(cx - rad)} ${f(cy)} c ${f(cx - rad)} ${f(cy - k)} ${f(cx - k)} ${f(cy - rad)} ${f(cx)} ${f(cy - rad)} c ${f(cx + k)} ${f(cy - rad)} ${f(cx + rad)} ${f(cy - k)} ${f(cx + rad)} ${f(cy)} c B`);
    }
    c.push('Q');
    text(plotL + plotW / 2, plotB - 26, 12, 'F1', '#1b1c1f', 'x', 'center');
    text(margin + 8, plotB + plotH / 2, 12, 'F1', '#1b1c1f', 'y', 'center');
  }
  text(margin, margin - 2, 8.5, 'F1', '#737d8c', 'Generated with PhaseLab - https://phaselab.skrafi.dev (vector PDF)');
  c.push('Q');

  const enc = new TextEncoder();
  const contentBytes = enc.encode(c.join('\n') + '\n');
  const chunks = []; let offset = 0; const offsets = [0];
  const pushStr = (s) => { const b = enc.encode(s); chunks.push(b); offset += b.length; };
  const pushBytes = (b) => { chunks.push(b); offset += b.length; };
  const startObj = (n) => { offsets[n] = offset; pushStr(`${n} 0 obj\n`); };
  const endObj = () => pushStr('\nendobj\n');
  pushStr('%PDF-1.4\n'); pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  startObj(1); pushStr('<< /Type /Catalog /Pages 2 0 R >>'); endObj();
  startObj(2); pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'); endObj();
  startObj(3);
  pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`);
  endObj();
  startObj(4); pushStr('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'); endObj();
  startObj(5); pushStr('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'); endObj();
  startObj(6);
  pushStr(`<< /Length ${contentBytes.length} >>\nstream\n`); pushBytes(contentBytes); pushStr('endstream'); endObj();
  const xref = offset;
  pushStr('xref\n0 7\n0000000000 65535 f \n');
  for (let i = 1; i <= 6; i++) pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  pushStr(`trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const total = new Uint8Array(offset); let pos = 0;
  for (const ch of chunks) { total.set(ch, pos); pos += ch.length; }
  return total;
}
