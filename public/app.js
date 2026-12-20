import {
  PRESETS,
  findPresetById,
  fmt,
  compileSafeExpr,
  analyze2x2,
  analyze3x3,
  rk4Step,
} from './math.js';

(function () {
  'use strict';

  const STORAGE_KEY = 'phaselab_workstation_history_v1';
  const THEME_KEY = 'phaselab_workstation_theme_v1';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. STATE
  // =========================================================================
  const state = {
    dim: 2,
    mode: 'matrix',
    viewMode: 'phase',
    theme: 'light',
    activePresetId: '2_sink',

    mat2: [-1, 0, 0, -2],
    mat3: [-1, 0, 0, 0, -2, 0, 0, 0, -3],

    eq2: { dx: 'y', dy: '1.2*(1 - x^2)*y - x' },
    eq3: { dx: '2.5*(y - x)', dy: 'x*(7 - 2.5*z) - y', dz: '2.5*x*y - 0.8*z' },
    compiledEq: null,

    sol2: { x: 'c1*exp(-t)', y: 'c2*exp(-2*t)' },
    sol3: { x: 'c1*exp(-0.25*t)*cos(2.5*t)', y: 'c1*exp(-0.25*t)*sin(2.5*t)', z: 'c3*exp(-0.6*t)' },
    constants: { c1: 2.2, c2: 2.6, c3: 2.4 },
    compiledSol: null,

    analysis: null,
    autoTrajs: [],
    userTrajs: [],

    layers: {
      auto: true,
      field: true,
      eigen: true,
      nullclines: false,
    },

    playing: !REDUCED_MOTION,
    simTime: 0,
    speed: 1,
    lastFrameTs: 0,
    lastHudTs: 0,
    lastScrubText: '',

    // 2D camera with frame-rate-independent inertia + spring targets
    cam2: {
      cx: 0, cy: 0, scale: 75,
      vx: 0, vy: 0,
      target: null,
      init: false,
    },

    // 3D orbit camera with inertia + spring targets
    cam3: {
      yaw: -0.68, pitch: 0.42, scale: 58,
      vYaw: 0, vPitch: 0,
      target: null,
      init: false,
    },

    // Multi-touch pointer tracking for pan/orbit + pinch-to-zoom
    pointers: new Map(),
    gesture: {
      moved: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      pinchDist: 0,
      lastMoveTs: 0,
    },

    staticDirty: true,
    rafId: null,
    history: [],
    lastSavedHash: '',
  };

  // =========================================================================
  // 2. CACHED DOM REFERENCES (no getElementById inside 120Hz rAF loop)
  // =========================================================================
  const byId = (id) => document.getElementById(id);
  const el = {
    canvas: byId('simCanvas'),
    workstation: byId('workstation'),
    inspectorPane: byId('inspectorPane'),
    sidebarBackdrop: byId('sidebarBackdrop'),
    mobileMenuBtn: byId('mobileMenuBtn'),
    closeSidebarBtn: byId('closeSidebarBtn'),
    desktopCollapseBtn: byId('desktopCollapseBtn'),
    edgeOpenBtn: byId('edgeOpenBtn'),
    panelTabControl: byId('panelTabControl'),
    panelTabControls: byId('panelTabControls'),
    panelTabAnalysis: byId('panelTabAnalysis'),
    jumpToAnalysisBtn: byId('jumpToAnalysisBtn'),
    backToControlsBtn: byId('backToControlsBtn'),
    quickStabilityText: byId('quickStabilityText'),
    dimControl: byId('dimControl'),
    modeControl: byId('modeControl'),
    presetSelect: byId('presetSelect'),
    matrixGrid: byId('matrixGrid'),
    lhsVec: byId('lhsVec'),
    rhsVec: byId('rhsVec'),
    panelMatrix: byId('panelMatrix'),
    panelEquations: byId('panelEquations'),
    panelSolution: byId('panelSolution'),
    inDx: byId('inDx'),
    inDy: byId('inDy'),
    inDz: byId('inDz'),
    rowDz: byId('rowDz'),
    inSolX: byId('inSolX'),
    inSolY: byId('inSolY'),
    inSolZ: byId('inSolZ'),
    rowSolZ: byId('rowSolZ'),
    rowSliderC3: byId('rowSliderC3'),
    sliderC1: byId('sliderC1'),
    sliderC2: byId('sliderC2'),
    sliderC3: byId('sliderC3'),
    valC1: byId('valC1'),
    valC2: byId('valC2'),
    valC3: byId('valC3'),
    eqError: byId('eqError'),
    solError: byId('solError'),
    diagnosticsSection: byId('diagnosticsSection'),
    nonMatrixNote: byId('nonMatrixNote'),
    nonMatrixTitle: byId('nonMatrixTitle'),
    nonMatrixDesc: byId('nonMatrixDesc'),
    diagDimTag: byId('diagDimTag'),
    stabilityBanner: byId('stabilityBanner'),
    stabilityGlyph: byId('stabilityGlyph'),
    stabilityLabel: byId('stabilityLabel'),
    kpiTrace: byId('kpiTrace'),
    kpiDet: byId('kpiDet'),
    kpiThirdTitle: byId('kpiThirdTitle'),
    kpiThirdVal: byId('kpiThirdVal'),
    kpiRankNull: byId('kpiRankNull'),
    algCharPoly: byId('algCharPoly'),
    algEigenvals: byId('algEigenvals'),
    algEigenvecs: byId('algEigenvecs'),
    algWronskian: byId('algWronskian'),
    algEquilibrium: byId('algEquilibrium'),
    algGenSol: byId('algGenSol'),
    poincareCard: byId('poincareCard'),
    poincareCoords: byId('poincareCoords'),
    poincareDot: byId('poincareDot'),
    seedX: byId('seedX'),
    seedY: byId('seedY'),
    seedZ: byId('seedZ'),
    seedZWrap: byId('seedZWrap'),
    btnAddSeed: byId('btnAddSeed'),
    layerAuto: byId('layerAuto'),
    layerField: byId('layerField'),
    layerEigen: byId('layerEigen'),
    layerNull: byId('layerNull'),
    viewModeGroup: byId('viewModeGroup'),
    cam3dPresets: byId('cam3dPresets'),
    btnPlayPause: byId('btnPlayPause'),
    playPauseIcon: byId('playPauseIcon'),
    playPauseLabel: byId('playPauseLabel'),
    scrubberTimeLabel: byId('scrubberTimeLabel'),
    timeScrubber: byId('timeScrubber'),
    btnSpeed: byId('btnSpeed'),
    historyBadge: byId('historyBadge'),
    drawerCountTag: byId('drawerCountTag'),
    historyList: byId('historyList'),
    historyDrawer: byId('historyDrawer'),
    historyBackdrop: byId('historyBackdrop'),
    iconMoon: byId('iconMoon'),
    iconSun: byId('iconSun'),
    toast: byId('toast'),
  };

  const ctx = el.canvas.getContext('2d', { alpha: false });
  // Offscreen static layer cache: blits grid, field, nullclines, curves in ~0.1ms!
  const staticCanvas = document.createElement('canvas');
  const sctx = staticCanvas.getContext('2d', { alpha: false });
  let viewW = 1;
  let viewH = 1;
  let dpr = 1;

  // =========================================================================
  // 3. VECTOR FIELD & RK4 TRAJECTORY ENGINE
  // =========================================================================
  function evalDerivative(x, y, z = 0) {
    if (state.mode === 'matrix') {
      if (state.dim === 2) {
        const [a, b, c, d] = state.mat2;
        return { dx: a * x + b * y, dy: c * x + d * y, dz: 0 };
      }
      const [a, b, c, d, e, f, g, h, i] = state.mat3;
      return {
        dx: a * x + b * y + c * z,
        dy: d * x + e * y + f * z,
        dz: g * x + h * y + i * z,
      };
    }
    if (state.mode === 'equations' && state.compiledEq) {
      try {
        const dx = state.compiledEq.fx(x, y, z, 0);
        const dy = state.compiledEq.fy(x, y, z, 0);
        const dz = state.dim === 3 ? state.compiledEq.fz(x, y, z, 0) : 0;
        if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(dz)) {
          return { dx: 0, dy: 0, dz: 0 };
        }
        return { dx, dy, dz };
      } catch {
        return { dx: 0, dy: 0, dz: 0 };
      }
    }
    return { dx: 0, dy: 0, dz: 0 };
  }

  function integrateRK4(x0, y0, z0 = 0, isUser = false, forwardOnly = false) {
    const baseDt = state.dim === 2 ? 0.016 : 0.018;
    const maxSteps = forwardOnly ? 1400 : (state.dim === 2 ? 680 : 560);
    const escapeR = 40;

    const fwd = [{ x: x0, y: y0, z: z0, t: 0 }];
    let fx = x0, fy = y0, fz = z0, ft = 0;
    for (let s = 0; s < maxSteps; s++) {
      const v = evalDerivative(fx, fy, fz);
      const spd = Math.hypot(v.dx, v.dy, v.dz);
      if (spd < 1e-5) break;
      const h = spd > 14 ? baseDt * (14 / spd) : baseDt;
      const nxt = rk4Step(evalDerivative, fx, fy, fz, h);
      if (!Number.isFinite(nxt.x) || !Number.isFinite(nxt.y) || !Number.isFinite(nxt.z)) break;
      if (Math.hypot(nxt.x, nxt.y, nxt.z) > escapeR) {
        fwd.push({ x: nxt.x, y: nxt.y, z: nxt.z, t: ft + h });
        break;
      }
      fx = nxt.x; fy = nxt.y; fz = nxt.z; ft += h;
      fwd.push({ x: fx, y: fy, z: fz, t: ft });
    }

    const bwd = [];
    if (!forwardOnly) {
      let bx = x0, by = y0, bz = z0, bt = 0;
      for (let s = 0; s < maxSteps; s++) {
        const v = evalDerivative(bx, by, bz);
        const spd = Math.hypot(v.dx, v.dy, v.dz);
        if (spd < 1e-5) break;
        const h = spd > 14 ? baseDt * (14 / spd) : baseDt;
        const prv = rk4Step(evalDerivative, bx, by, bz, -h);
        if (!Number.isFinite(prv.x) || !Number.isFinite(prv.y) || !Number.isFinite(prv.z)) break;
        if (Math.hypot(prv.x, prv.y, prv.z) > escapeR) {
          bwd.push({ x: prv.x, y: prv.y, z: prv.z, t: bt - h });
          break;
        }
        bx = prv.x; by = prv.y; bz = prv.z; bt -= h;
        bwd.push({ x: bx, y: by, z: bz, t: bt });
      }
      bwd.reverse();
    }
    return {
      x0, y0, z0,
      pts: bwd.concat(fwd),
      seedIdx: bwd.length,
      isUser,
      isActiveSol: false,
      phase: Math.random() * 8,
    };
  }

  function sampleParametricCurve(c1, c2, c3, isActiveSol = false) {
    const tMin = -3.5;
    const tMax = 5.5;
    const steps = 400;
    const dt = (tMax - tMin) / steps;
    const pts = [];
    let seedIdx = 0;

    for (let k = 0; k <= steps; k++) {
      const t = tMin + k * dt;
      if (t <= 0) seedIdx = pts.length;
      try {
        const x = state.compiledSol.fx(t, c1, c2, c3);
        const y = state.compiledSol.fy(t, c1, c2, c3);
        const z = state.dim === 3 ? state.compiledSol.fz(t, c1, c2, c3) : 0;
        if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) && Math.hypot(x, y, z) < 60) {
          pts.push({ x, y, z, t });
        }
      } catch {
        // skip singular points
      }
    }

    const seed = pts[seedIdx] || { x: 0, y: 0, z: 0 };
    return {
      x0: seed.x,
      y0: seed.y,
      z0: seed.z,
      pts,
      seedIdx,
      isUser: false,
      isActiveSol,
      phase: isActiveSol ? 0 : Math.random() * 6,
    };
  }

  function rebuildTrajectories() {
    if (state.mode === 'solution') {
      if (!state.compiledSol) return;
      const fam = [];
      if (state.layers.auto) {
        if (state.dim === 2) {
          const vals = [-2.4, -1.2, 1.2, 2.4];
          for (const v1 of vals) {
            for (const v2 of vals) fam.push(sampleParametricCurve(v1, v2, 0, false));
          }
        } else {
          const vals3 = [-2.0, 2.0];
          for (const v1 of vals3) {
            for (const v2 of vals3) {
              for (const v3 of vals3) fam.push(sampleParametricCurve(v1, v2, v3, false));
            }
          }
        }
      }
      fam.push(sampleParametricCurve(state.constants.c1, state.constants.c2, state.constants.c3, true));
      state.autoTrajs = fam;
      state.staticDirty = true;
      return;
    }

    if (!state.layers.auto) {
      state.autoTrajs = [];
    } else if (state.dim === 2) {
      const seeds = [];
      const rings = [1.35, 2.75];
      const angles = [0.35, 1.15, 1.95, 2.75, -0.35, -1.15, -1.95, -2.75];
      for (const r of rings) {
        for (const ang of angles) {
          seeds.push([r * Math.cos(ang), r * Math.sin(ang), 0]);
        }
      }
      // Extra quadrant seeds for Lotka-Volterra (first quadrant focus)
      if (state.activePresetId === '2_lotka') {
        seeds.push([0.8, 0.8, 0], [1.2, 1.0, 0], [2.2, 1.2, 0], [3.1, 2.2, 0], [0.5, 2.5, 0]);
      } else {
        seeds.push([2.4, 0.3, 0], [-2.4, -0.3, 0], [0.3, 2.4, 0], [-0.3, -2.4, 0]);
      }
      state.autoTrajs = seeds.map((s) => integrateRK4(s[0], s[1], 0, false));
    } else {
      const isChaotic = state.activePresetId === '3_lorenz' || state.activePresetId === '3_rossler';
      const seeds3 = [];
      if (state.activePresetId === '3_lorenz') {
        seeds3.push([0.6, 0.8, 1.4], [-0.6, -0.8, 1.4]);
      } else if (state.activePresetId === '3_rossler') {
        seeds3.push([0.8, 0.2, 0.1], [-0.8, 0.6, 0.1]);
      } else {
        const r = 2.4;
        const lats = [-0.65, 0, 0.65];
        const lons = [0.4, 1.97, 3.54, 5.11];
        for (const phi of lats) {
          for (const theta of lons) {
            seeds3.push([
              r * Math.cos(phi) * Math.cos(theta),
              r * Math.cos(phi) * Math.sin(theta),
              r * Math.sin(phi),
            ]);
          }
        }
      }
      state.autoTrajs = seeds3.map((s) => integrateRK4(s[0], s[1], s[2], false, isChaotic));
    }

    state.userTrajs = state.userTrajs.map((tr) => integrateRK4(tr.x0, tr.y0, tr.z0, true));
    state.staticDirty = true;
  }

  // =========================================================================
  // 4. HIGH-SPEED OFFSCREEN CACHED 2D / 3D RENDERER (120Hz capable)
  // =========================================================================
  function getColors() {
    const dark = state.theme === 'dark';
    return {
      bg: dark ? '#121417' : '#fcfcfa',
      gridMinor: dark ? 'rgba(148, 163, 184, 0.13)' : 'rgba(182, 190, 182, 0.42)',
      axis: dark ? '#9aa4b2' : '#475569',
      text: dark ? '#8f99a8' : '#5f6874',
      cobalt: dark ? '#7db4e8' : '#2563a8',
      cobaltSoft: dark ? 'rgba(125, 180, 232, 0.62)' : 'rgba(37, 99, 168, 0.62)',
      crimson: dark ? '#e2837f' : '#c2413c',
      emerald: dark ? '#68c08a' : '#2d7049',
      amber: dark ? '#ebb25b' : '#b45309',
      field: dark ? 'rgba(154, 164, 178, 0.25)' : 'rgba(85, 98, 112, 0.26)',
      cubeWire: dark ? 'rgba(120, 130, 145, 0.42)' : 'rgba(140, 150, 160, 0.48)',
      legendBg: dark ? 'rgba(24, 27, 32, 0.88)' : 'rgba(252, 252, 250, 0.90)',
      legendBorder: dark ? '#343b46' : '#d6d6ce',
    };
  }

  function mathTo2D(x, y) {
    return {
      px: viewW * 0.5 + (x - state.cam2.cx) * state.cam2.scale,
      py: viewH * 0.5 - (y - state.cam2.cy) * state.cam2.scale,
    };
  }

  function screenTo2D(px, py) {
    return {
      x: state.cam2.cx + (px - viewW * 0.5) / state.cam2.scale,
      y: state.cam2.cy - (py - viewH * 0.5) / state.cam2.scale,
    };
  }

  function project3D(x, y, z) {
    const { yaw, pitch, scale } = state.cam3;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    const x1 = x * cy - y * sy;
    const y1 = x * sy + y * cy;
    const y2 = y1 * sp + z * cp;
    const depth = y1 * cp - z * sp;
    const fov = 18;
    const persp = fov / Math.max(4, fov - depth);

    return {
      px: viewW * 0.5 + x1 * scale * persp,
      py: viewH * 0.5 - y2 * scale * persp,
      depth,
      persp,
    };
  }

  // Zero save/restore arrowhead for maximum 120Hz throughput
  function drawArrowHead(c, px, py, angle, size, color) {
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const tipX = px + ca * size;
    const tipY = py + sa * size;
    const backX = -size * 0.65;
    const wingY = size * 0.46;
    const notchX = -size * 0.34;

    c.fillStyle = color;
    c.beginPath();
    c.moveTo(tipX, tipY);
    c.lineTo(px + backX * ca - wingY * sa, py + backX * sa + wingY * ca);
    c.lineTo(px + notchX * ca, py + notchX * sa);
    c.lineTo(px + backX * ca + wingY * sa, py + backX * sa - wingY * ca);
    c.closePath();
    c.fill();
  }

  function niceStep(scale) {
    const raw = 70 / scale;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / mag;
    if (n < 1.5) return mag;
    if (n < 3.5) return 2 * mag;
    if (n < 7.5) return 5 * mag;
    return 10 * mag;
  }

  function renderStatic2D(c, C) {
    const tl = screenTo2D(0, 0);
    const br = screenTo2D(viewW, viewH);
    const step = niceStep(state.cam2.scale);

    const sx = Math.floor(tl.x / step) * step;
    const ex = Math.ceil(br.x / step) * step;
    const sy = Math.floor(br.y / step) * step;
    const ey = Math.ceil(tl.y / step) * step;

    // Grid lines
    c.strokeStyle = C.gridMinor;
    c.lineWidth = 1;
    c.beginPath();
    for (let gx = sx; gx <= ex; gx += step) {
      const px = Math.round(viewW * 0.5 + (gx - state.cam2.cx) * state.cam2.scale) + 0.5;
      c.moveTo(px, 0); c.lineTo(px, viewH);
    }
    for (let gy = sy; gy <= ey; gy += step) {
      const py = Math.round(viewH * 0.5 - (gy - state.cam2.cy) * state.cam2.scale) + 0.5;
      c.moveTo(0, py); c.lineTo(viewW, py);
    }
    c.stroke();

    // Axes
    const orig = mathTo2D(0, 0);
    c.strokeStyle = C.axis;
    c.lineWidth = 1.4;
    c.beginPath();
    if (orig.py >= 0 && orig.py <= viewH) { c.moveTo(0, orig.py); c.lineTo(viewW, orig.py); }
    if (orig.px >= 0 && orig.px <= viewW) { c.moveTo(orig.px, 0); c.lineTo(orig.px, viewH); }
    c.stroke();

    // Axis ticks
    c.fillStyle = C.text;
    c.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
    c.textAlign = 'center';
    c.textBaseline = 'top';
    const yLab = Math.min(Math.max(orig.py + 6, 8), viewH - 18);
    for (let gx = sx; gx <= ex; gx += step) {
      if (Math.abs(gx) < step * 0.25) continue;
      const px = viewW * 0.5 + (gx - state.cam2.cx) * state.cam2.scale;
      c.fillText(fmt(gx, 3), px, yLab);
    }
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    const xLab = Math.min(Math.max(orig.px - 7, 30), viewW - 8);
    for (let gy = sy; gy <= ey; gy += step) {
      if (Math.abs(gy) < step * 0.25) continue;
      const py = viewH * 0.5 - (gy - state.cam2.cy) * state.cam2.scale;
      c.fillText(fmt(gy, 3), xLab, py);
    }

    // Subtle Desmos-style axis variable names (x, y)
    c.fillStyle = C.axis;
    c.font = 'italic 600 13px "STIX Two Text", Georgia, serif';
    if (orig.py >= 16 && orig.py <= viewH - 18) {
      c.textAlign = 'right';
      c.textBaseline = 'bottom';
      c.fillText('x', viewW - 10, orig.py - 6);
    }
    if (orig.px >= 18 && orig.px <= viewW - 18) {
      c.textAlign = 'left';
      c.textBaseline = 'top';
      c.fillText('y', orig.px + 8, 10);
    }

    // Vector field (batched line path + fast arrowheads)
    if (state.layers.field && state.mode !== 'solution') {
      const sp = viewW < 520 ? 38 : 34;
      const halfLen = 7;
      const arrows = [];
      c.strokeStyle = C.field;
      c.lineWidth = 1.15;
      c.beginPath();
      for (let px = sp * 0.5; px < viewW; px += sp) {
        for (let py = sp * 0.5; py < viewH; py += sp) {
          const m = screenTo2D(px, py);
          const { dx, dy } = evalDerivative(m.x, m.y, 0);
          const mag = Math.hypot(dx, dy);
          if (mag < 1e-6) continue;
          const ang = Math.atan2(-dy, dx);
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const x1 = px - halfLen * ca, y1 = py - halfLen * sa;
          const x2 = px + halfLen * ca, y2 = py + halfLen * sa;
          c.moveTo(x1, y1);
          c.lineTo(x2, y2);
          arrows.push([x2, y2, ang]);
        }
      }
      c.stroke();
      for (let i = 0; i < arrows.length; i++) {
        drawArrowHead(c, arrows[i][0], arrows[i][1], arrows[i][2], 3.8, C.field);
      }
    }

    // Nullclines via Marching Squares (cached statically until camera/eq changes!)
    if (state.layers.nullclines && state.mode !== 'solution') {
      const cell = 12;
      const cols = Math.ceil(viewW / cell) + 1;
      const rows = Math.ceil(viewH / cell) + 1;
      const gX = Array.from({ length: rows }, () => new Float64Array(cols));
      const gY = Array.from({ length: rows }, () => new Float64Array(cols));
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const m = screenTo2D(col * cell, r * cell);
          const v = evalDerivative(m.x, m.y, 0);
          gX[r][col] = v.dx;
          gY[r][col] = v.dy;
        }
      }
      const drawContour = (grid, color) => {
        c.save();
        c.strokeStyle = color;
        c.lineWidth = 1.75;
        c.setLineDash([5, 4]);
        c.beginPath();
        for (let r = 0; r < rows - 1; r++) {
          for (let col = 0; col < cols - 1; col++) {
            const v00 = grid[r][col], v10 = grid[r][col + 1];
            const v11 = grid[r + 1][col + 1], v01 = grid[r + 1][col];
            const pts = [];
            const x0 = col * cell, y0 = r * cell;
            if ((v00 <= 0 && v10 > 0) || (v00 >= 0 && v10 < 0)) pts.push([x0 + (v00 / (v00 - v10)) * cell, y0]);
            if ((v10 <= 0 && v11 > 0) || (v10 >= 0 && v11 < 0)) pts.push([x0 + cell, y0 + (v10 / (v10 - v11)) * cell]);
            if ((v01 <= 0 && v11 > 0) || (v01 >= 0 && v11 < 0)) pts.push([x0 + (v01 / (v01 - v11)) * cell, y0 + cell]);
            if ((v00 <= 0 && v01 > 0) || (v00 >= 0 && v01 < 0)) pts.push([x0, y0 + (v00 / (v00 - v01)) * cell]);
            if (pts.length === 2) {
              c.moveTo(pts[0][0], pts[0][1]);
              c.lineTo(pts[1][0], pts[1][1]);
            }
          }
        }
        c.stroke();
        c.restore();
      };
      drawContour(gX, C.emerald);
      drawContour(gY, C.amber);
    }

    // Eigenvector invariant lines
    if (state.layers.eigen && state.mode === 'matrix' && state.analysis) {
      const maxR = Math.hypot(viewW, viewH) / state.cam2.scale + 4;
      state.analysis.eigenLines.forEach((ev, idx) => {
        const norm = Math.hypot(ev.vx, ev.vy);
        if (norm < 1e-8) return;
        const ux = ev.vx / norm, uy = ev.vy / norm;
        const color = idx === 0 ? C.crimson : C.emerald;
        const p1 = mathTo2D(-ux * maxR, -uy * maxR);
        const p2 = mathTo2D(ux * maxR, uy * maxR);

        c.save();
        c.strokeStyle = color;
        c.lineWidth = 1.65;
        c.setLineDash([6, 4]);
        c.beginPath();
        c.moveTo(p1.px, p1.py); c.lineTo(p2.px, p2.py);
        c.stroke();
        c.restore();

        if (Math.abs(ev.lambda) > 1e-7) {
          for (const d of [1.4, 2.7]) {
            for (const sgn of [1, -1]) {
              const scr = mathTo2D(sgn * ux * d, sgn * uy * d);
              if (scr.px < 0 || scr.px > viewW || scr.py < 0 || scr.py > viewH) continue;
              const dir = ev.lambda > 0 ? sgn : -sgn;
              drawArrowHead(c, scr.px, scr.py, Math.atan2(-(dir * uy), dir * ux), 6, color);
            }
          }
        }
      });
    }

    // Trajectory curves + arrowheads + seed dots
    const all = [...state.autoTrajs, ...state.userTrajs];
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let t = 0; t < all.length; t++) {
      const tr = all[t];
      const pts = tr.pts;
      if (pts.length < 2) continue;
      const color = tr.isActiveSol ? C.amber : (tr.isUser ? C.crimson : C.cobaltSoft);
      c.strokeStyle = color;
      c.lineWidth = (tr.isActiveSol || tr.isUser) ? 2.35 : 1.55;

      c.beginPath();
      let dist = 0;
      let prevX = 0, prevY = 0;
      const heads = [];
      for (let i = 0; i < pts.length; i++) {
        const px = viewW * 0.5 + (pts[i].x - state.cam2.cx) * state.cam2.scale;
        const py = viewH * 0.5 - (pts[i].y - state.cam2.cy) * state.cam2.scale;
        if (i === 0) {
          c.moveTo(px, py);
        } else {
          c.lineTo(px, py);
          const seg = Math.hypot(px - prevX, py - prevY);
          dist += seg;
          if (dist >= 115 && seg > 0.5) {
            dist = 0;
            if (px >= 8 && px <= viewW - 8 && py >= 8 && py <= viewH - 8) {
              heads.push([px, py, Math.atan2(py - prevY, px - prevX)]);
            }
          }
        }
        prevX = px; prevY = py;
      }
      c.stroke();

      for (let hIdx = 0; hIdx < heads.length; hIdx++) {
        drawArrowHead(c, heads[hIdx][0], heads[hIdx][1], heads[hIdx][2], 5.2, tr.isActiveSol ? C.amber : (tr.isUser ? C.crimson : C.cobalt));
      }

      if (tr.isUser || tr.isActiveSol) {
        const sp = mathTo2D(tr.x0, tr.y0);
        c.beginPath();
        c.arc(sp.px, sp.py, 4.2, 0, Math.PI * 2);
        c.fillStyle = tr.isActiveSol ? C.amber : C.crimson;
        c.fill();
        c.lineWidth = 1.6;
        c.strokeStyle = C.bg;
        c.stroke();
      }
    }

    // Origin equilibrium dot (filled = asymptotically stable, hollow = unstable/saddle/center)
    if (state.mode === 'matrix') {
      const isStable = state.analysis && state.analysis.statusClass === 'status-stable';
      c.beginPath();
      c.arc(orig.px, orig.py, 4.9, 0, Math.PI * 2);
      c.fillStyle = isStable ? C.emerald : C.bg;
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = isStable ? C.bg : C.crimson;
      c.stroke();
    }

    // Subtle bottom-left key ONLY when Nullclines layer is turned on
    if (state.layers.nullclines && state.mode !== 'solution' && viewW > 300) {
      const lx = 12, ly = viewH - 42, lw = 166, lh = 28;
      c.save();
      c.fillStyle = C.legendBg;
      c.strokeStyle = C.legendBorder;
      c.lineWidth = 1;
      c.beginPath();
      c.roundRect ? c.roundRect(lx, ly, lw, lh, 5) : c.rect(lx, ly, lw, lh);
      c.fill();
      c.stroke();

      c.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.setLineDash([4, 3]);
      c.lineWidth = 1.8;

      c.strokeStyle = C.emerald;
      c.beginPath(); c.moveTo(lx + 9, ly + lh / 2); c.lineTo(lx + 27, ly + lh / 2); c.stroke();
      c.fillStyle = C.text;
      c.fillText("x′=0", lx + 32, ly + lh / 2);

      c.strokeStyle = C.amber;
      c.beginPath(); c.moveTo(lx + 84, ly + lh / 2); c.lineTo(lx + 102, ly + lh / 2); c.stroke();
      c.fillStyle = C.text;
      c.fillText("y′=0", lx + 107, ly + lh / 2);
      c.restore();
    }
  }

  function renderStatic3D(c, C) {
    const box = 3.5;
    const corners = [];
    for (const sx of [-box, box]) {
      for (const sy of [-box, box]) {
        for (const sz of [-box, box]) corners.push(project3D(sx, sy, sz));
      }
    }
    const edges = [
      [0, 1], [2, 3], [4, 5], [6, 7],
      [0, 2], [1, 3], [4, 6], [5, 7],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    c.strokeStyle = C.cubeWire;
    c.lineWidth = 1;
    c.beginPath();
    for (const [i, j] of edges) {
      c.moveTo(corners[i].px, corners[i].py);
      c.lineTo(corners[j].px, corners[j].py);
    }
    c.stroke();

    const axes = [
      { from: [-box, 0, 0], to: [box, 0, 0], label: '+X' },
      { from: [0, -box, 0], to: [0, box, 0], label: '+Y' },
      { from: [0, 0, -box], to: [0, 0, box], label: '+Z' },
    ];
    c.strokeStyle = C.axis;
    c.lineWidth = 1.4;
    c.fillStyle = C.text;
    c.font = '600 11px "IBM Plex Mono", ui-monospace, monospace';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    for (const ax of axes) {
      const p1 = project3D(...ax.from);
      const p2 = project3D(...ax.to);
      c.beginPath();
      c.moveTo(p1.px, p1.py);
      c.lineTo(p2.px, p2.py);
      c.stroke();
      drawArrowHead(c, p2.px, p2.py, Math.atan2(p2.py - p1.py, p2.px - p1.px), 5.2, C.axis);
      c.fillText(ax.label, p2.px + 7, p2.py);
    }

    if (state.layers.field && state.mode !== 'solution') {
      const gVals = [-2.2, 0, 2.2];
      const arrows = [];
      c.strokeStyle = C.field;
      c.lineWidth = 1.05;
      c.beginPath();
      for (const gx of gVals) {
        for (const gy of gVals) {
          for (const gz of gVals) {
            if (gx === 0 && gy === 0 && gz === 0) continue;
            const { dx, dy, dz } = evalDerivative(gx, gy, gz);
            const mag = Math.hypot(dx, dy, dz);
            if (mag < 1e-6) continue;
            const len = 0.42;
            const p1 = project3D(gx, gy, gz);
            const p2 = project3D(gx + (dx / mag) * len, gy + (dy / mag) * len, gz + (dz / mag) * len);
            c.moveTo(p1.px, p1.py);
            c.lineTo(p2.px, p2.py);
            arrows.push([p2.px, p2.py, Math.atan2(p2.py - p1.py, p2.px - p1.px)]);
          }
        }
      }
      c.stroke();
      for (let i = 0; i < arrows.length; i++) {
        drawArrowHead(c, arrows[i][0], arrows[i][1], arrows[i][2], 3.5, C.field);
      }
    }

    if (state.layers.eigen && state.mode === 'matrix' && state.analysis) {
      state.analysis.eigenLines.forEach((ev, idx) => {
        const norm = Math.hypot(ev.vx, ev.vy, ev.vz || 0);
        if (norm < 1e-8) return;
        const ux = ev.vx / norm, uy = ev.vy / norm, uz = (ev.vz || 0) / norm;
        const color = idx === 0 ? C.crimson : (idx === 1 ? C.emerald : C.amber);
        const p1 = project3D(-ux * box, -uy * box, -uz * box);
        const p2 = project3D(ux * box, uy * box, uz * box);
        c.save();
        c.strokeStyle = color;
        c.lineWidth = 1.65;
        c.setLineDash([5, 4]);
        c.beginPath();
        c.moveTo(p1.px, p1.py);
        c.lineTo(p2.px, p2.py);
        c.stroke();
        c.restore();
      });
    }

    const all = [...state.autoTrajs, ...state.userTrajs];
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let t = 0; t < all.length; t++) {
      const tr = all[t];
      const pts = tr.pts;
      if (pts.length < 2) continue;
      const color = tr.isActiveSol ? C.amber : (tr.isUser ? C.crimson : C.cobaltSoft);
      c.strokeStyle = color;
      c.lineWidth = (tr.isActiveSol || tr.isUser) ? 2.25 : 1.5;

      c.beginPath();
      let dist = 0;
      let prevPx = 0, prevPy = 0;
      const heads = [];
      for (let i = 0; i < pts.length; i++) {
        const pr = project3D(pts[i].x, pts[i].y, pts[i].z);
        if (i === 0) {
          c.moveTo(pr.px, pr.py);
        } else {
          c.lineTo(pr.px, pr.py);
          const seg = Math.hypot(pr.px - prevPx, pr.py - prevPy);
          dist += seg;
          if (dist >= 120 && seg > 0.5) {
            dist = 0;
            heads.push([pr.px, pr.py, Math.atan2(pr.py - prevPy, pr.px - prevPx)]);
          }
        }
        prevPx = pr.px; prevPy = pr.py;
      }
      c.stroke();
      for (let hIdx = 0; hIdx < heads.length; hIdx++) {
        drawArrowHead(c, heads[hIdx][0], heads[hIdx][1], heads[hIdx][2], 5.0, tr.isActiveSol ? C.amber : (tr.isUser ? C.crimson : C.cobalt));
      }
    }

    if (state.mode === 'matrix') {
      const o = project3D(0, 0, 0);
      c.beginPath();
      c.arc(o.px, o.py, 4.6, 0, Math.PI * 2);
      c.fillStyle = C.axis;
      c.fill();
    }
  }

  function getActiveTimeTrajectory() {
    if (state.mode === 'solution') {
      const act = state.autoTrajs.find((tr) => tr.isActiveSol);
      if (act && act.pts.length >= 2) return act;
    }
    if (state.userTrajs.length > 0) {
      const last = state.userTrajs[state.userTrajs.length - 1];
      if (last && last.pts.length >= 2) return last;
    }
    return state.autoTrajs.find((tr) => tr.pts && tr.pts.length >= 2) || null;
  }

  let timePlotGeom = null;

  function renderStaticTimeSeries(c, C) {
    const tr = getActiveTimeTrajectory();
    const padL = viewW < 520 ? 44 : 58;
    const padR = 24;
    const padT = 60;
    const padB = 76;
    const pw = Math.max(40, viewW - padL - padR);
    const ph = Math.max(40, viewH - padT - padB);

    if (!tr) {
      timePlotGeom = null;
      c.fillStyle = C.text;
      c.font = '500 13px "Public Sans", system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('Add a curve or enable Flow family to inspect x(t), y(t)', viewW * 0.5, viewH * 0.5);
      return;
    }

    const pts = tr.pts;
    const tMin = pts[0].t;
    const tMax = pts[pts.length - 1].t;
    const tSpan = Math.max(1e-3, tMax - tMin);

    let yMin = Infinity, yMax = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (Number.isFinite(p.x)) { if (p.x < yMin) yMin = p.x; if (p.x > yMax) yMax = p.x; }
      if (Number.isFinite(p.y)) { if (p.y < yMin) yMin = p.y; if (p.y > yMax) yMax = p.y; }
      if (state.dim === 3 && Number.isFinite(p.z)) { if (p.z < yMin) yMin = p.z; if (p.z > yMax) yMax = p.z; }
    }
    if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) { yMin = -2; yMax = 2; }
    const padY = Math.max(0.4, (yMax - yMin) * 0.14);
    yMin -= padY;
    yMax += padY;
    const ySpan = Math.max(1e-3, yMax - yMin);

    const tx = (t) => padL + ((t - tMin) / tSpan) * pw;
    const ty = (v) => padT + (1 - (v - yMin) / ySpan) * ph;

    timePlotGeom = { tr, padL, padT, pw, ph, tMin, tMax, tSpan, yMin, yMax, ySpan };

    // Soft grid
    const tStep = niceStep(pw / tSpan);
    const yStep = niceStep(ph / ySpan);
    c.strokeStyle = C.gridMinor;
    c.lineWidth = 1;
    c.beginPath();
    for (let gt = Math.ceil(tMin / tStep) * tStep; gt <= tMax; gt += tStep) {
      const px = Math.round(tx(gt)) + 0.5;
      c.moveTo(px, padT); c.lineTo(px, padT + ph);
    }
    for (let gv = Math.ceil(yMin / yStep) * yStep; gv <= yMax; gv += yStep) {
      const py = Math.round(ty(gv)) + 0.5;
      c.moveTo(padL, py); c.lineTo(padL + pw, py);
    }
    c.stroke();

    // Frame border & zero reference line
    c.strokeStyle = C.legendBorder;
    c.lineWidth = 1;
    c.strokeRect(padL + 0.5, padT + 0.5, pw, ph);
    if (yMin < 0 && yMax > 0) {
      const zY = Math.round(ty(0)) + 0.5;
      c.strokeStyle = C.axis;
      c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(padL, zY); c.lineTo(padL + pw, zY); c.stroke();
    }

    // Tick labels
    c.fillStyle = C.text;
    c.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
    c.textAlign = 'center';
    c.textBaseline = 'top';
    for (let gt = Math.ceil(tMin / tStep) * tStep; gt <= tMax; gt += tStep) {
      c.fillText(fmt(gt, 2), tx(gt), padT + ph + 7);
    }
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    for (let gv = Math.ceil(yMin / yStep) * yStep; gv <= yMax; gv += yStep) {
      c.fillText(fmt(gv, 2), padL - 8, ty(gv));
    }

    // Axis title t
    c.fillStyle = C.axis;
    c.font = 'italic 600 12.5px "STIX Two Text", Georgia, serif';
    c.textAlign = 'right';
    c.textBaseline = 'top';
    c.fillText('t', padL + pw, padT + ph + 20);

    // Clip & draw x(t), y(t), optional z(t)
    c.save();
    c.beginPath();
    c.rect(padL, padT, pw, ph);
    c.clip();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = 2.1;

    const series = [
      { key: 'x', color: C.crimson, label: 'x(t)' },
      { key: 'y', color: C.cobalt, label: 'y(t)' },
    ];
    if (state.dim === 3) series.push({ key: 'z', color: C.emerald, label: 'z(t)' });

    for (const s of series) {
      c.strokeStyle = s.color;
      c.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const px = tx(pts[i].t);
        const py = ty(pts[i][s.key]);
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();
    }
    c.restore();

    // Clean top-left legend
    c.save();
    const lw = state.dim === 3 ? 196 : 136;
    const lh = 28;
    const lx = padL, ly = padT - 38;
    c.fillStyle = C.legendBg;
    c.strokeStyle = C.legendBorder;
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect ? c.roundRect(lx, ly, lw, lh, 5) : c.rect(lx, ly, lw, lh);
    c.fill();
    c.stroke();
    c.font = '600 11px "IBM Plex Mono", ui-monospace, monospace';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    series.forEach((s, idx) => {
      const ox = lx + 10 + idx * 62;
      c.strokeStyle = s.color;
      c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(ox, ly + lh / 2); c.lineTo(ox + 16, ly + lh / 2); c.stroke();
      c.fillStyle = C.axis;
      c.fillText(s.label, ox + 21, ly + lh / 2);
    });
    c.restore();
  }

  function rebuildStaticLayer(C) {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.fillStyle = C.bg;
    sctx.fillRect(0, 0, viewW, viewH);
    if (state.viewMode === 'time') renderStaticTimeSeries(sctx, C);
    else if (state.dim === 2) renderStatic2D(sctx, C);
    else renderStatic3D(sctx, C);
    state.staticDirty = false;
  }

  function samplePointAtTime(pts, localT) {
    let lo = 0, hi = pts.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].t <= localT) lo = mid;
      else hi = mid;
    }
    const pA = pts[lo], pB = pts[hi];
    const f = pB.t > pA.t ? (localT - pA.t) / (pB.t - pA.t) : 0;
    return {
      x: pA.x + f * (pB.x - pA.x),
      y: pA.y + f * (pB.y - pA.y),
      z: pA.z + f * (pB.z - pA.z),
    };
  }

  function renderFrame(ts = performance.now()) {
    if (!viewW || !viewH) return;
    const C = getColors();
    if (state.staticDirty) rebuildStaticLayer(C);

    // 1. Ultra-fast blit of static layer (grid, field, nullclines, curves)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(staticCanvas, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 2. Draw smooth moving tracer particles (Phase) or playhead (Time)
    if (state.viewMode === 'time') {
      if (timePlotGeom) {
        const { tr, padL, padT, pw, ph, tMin, tSpan, yMin, ySpan } = timePlotGeom;
        const localT = tMin + (state.simTime % tSpan);
        const px = padL + ((localT - tMin) / tSpan) * pw;
        const pos = samplePointAtTime(tr.pts, localT);
        ctx.save();
        ctx.strokeStyle = C.axis;
        ctx.globalAlpha = 0.5;
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, padT);
        ctx.lineTo(px, padT + ph);
        ctx.stroke();
        ctx.restore();

        const markers = [
          { v: pos.x, color: C.crimson },
          { v: pos.y, color: C.cobalt },
        ];
        if (state.dim === 3) markers.push({ v: pos.z, color: C.emerald });
        for (const m of markers) {
          const py = padT + (1 - (m.v - yMin) / ySpan) * ph;
          ctx.beginPath();
          ctx.arc(px, py, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = m.color;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = C.bg;
          ctx.stroke();
        }
      }
    } else {
      const all = [...state.autoTrajs, ...state.userTrajs];
      for (let idx = 0; idx < all.length; idx++) {
        const tr = all[idx];
        const pts = tr.pts;
        if (pts.length < 2) continue;
        const t0 = pts[0].t, t1 = pts[pts.length - 1].t, span = t1 - t0;
        if (span <= 0.05) continue;

        const offset = tr.isActiveSol ? 0 : tr.phase;
        const localT = t0 + ((state.simTime + offset) % span);
        const pos = samplePointAtTime(pts, localT);
        const ps = state.dim === 2 ? mathTo2D(pos.x, pos.y) : project3D(pos.x, pos.y, pos.z);
        const radius = (tr.isActiveSol ? 4.8 : 3.7) * (state.dim === 3 ? ps.persp : 1);

        if (ps.px >= -12 && ps.px <= viewW + 12 && ps.py >= -12 && ps.py <= viewH + 12) {
          ctx.beginPath();
          ctx.arc(ps.px, ps.py, radius, 0, Math.PI * 2);
          ctx.fillStyle = tr.isActiveSol ? C.amber : C.emerald;
          ctx.fill();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = C.bg;
          ctx.stroke();
        }
      }
    }

    // 3. Throttled playback scrubber readout (~16Hz so zero layout thrashing at 120Hz!)
    if (state.playing && ts - state.lastHudTs >= 60) {
      const scrubVal = state.simTime % 10;
      const sText = `t=${scrubVal.toFixed(1)}s`;
      if (sText !== state.lastScrubText) {
        el.timeScrubber.value = scrubVal.toFixed(2);
        el.scrubberTimeLabel.textContent = sText;
        state.lastScrubText = sText;
      }
      state.lastHudTs = ts;
    }
  }

  function hasActiveMotion() {
    if (state.playing) return true;
    if (state.cam2.target || state.cam3.target) return true;
    if (!state.pointers.size) {
      if (state.dim === 2 && (Math.abs(state.cam2.vx) > 1e-4 || Math.abs(state.cam2.vy) > 1e-4)) return true;
      if (state.dim === 3 && (Math.abs(state.cam3.vYaw) > 1e-4 || Math.abs(state.cam3.vPitch) > 1e-4)) return true;
    }
    return false;
  }

  function ensureLoop() {
    if (state.rafId !== null || document.hidden) return;
    state.lastFrameTs = 0;
    state.rafId = requestAnimationFrame(tick);
  }

  function tick(ts) {
    if (document.hidden) {
      state.rafId = null;
      return;
    }
    if (!state.lastFrameTs) state.lastFrameTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - state.lastFrameTs) / 1000));
    state.lastFrameTs = ts;

    let needsDraw = state.staticDirty;

    // Frame-rate independent smooth particle advancement
    if (state.playing) {
      state.simTime += dt * 1.3 * state.speed;
      needsDraw = true;
    }

    // Spring-interpolated camera transitions (zoom buttons, reset, 3D views)
    const spring = 1 - Math.exp(-dt * 14);
    if (state.dim === 2 && state.cam2.target) {
      const tg = state.cam2.target;
      state.cam2.cx += (tg.cx - state.cam2.cx) * spring;
      state.cam2.cy += (tg.cy - state.cam2.cy) * spring;
      state.cam2.scale += (tg.scale - state.cam2.scale) * spring;
      if (Math.abs(tg.cx - state.cam2.cx) < 1e-3 && Math.abs(tg.cy - state.cam2.cy) < 1e-3 && Math.abs(tg.scale - state.cam2.scale) < 0.08) {
        state.cam2.cx = tg.cx;
        state.cam2.cy = tg.cy;
        state.cam2.scale = tg.scale;
        state.cam2.target = null;
      }
      state.staticDirty = true;
      needsDraw = true;
    } else if (state.dim === 3 && state.cam3.target) {
      const tg = state.cam3.target;
      state.cam3.yaw += (tg.yaw - state.cam3.yaw) * spring;
      state.cam3.pitch += (tg.pitch - state.cam3.pitch) * spring;
      state.cam3.scale += (tg.scale - state.cam3.scale) * spring;
      if (Math.abs(tg.yaw - state.cam3.yaw) < 1e-3 && Math.abs(tg.pitch - state.cam3.pitch) < 1e-3 && Math.abs(tg.scale - state.cam3.scale) < 0.08) {
        state.cam3.yaw = tg.yaw;
        state.cam3.pitch = tg.pitch;
        state.cam3.scale = tg.scale;
        state.cam3.target = null;
      }
      state.staticDirty = true;
      needsDraw = true;
    }

    // Frame-rate independent inertial coasting (identical feel at 60Hz & 120Hz!)
    if (!state.pointers.size) {
      const damp = Math.exp(-dt * 9.5);
      if (state.dim === 2 && (Math.abs(state.cam2.vx) > 1e-4 || Math.abs(state.cam2.vy) > 1e-4)) {
        state.cam2.cx += state.cam2.vx * dt;
        state.cam2.cy += state.cam2.vy * dt;
        state.cam2.vx *= damp;
        state.cam2.vy *= damp;
        state.staticDirty = true;
        needsDraw = true;
      } else if (state.dim === 3 && (Math.abs(state.cam3.vYaw) > 1e-4 || Math.abs(state.cam3.vPitch) > 1e-4)) {
        state.cam3.yaw += state.cam3.vYaw * dt;
        state.cam3.pitch = Math.max(-1.55, Math.min(1.55, state.cam3.pitch + state.cam3.vPitch * dt));
        state.cam3.vYaw *= damp;
        state.cam3.vPitch *= damp;
        state.staticDirty = true;
        needsDraw = true;
      }
    }

    if (needsDraw) renderFrame(ts);

    if (hasActiveMotion()) {
      state.rafId = requestAnimationFrame(tick);
    } else {
      state.rafId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && hasActiveMotion()) ensureLoop();
  });

  // =========================================================================
  // 5. UI SYNCHRONIZATION & DIAGNOSTICS
  // =========================================================================

  function updateSegmentedIndicators() {
    el.dimControl.style.setProperty('--idx', state.dim === 2 ? '0' : '1');
    el.dimControl.querySelectorAll('.seg-btn').forEach((b) => {
      const active = Number(b.dataset.dim) === state.dim;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });

    const mIdx = state.mode === 'matrix' ? 0 : (state.mode === 'equations' ? 1 : 2);
    el.modeControl.style.setProperty('--idx', String(mIdx));
    el.modeControl.querySelectorAll('.seg-btn').forEach((b) => {
      const active = b.dataset.mode === state.mode;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
  }

  function syncLayerButton(btn, key) {
    const on = Boolean(state.layers[key]);
    btn.setAttribute('aria-pressed', String(on));
    const st = btn.querySelector('.layer-state');
    if (st) st.textContent = on ? 'On' : 'Off';
  }

  function syncAllLayerButtons() {
    syncLayerButton(el.layerAuto, 'auto');
    syncLayerButton(el.layerField, 'field');
    syncLayerButton(el.layerEigen, 'eigen');
    syncLayerButton(el.layerNull, 'nullclines');
  }

  function renderMatrixInputs() {
    const n = state.dim;
    el.matrixGrid.className = `matrix-grid dim-${n}`;
    const arr = n === 2 ? state.mat2 : state.mat3;
    el.matrixGrid.innerHTML = '';

    arr.forEach((val, idx) => {
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.step = 'any';
      inp.className = 'mat-cell';
      inp.value = val;
      inp.setAttribute('aria-label', `Matrix entry row ${Math.floor(idx / n) + 1} column ${(idx % n) + 1}`);
      inp.addEventListener('input', () => {
        const parsed = parseFloat(inp.value);
        if (!Number.isNaN(parsed)) {
          arr[idx] = parsed;
          state.activePresetId = '';
          recomputeAll(true);
        }
      });
      el.matrixGrid.appendChild(inp);
    });

    const vars = n === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
    el.lhsVec.replaceChildren(...vars.map((v) => {
      const d = document.createElement('div');
      d.textContent = v;
      return d;
    }));
    el.rhsVec.replaceChildren(...vars.map((v) => {
      const d = document.createElement('div');
      d.textContent = v;
      return d;
    }));
  }

  function populatePresets() {
    el.presetSelect.innerHTML = '';
    const groups = new Map();
    PRESETS[state.dim].forEach((p) => {
      if (!groups.has(p.group)) groups.set(p.group, []);
      groups.get(p.group).push(p);
    });
    for (const [label, items] of groups.entries()) {
      const og = document.createElement('optgroup');
      og.label = label;
      items.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name;
        og.appendChild(opt);
      });
      el.presetSelect.appendChild(og);
    }
    if (state.activePresetId) {
      el.presetSelect.value = state.activePresetId;
    }
  }

  function updateDiagnosticsUI() {
    const isMatrix = state.mode === 'matrix';
    el.diagnosticsSection.classList.toggle('hidden', !isMatrix);
    el.nonMatrixNote.classList.toggle('hidden', isMatrix);

    if (!isMatrix) {
      el.nonMatrixTitle.textContent = state.mode === 'equations'
        ? 'Numerical RK4 integration'
        : 'Parametric solution family';
      el.nonMatrixDesc.textContent = state.mode === 'equations'
        ? (state.dim === 3
          ? '3D trajectories are integrated with 4th-order Runge-Kutta. Drag to orbit, pinch or scroll to zoom, and use the preset views (Iso / XY / XZ / YZ) to inspect attractors.'
          : 'Curves are integrated forward and backward with 4th-order Runge-Kutta. Tap or click the plot to add trajectories, or toggle Nullclines to inspect equilibria.')
        : 'The amber curve tracks your active (c₁, c₂) constants. Blue curves show the surrounding solution family across a grid of initial constants.';
      if (el.quickStabilityText) {
        el.quickStabilityText.textContent = state.mode === 'equations'
          ? (state.dim === 3 ? '3D RK4 numerical integration' : '2D RK4 & nullcline notes')
          : 'Parametric curve family notes';
      }
      return;
    }

    const res = state.dim === 2 ? analyze2x2(state.mat2) : analyze3x3(state.mat3);
    state.analysis = res;

    el.diagDimTag.textContent = `${state.dim}×${state.dim}`;
    el.stabilityBanner.className = `stability-readout status-${res.stabilityClass}`;
    el.stabilityGlyph.textContent = res.stabilityClass === 'stable' ? '●' : (res.stabilityClass === 'neutral' ? '◆' : '▲');
    el.stabilityLabel.textContent = res.stabilityText;

    el.kpiTrace.textContent = fmt(res.tr, 2);
    el.kpiDet.textContent = fmt(res.det, 2);
    el.kpiThirdTitle.textContent = res.thirdTitle;
    el.kpiThirdVal.textContent = fmt(res.thirdVal, 2);
    el.kpiRankNull.textContent = `${res.rank} / ${res.nullity}`;

    el.algCharPoly.textContent = res.charPoly;
    el.algEigenvals.textContent = res.eigenvalsText;
    el.algEigenvecs.textContent = res.eigenvecsText;
    el.algWronskian.textContent = res.wronskianText;
    el.algEquilibrium.textContent = res.eqText;
    el.algGenSol.textContent = res.genSolText;

    el.poincareCard.classList.toggle('hidden', state.dim !== 2);
    if (state.dim === 2) {
      el.poincareCoords.textContent = `(${fmt(res.tr, 2)}, ${fmt(res.det, 2)})`;
      const cx = Math.min(248, Math.max(12, 130 + res.tr * 16));
      const cy = Math.min(112, Math.max(10, 82 - res.det * 11));
      el.poincareDot.setAttribute('cx', String(cx));
      el.poincareDot.setAttribute('cy', String(cy));
    }
    if (el.quickStabilityText) {
      const shortLabel = res.stabilityText.split('—')[0].trim();
      el.quickStabilityText.textContent = `${shortLabel} · Tr ${fmt(res.tr, 2)}, Det ${fmt(res.det, 2)}`;
    }
  }

  function syncInputsFromState() {
    const is3 = state.dim === 3;
    const isMatrix = state.mode === 'matrix';
    el.rowDz.classList.toggle('hidden', !is3);
    el.rowSolZ.classList.toggle('hidden', !is3);
    el.rowSliderC3.classList.toggle('hidden', !is3);
    el.seedZWrap.classList.toggle('hidden', !is3);
    el.layerNull.classList.toggle('hidden', is3 || state.mode === 'solution');
    el.layerEigen.classList.toggle('hidden', !isMatrix);
    el.layerField.classList.toggle('hidden', state.mode === 'solution');
    const visibleLayerCount = [el.layerAuto, el.layerField, el.layerEigen, el.layerNull]
      .filter((b) => !b.classList.contains('hidden')).length;
    el.layerAuto.parentElement.classList.toggle('cols-3', visibleLayerCount === 3);
    el.layerAuto.parentElement.classList.toggle('cols-2', visibleLayerCount === 2);
    el.cam3dPresets.classList.toggle('hidden', !is3);

    el.panelMatrix.classList.toggle('hidden', state.mode !== 'matrix');
    el.panelEquations.classList.toggle('hidden', state.mode !== 'equations');
    el.panelSolution.classList.toggle('hidden', state.mode !== 'solution');

    if (state.dim === 2) {
      el.inDx.value = state.eq2.dx;
      el.inDy.value = state.eq2.dy;
      el.inSolX.value = state.sol2.x;
      el.inSolY.value = state.sol2.y;
    } else {
      el.inDx.value = state.eq3.dx;
      el.inDy.value = state.eq3.dy;
      el.inDz.value = state.eq3.dz;
      el.inSolX.value = state.sol3.x;
      el.inSolY.value = state.sol3.y;
      el.inSolZ.value = state.sol3.z;
    }

    el.sliderC1.value = String(state.constants.c1);
    el.valC1.textContent = state.constants.c1.toFixed(1);
    el.sliderC2.value = String(state.constants.c2);
    el.valC2.textContent = state.constants.c2.toFixed(1);
    el.sliderC3.value = String(state.constants.c3);
    el.valC3.textContent = state.constants.c3.toFixed(1);

    renderMatrixInputs();
    updateSegmentedIndicators();
    syncAllLayerButtons();
  }

  function compileCurrentExpressions() {
    if (state.mode === 'equations') {
      if (state.dim === 2) {
        const fx = compileSafeExpr(el.inDx.value, ['x', 'y', 't']);
        const fy = compileSafeExpr(el.inDy.value, ['x', 'y', 't']);
        state.eq2 = { dx: el.inDx.value, dy: el.inDy.value };
        state.compiledEq = { fx, fy, fz: () => 0 };
      } else {
        const fx = compileSafeExpr(el.inDx.value, ['x', 'y', 'z', 't']);
        const fy = compileSafeExpr(el.inDy.value, ['x', 'y', 'z', 't']);
        const fz = compileSafeExpr(el.inDz.value, ['x', 'y', 'z', 't']);
        state.eq3 = { dx: el.inDx.value, dy: el.inDy.value, dz: el.inDz.value };
        state.compiledEq = { fx, fy, fz };
      }
      el.eqError.textContent = 'Equations ready';
      el.eqError.classList.remove('is-error');
    } else if (state.mode === 'solution') {
      if (state.dim === 2) {
        const fx = compileSafeExpr(el.inSolX.value, ['t', 'c1', 'c2']);
        const fy = compileSafeExpr(el.inSolY.value, ['t', 'c1', 'c2']);
        state.sol2 = { x: el.inSolX.value, y: el.inSolY.value };
        state.compiledSol = { fx, fy, fz: () => 0 };
      } else {
        const fx = compileSafeExpr(el.inSolX.value, ['t', 'c1', 'c2', 'c3']);
        const fy = compileSafeExpr(el.inSolY.value, ['t', 'c1', 'c2', 'c3']);
        const fz = compileSafeExpr(el.inSolZ.value, ['t', 'c1', 'c2', 'c3']);
        state.sol3 = { x: el.inSolX.value, y: el.inSolY.value, z: el.inSolZ.value };
        state.compiledSol = { fx, fy, fz };
      }
      el.solError.textContent = 'Showing family';
      el.solError.classList.remove('is-error');
    }
  }

  function recomputeAll(recordHist = false) {
    try {
      if (state.mode !== 'matrix') compileCurrentExpressions();
    } catch (err) {
      const target = state.mode === 'equations' ? el.eqError : el.solError;
      target.textContent = err.message;
      target.classList.add('is-error');
      return false;
    }

    updateDiagnosticsUI();
    rebuildTrajectories();
    renderFrame();
    ensureLoop();
    if (recordHist) saveHistorySnapshot();
    return true;
  }

  // =========================================================================
  // 6. LOCAL STORAGE HISTORY (XSS-safe DOM creation)
  // =========================================================================
  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      state.history = raw ? JSON.parse(raw) : [];
    } catch {
      state.history = [];
    }
    renderHistoryList();
  }

  function persistHistory() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history.slice(0, 40)));
    } catch {
      // ignore quota errors
    }
    renderHistoryList();
  }

  function saveHistorySnapshot() {
    let summary = '';
    const badge = state.mode === 'matrix' && state.analysis
      ? state.analysis.stabilityText.split('—')[0].trim()
      : (state.mode === 'equations' ? 'ODE equations' : 'Parametric X(t)');

    if (state.mode === 'matrix') {
      const m = state.dim === 2 ? state.mat2 : state.mat3;
      summary = state.dim === 2
        ? `A = [${m[0]}, ${m[1]}; ${m[2]}, ${m[3]}]`
        : `A = [${m[0]},${m[1]},${m[2]}; ${m[3]},${m[4]},${m[5]}; ${m[6]},${m[7]},${m[8]}]`;
    } else if (state.mode === 'equations') {
      summary = state.dim === 2
        ? `dx=${state.eq2.dx}, dy=${state.eq2.dy}`
        : `dx=${state.eq3.dx}, dy=${state.eq3.dy}, dz=${state.eq3.dz}`;
    } else {
      summary = state.dim === 2
        ? `x(t)=${state.sol2.x}, y(t)=${state.sol2.y}`
        : `x(t)=${state.sol3.x}, y(t)=${state.sol3.y}, z(t)=${state.sol3.z}`;
    }

    const hash = `${state.dim}|${state.mode}|${summary}`;
    if (hash === state.lastSavedHash) return;
    state.lastSavedHash = hash;

    const item = {
      id: Date.now() + Math.random(),
      ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dim: state.dim,
      mode: state.mode,
      summary,
      badge,
      pinned: false,
      payload: {
        mat2: [...state.mat2],
        mat3: [...state.mat3],
        eq2: { ...state.eq2 },
        eq3: { ...state.eq3 },
        sol2: { ...state.sol2 },
        sol3: { ...state.sol3 },
        constants: { ...state.constants },
      },
    };

    const pinned = state.history.filter((h) => h.pinned);
    const unpinned = state.history.filter((h) => !h.pinned);
    state.history = [...pinned, item, ...unpinned].slice(0, 40);
    persistHistory();
  }

  function renderHistoryList() {
    el.historyBadge.textContent = String(state.history.length);
    el.drawerCountTag.textContent = `${state.history.length} saved`;
    el.historyList.innerHTML = '';

    if (state.history.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'No saved systems yet. Changes to a matrix or equation are recorded automatically.';
      el.historyList.appendChild(empty);
      return;
    }

    state.history.forEach((item) => {
      const card = document.createElement('div');
      card.className = `history-item${item.pinned ? ' pinned' : ''}`;
      card.setAttribute('role', 'button');
      card.tabIndex = 0;

      const top = document.createElement('div');
      top.className = 'history-item-top';

      const meta = document.createElement('div');
      meta.className = 'history-item-title';
      const strong = document.createElement('strong');
      strong.textContent = item.badge || 'System';
      meta.append(`${item.dim}×${item.dim} · `, strong);

      const actions = document.createElement('div');
      actions.className = 'history-item-actions';

      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = `history-icon-btn${item.pinned ? ' pinned' : ''}`;
      pinBtn.title = item.pinned ? 'Unpin' : 'Pin';
      pinBtn.setAttribute('aria-label', item.pinned ? 'Unpin saved system' : 'Pin saved system');
      pinBtn.textContent = '★';
      pinBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        item.pinned = !item.pinned;
        state.history = [
          ...state.history.filter((h) => h.pinned),
          ...state.history.filter((h) => !h.pinned),
        ];
        persistHistory();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'history-icon-btn';
      delBtn.title = 'Delete';
      delBtn.setAttribute('aria-label', 'Delete saved system');
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.history = state.history.filter((h) => h.id !== item.id);
        persistHistory();
      });

      actions.append(pinBtn, delBtn);
      top.append(meta, actions);

      const formula = document.createElement('div');
      formula.className = 'history-item-expr mono';
      formula.textContent = item.summary;

      const foot = document.createElement('div');
      foot.className = 'history-item-foot';
      const savedAt = document.createElement('span');
      savedAt.textContent = `Saved ${item.ts}`;
      const restore = document.createElement('span');
      restore.textContent = 'Restore';
      restore.style.color = 'var(--accent-green)';
      restore.style.fontWeight = '600';
      foot.append(savedAt, restore);

      card.append(top, formula, foot);

      const loadItem = () => {
        state.dim = item.dim;
        state.mode = item.mode;
        state.activePresetId = '';
        state.mat2 = [...item.payload.mat2];
        state.mat3 = [...item.payload.mat3];
        state.eq2 = { ...item.payload.eq2 };
        state.eq3 = { ...item.payload.eq3 };
        state.sol2 = { ...item.payload.sol2 };
        state.sol3 = { ...item.payload.sol3 };
        state.constants = { ...item.payload.constants };
        state.userTrajs = [];
        populatePresets();
        syncInputsFromState();
        recomputeAll(false);
        toggleDrawer(false);
        showToast('System restored');
      };

      card.addEventListener('click', loadItem);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          loadItem();
        }
      });
      el.historyList.appendChild(card);
    });
  }

  // =========================================================================
  // 7. PRESET LOADER, DEEP-LINK URL SYNC & HELPERS
  // =========================================================================
  function loadPresetById(id, { scrollToTop = false, updateUrl = true } = {}) {
    const found = findPresetById(id);
    if (!found) return false;
    const { dim, preset } = found;

    state.dim = dim;
    state.mode = preset.mode;
    state.activePresetId = preset.id;
    state.userTrajs = [];

    if (preset.mode === 'matrix') {
      if (dim === 2) state.mat2 = [...preset.mat];
      else state.mat3 = [...preset.mat];
    } else if (preset.mode === 'equations') {
      if (dim === 2) state.eq2 = { ...preset.eq };
      else state.eq3 = { ...preset.eq };
      // Enable nullclines automatically on Lotka-Volterra & Van der Pol for insight
      if (dim === 2 && (preset.id === '2_lotka' || preset.id === '2_vdp')) {
        state.layers.nullclines = true;
      }
    } else if (preset.mode === 'solution') {
      if (dim === 2) state.sol2 = { ...preset.sol };
      else state.sol3 = { ...preset.sol };
      if (preset.c) Object.assign(state.constants, preset.c);
    }

    // Center camera nicely for Lotka-Volterra first quadrant
    if (dim === 2 && preset.id === '2_lotka') {
      const minSide = Math.min(viewW, viewH) || 600;
      state.cam2.cx = 1.9;
      state.cam2.cy = 1.85;
      state.cam2.scale = minSide / 5.4;
      state.cam2.target = null;
    } else if (dim === 2) {
      const minSide = Math.min(viewW, viewH) || 600;
      state.cam2.cx = 0;
      state.cam2.cy = 0;
      state.cam2.scale = minSide / 8.2;
      state.cam2.target = null;
    }

    populatePresets();
    syncInputsFromState();
    recomputeAll(true);

    if (updateUrl) {
      try {
        const nextUrl = `${window.location.pathname}?preset=${encodeURIComponent(preset.id)}`;
        window.history.replaceState(null, '', nextUrl);
      } catch {
        // ignore history errors
      }
    }

    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    }
    return true;
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(el.toast._timer);
    el.toast._timer = setTimeout(() => el.toast.classList.remove('show'), 2200);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch { /* ignore */ }
    document.body.removeChild(ta);
    showToast(successMsg);
  }

  function toggleDrawer(open) {
    el.historyDrawer.classList.toggle('open', open);
    el.historyBackdrop.classList.toggle('open', open);
    el.historyDrawer.setAttribute('aria-hidden', String(!open));
    el.historyDrawer.inert = !open;
    if (open) {
      const closeBtn = byId('btnCloseHistory');
      if (closeBtn) closeBtn.focus();
    } else if (el.historyDrawer.contains(document.activeElement)) {
      const trigger = byId('historyBtn');
      if (trigger) trigger.focus();
    }
  }

  function resizeCanvas() {
    const rect = el.canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    viewW = Math.max(1, Math.round(rect.width));
    viewH = Math.max(1, Math.round(rect.height));

    el.canvas.width = Math.round(viewW * dpr);
    el.canvas.height = Math.round(viewH * dpr);
    staticCanvas.width = el.canvas.width;
    staticCanvas.height = el.canvas.height;

    const minSide = Math.min(viewW, viewH);
    if (!state.cam2.init && minSide > 0) {
      state.cam2.scale = minSide / 8.2;
      state.cam2.init = true;
    }
    if (!state.cam3.init && minSide > 0) {
      state.cam3.scale = minSide / 10.5;
      state.cam3.init = true;
    }
    state.staticDirty = true;
    renderFrame();
  }

  // =========================================================================
  // 8. EVENT BINDINGS
  // =========================================================================
  el.dimControl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const newDim = Number(btn.dataset.dim);
      if (newDim === state.dim) return;
      state.dim = newDim;
      state.userTrajs = [];
      state.activePresetId = PRESETS[newDim][0].id;
      populatePresets();
      syncInputsFromState();
      recomputeAll(true);
    });
  });

  el.modeControl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const newMode = btn.dataset.mode;
      if (newMode === state.mode) return;
      state.mode = newMode;
      state.activePresetId = '';
      syncInputsFromState();
      recomputeAll(true);
    });
  });

  el.presetSelect.addEventListener('change', () => {
    loadPresetById(el.presetSelect.value);
  });

  // Top-mounted layer toggles
  [
    [el.layerAuto, 'auto', true],
    [el.layerField, 'field', false],
    [el.layerEigen, 'eigen', false],
    [el.layerNull, 'nullclines', false],
  ].forEach(([btn, key, rebuild]) => {
    btn.addEventListener('click', () => {
      state.layers[key] = !state.layers[key];
      syncLayerButton(btn, key);
      if (rebuild) rebuildTrajectories();
      state.staticDirty = true;
      renderFrame();
      ensureLoop();
    });
  });

  // Seed initial point
  function addSeedFromInputs() {
    if (state.mode === 'solution') {
      showToast('Adjust c₁ and c₂ sliders in Solution mode');
      return;
    }
    const x0 = parseFloat(el.seedX.value) || 0;
    const y0 = parseFloat(el.seedY.value) || 0;
    const z0 = state.dim === 3 ? (parseFloat(el.seedZ.value) || 0) : 0;
    state.userTrajs.push(integrateRK4(x0, y0, z0, true));
    state.staticDirty = true;
    renderFrame();
    ensureLoop();
    showToast(`Added curve at (${fmt(x0, 2)}, ${fmt(y0, 2)}${state.dim === 3 ? `, ${fmt(z0, 2)}` : ''})`);
  }
  el.btnAddSeed.addEventListener('click', addSeedFromInputs);
  [el.seedX, el.seedY, el.seedZ].forEach((inp) => {
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addSeedFromInputs();
    });
  });

  // Matrix transforms
  byId('btnNegateA').addEventListener('click', () => {
    if (state.dim === 2) state.mat2 = state.mat2.map((v) => -v);
    else state.mat3 = state.mat3.map((v) => -v);
    state.activePresetId = '';
    renderMatrixInputs();
    recomputeAll(true);
  });

  byId('btnTransposeA').addEventListener('click', () => {
    if (state.dim === 2) {
      const [a, b, c, d] = state.mat2;
      state.mat2 = [a, c, b, d];
    } else {
      const [a, b, c, d, e, f, g, h, i] = state.mat3;
      state.mat3 = [a, d, g, b, e, h, c, f, i];
    }
    state.activePresetId = '';
    renderMatrixInputs();
    recomputeAll(true);
  });

  byId('btnRandomA').addEventListener('click', () => {
    const r = () => Math.floor(Math.random() * 7) - 3;
    if (state.dim === 2) state.mat2 = [r(), r(), r(), r()];
    else state.mat3 = Array.from({ length: 9 }, r);
    state.activePresetId = '';
    renderMatrixInputs();
    recomputeAll(true);
  });

  byId('btnResetA').addEventListener('click', () => {
    if (state.dim === 2) state.mat2 = [-1, 0, 0, -2];
    else state.mat3 = [-1, 0, 0, 0, -2, 0, 0, 0, -3];
    state.activePresetId = state.dim === 2 ? '2_sink' : '3_sink';
    el.presetSelect.value = state.activePresetId;
    renderMatrixInputs();
    recomputeAll(true);
  });

  byId('btnPlotEq').addEventListener('click', () => {
    const ok = recomputeAll(true);
    if (ok && isCompactViewport()) setMobileDrawer(false);
  });
  byId('btnPlotSol').addEventListener('click', () => {
    const ok = recomputeAll(true);
    if (ok && isCompactViewport()) setMobileDrawer(false);
  });
  [el.inDx, el.inDy, el.inDz, el.inSolX, el.inSolY, el.inSolZ].forEach((inp) => {
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') recomputeAll(true);
    });
  });

  // Parametric solution sliders
  [
    ['c1', el.sliderC1, el.valC1],
    ['c2', el.sliderC2, el.valC2],
    ['c3', el.sliderC3, el.valC3],
  ].forEach(([key, slider, valEl]) => {
    slider.addEventListener('input', () => {
      const val = parseFloat(slider.value);
      state.constants[key] = val;
      valEl.textContent = val.toFixed(1);
      if (state.mode === 'solution') {
        rebuildTrajectories();
        renderFrame();
        ensureLoop();
      }
    });
  });

  // Playback dock
  function setPlaying(val) {
    state.playing = val;
    el.playPauseIcon.textContent = val ? '❚❚' : '▶';
    el.playPauseLabel.textContent = val ? 'Pause' : 'Play';
    el.btnPlayPause.setAttribute('aria-label', val ? 'Pause simulation' : 'Play simulation');
    if (val) ensureLoop();
  }

  el.btnPlayPause.addEventListener('click', () => setPlaying(!state.playing));

  el.timeScrubber.addEventListener('input', () => {
    setPlaying(false);
    state.simTime = parseFloat(el.timeScrubber.value);
    el.scrubberTimeLabel.textContent = `t=${state.simTime.toFixed(1)}s`;
    state.lastScrubText = el.scrubberTimeLabel.textContent;
    renderFrame();
  });

  el.btnSpeed.addEventListener('click', () => {
    const speeds = [0.5, 1, 2];
    state.speed = speeds[(speeds.indexOf(state.speed) + 1) % speeds.length];
    el.btnSpeed.textContent = `${state.speed}×`;
  });

  byId('btnAutoSeedNow').addEventListener('click', () => {
    state.layers.auto = true;
    syncLayerButton(el.layerAuto, 'auto');
    rebuildTrajectories();
    renderFrame();
    ensureLoop();
  });

  byId('btnClearCustom').addEventListener('click', () => {
    state.userTrajs = [];
    state.staticDirty = true;
    renderFrame();
    showToast('Cleared added curves');
  });

  // Smooth spring camera controls
  function resetCamera() {
    const minSide = Math.min(viewW, viewH);
    if (state.dim === 2) {
      state.cam2.vx = 0; state.cam2.vy = 0;
      state.cam2.target = { cx: 0, cy: 0, scale: minSide / 8.2 };
    } else {
      state.cam3.vYaw = 0; state.cam3.vPitch = 0;
      state.cam3.target = { yaw: -0.68, pitch: 0.42, scale: minSide / 10.5 };
    }
    ensureLoop();
  }

  byId('btnResetView').addEventListener('click', resetCamera);
  byId('btnZoomIn').addEventListener('click', () => {
    if (state.dim === 2) {
      const base = state.cam2.target || state.cam2;
      state.cam2.target = { cx: base.cx, cy: base.cy, scale: Math.min(1000, base.scale * 1.28) };
    } else {
      const base = state.cam3.target || state.cam3;
      state.cam3.target = { yaw: base.yaw, pitch: base.pitch, scale: Math.min(600, base.scale * 1.28) };
    }
    ensureLoop();
  });
  byId('btnZoomOut').addEventListener('click', () => {
    if (state.dim === 2) {
      const base = state.cam2.target || state.cam2;
      state.cam2.target = { cx: base.cx, cy: base.cy, scale: Math.max(12, base.scale / 1.28) };
    } else {
      const base = state.cam3.target || state.cam3;
      state.cam3.target = { yaw: base.yaw, pitch: base.pitch, scale: Math.max(12, base.scale / 1.28) };
    }
    ensureLoop();
  });

  if (el.viewModeGroup) {
    el.viewModeGroup.querySelectorAll('.cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextView = btn.dataset.view === 'time' ? 'time' : 'phase';
        state.viewMode = nextView;
        el.viewModeGroup.querySelectorAll('.cam-btn').forEach((b) => {
          const active = b.dataset.view === nextView;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        el.cam3dPresets.classList.toggle('hidden', state.dim !== 3 || nextView === 'time');
        el.canvas.style.cursor = nextView === 'time' ? 'default' : 'crosshair';
        state.staticDirty = true;
        renderFrame();
        ensureLoop();
      });
    });
  }

  el.cam3dPresets.querySelectorAll('.cam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = btn.dataset.cam;
      state.cam3.vYaw = 0; state.cam3.vPitch = 0;
      const scale = (state.cam3.target || state.cam3).scale;
      if (c === 'iso') state.cam3.target = { yaw: -0.68, pitch: 0.42, scale };
      else if (c === 'xy') state.cam3.target = { yaw: 0, pitch: Math.PI / 2 - 0.01, scale };
      else if (c === 'xz') state.cam3.target = { yaw: 0, pitch: 0, scale };
      else if (c === 'yz') state.cam3.target = { yaw: -Math.PI / 2, pitch: 0, scale };
      ensureLoop();
    });
  });

  // Pointer + multi-touch pinch-to-zoom handlers
  el.canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const r = el.canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    el.canvas.setPointerCapture(e.pointerId);
    state.pointers.set(e.pointerId, { x: px, y: py });

    state.cam2.vx = 0; state.cam2.vy = 0; state.cam2.target = null;
    state.cam3.vYaw = 0; state.cam3.vPitch = 0; state.cam3.target = null;

    if (state.pointers.size === 1) {
      state.gesture.moved = false;
      state.gesture.startX = px;
      state.gesture.startY = py;
      state.gesture.lastX = px;
      state.gesture.lastY = py;
      state.gesture.lastMoveTs = performance.now();
    } else if (state.pointers.size === 2) {
      const [p1, p2] = [...state.pointers.values()];
      state.gesture.pinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      state.gesture.moved = true;
    }
  });

  el.canvas.addEventListener('pointermove', (e) => {
    const r = el.canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;

    if (!state.pointers.has(e.pointerId)) return;
    state.pointers.set(e.pointerId, { x: px, y: py });

    if (state.pointers.size === 2) {
      const [p1, p2] = [...state.pointers.values()];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const midX = (p1.x + p2.x) * 0.5;
      const midY = (p1.y + p2.y) * 0.5;
      if (state.gesture.pinchDist > 8 && dist > 8) {
        const factor = dist / state.gesture.pinchDist;
        if (state.dim === 2) {
          const before = screenTo2D(midX, midY);
          state.cam2.scale = Math.min(1000, Math.max(12, state.cam2.scale * factor));
          const after = screenTo2D(midX, midY);
          state.cam2.cx += before.x - after.x;
          state.cam2.cy += before.y - after.y;
        } else {
          state.cam3.scale = Math.min(600, Math.max(12, state.cam3.scale * factor));
        }
        state.staticDirty = true;
        renderFrame();
      }
      state.gesture.pinchDist = dist;
      return;
    }

    const dx = px - state.gesture.lastX;
    const dy = py - state.gesture.lastY;
    const now = performance.now();
    const dt = Math.max(0.004, Math.min(0.05, (now - state.gesture.lastMoveTs) / 1000));
    state.gesture.lastMoveTs = now;

    if (Math.hypot(px - state.gesture.startX, py - state.gesture.startY) > 5) {
      state.gesture.moved = true;
      el.canvas.style.cursor = 'grabbing';
    }
    if (state.gesture.moved) {
      if (state.dim === 2) {
        state.cam2.cx -= dx / state.cam2.scale;
        state.cam2.cy += dy / state.cam2.scale;
        state.cam2.vx = (-dx / state.cam2.scale) / dt;
        state.cam2.vy = (dy / state.cam2.scale) / dt;
      } else {
        state.cam3.yaw -= dx * 0.0075;
        state.cam3.pitch = Math.max(-1.55, Math.min(1.55, state.cam3.pitch + dy * 0.0075));
        state.cam3.vYaw = (-dx * 0.0075) / dt;
        state.cam3.vPitch = (dy * 0.0075) / dt;
      }
      state.staticDirty = true;
      renderFrame();
    }
    state.gesture.lastX = px;
    state.gesture.lastY = py;
  });

  function endPointer(e) {
    if (!state.pointers.has(e.pointerId)) return;
    const wasSingleTap = state.pointers.size === 1 && !state.gesture.moved && e.type === 'pointerup';
    state.pointers.delete(e.pointerId);
    if (el.canvas.hasPointerCapture(e.pointerId)) el.canvas.releasePointerCapture(e.pointerId);

    if (wasSingleTap && state.viewMode === 'phase' && state.dim === 2 && state.mode !== 'solution') {
      const r = el.canvas.getBoundingClientRect();
      const m = screenTo2D(e.clientX - r.left, e.clientY - r.top);
      state.userTrajs.push(integrateRK4(m.x, m.y, 0, true));
      state.staticDirty = true;
      renderFrame();
    }
    if (state.pointers.size === 0) {
      el.canvas.style.cursor = state.viewMode === 'time' ? 'default' : 'crosshair';
      ensureLoop();
    }
  }
  el.canvas.addEventListener('pointerup', endPointer);
  el.canvas.addEventListener('pointercancel', endPointer);

  el.canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = el.canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const factor = Math.pow(1.0018, -Math.max(-300, Math.min(300, e.deltaY)));
    state.cam2.target = null;
    state.cam3.target = null;

    if (state.dim === 2) {
      const before = screenTo2D(px, py);
      state.cam2.scale = Math.min(1000, Math.max(12, state.cam2.scale * factor));
      const after = screenTo2D(px, py);
      state.cam2.cx += before.x - after.x;
      state.cam2.cy += before.y - after.y;
    } else {
      state.cam3.scale = Math.min(600, Math.max(12, state.cam3.scale * factor));
    }
    state.staticDirty = true;
    renderFrame();
  }, { passive: false });

  // Theme, Export PNG, Copy Report, Share Link, History Drawer
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    el.iconMoon.classList.toggle('hidden', theme === 'dark');
    el.iconSun.classList.toggle('hidden', theme !== 'dark');
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
    state.staticDirty = true;
    renderFrame();
  }

  byId('themeBtn').addEventListener('click', () => {
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  });

  byId('exportPngBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = `phaselab-${state.dim}d-${state.viewMode}-${state.activePresetId || 'custom'}.png`;
    a.href = el.canvas.toDataURL('image/png');
    a.click();
    showToast('PNG snapshot downloaded');
  });

  byId('shareLinkBtn').addEventListener('click', () => {
    const url = state.activePresetId
      ? `${window.location.origin}/?preset=${encodeURIComponent(state.activePresetId)}`
      : `${window.location.origin}/`;
    copyText(url, 'Link copied');
  });

  byId('copyReportBtn').addEventListener('click', () => {
    let report = `PhaseLab — ${state.dim}×${state.dim} ${state.mode} report\n`;
    if (state.mode === 'matrix' && state.analysis) {
      const res = state.analysis;
      const m = state.dim === 2 ? state.mat2 : state.mat3;
      report += `Matrix A: [${m.join(', ')}]\n`;
      report += `Trace: ${fmt(res.tr)}, Determinant: ${fmt(res.det)}, Rank: ${res.rank}, Nullity: ${res.nullity}\n`;
      report += `Characteristic polynomial: ${res.charPoly}\n`;
      report += `Eigenvalues: ${res.eigenvalsText}\n`;
      report += `Eigenvectors: ${res.eigenvecsText}\n`;
      report += `Wronskian: ${res.wronskianText}\n`;
      report += `Equilibrium: ${res.eqText}\n`;
      report += `Stability: ${res.stabilityText}\n`;
      report += `General solution: ${res.genSolText}\n`;
    } else if (state.mode === 'equations') {
      report += state.dim === 2
        ? `dx/dt = ${state.eq2.dx}\ndy/dt = ${state.eq2.dy}\n`
        : `dx/dt = ${state.eq3.dx}\ndy/dt = ${state.eq3.dy}\ndz/dt = ${state.eq3.dz}\n`;
    } else {
      report += state.dim === 2
        ? `x(t) = ${state.sol2.x}\ny(t) = ${state.sol2.y}\n`
        : `x(t) = ${state.sol3.x}\ny(t) = ${state.sol3.y}\nz(t) = ${state.sol3.z}\n`;
    }
    copyText(report, 'Analysis report copied');
  });

  byId('historyBtn').addEventListener('click', () => toggleDrawer(true));
  byId('btnCloseHistory').addEventListener('click', () => toggleDrawer(false));
  el.historyBackdrop.addEventListener('click', () => toggleDrawer(false));
  byId('btnClearHistory').addEventListener('click', () => {
    state.history = state.history.filter((h) => h.pinned);
    persistHistory();
    showToast('Cleared unpinned entries');
  });

  // Sidebar tabs (Controls | Analysis) — keeps every feature obvious with zero buried scrolling
  function setPanelTab(tab) {
    const isAnalysis = tab === 'analysis';
    el.panelTabControl.style.setProperty('--idx', isAnalysis ? '1' : '0');
    el.panelTabControl.querySelectorAll('.seg-btn').forEach((b) => {
      const active = b.dataset.panel === tab;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    el.panelTabControls.classList.toggle('hidden', isAnalysis);
    el.panelTabAnalysis.classList.toggle('hidden', !isAnalysis);
    if (!isAnalysis) {
      updateSegmentedIndicators();
    }
  }

  el.panelTabControl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => setPanelTab(btn.dataset.panel));
  });
  el.jumpToAnalysisBtn.addEventListener('click', () => setPanelTab('analysis'));
  el.backToControlsBtn.addEventListener('click', () => setPanelTab('controls'));

  // Mobile/Tablet slide-out left drawer & Desktop collapse handle (Desmos-style)
  const isCompactViewport = () => window.matchMedia('(max-width: 960px)').matches;
  function syncInspectorInert() {
    if (isCompactViewport()) {
      el.inspectorPane.inert = !el.workstation.classList.contains('drawer-open');
    } else {
      el.inspectorPane.inert = el.workstation.classList.contains('panel-collapsed');
    }
  }
  function setMobileDrawer(open) {
    el.workstation.classList.toggle('drawer-open', open);
    el.mobileMenuBtn.setAttribute('aria-expanded', String(open));
    syncInspectorInert();
    if (open) {
      updateSegmentedIndicators();
      el.panelTabControl.style.setProperty('--idx', el.panelTabAnalysis.classList.contains('hidden') ? '0' : '1');
    }
  }
  function setDesktopCollapsed(collapsed) {
    el.workstation.classList.toggle('panel-collapsed', collapsed);
    syncInspectorInert();
    setTimeout(resizeCanvas, 260);
  }

  el.mobileMenuBtn.addEventListener('click', () => {
    setMobileDrawer(!el.workstation.classList.contains('drawer-open'));
  });
  el.closeSidebarBtn.addEventListener('click', () => setMobileDrawer(false));
  el.sidebarBackdrop.addEventListener('click', () => setMobileDrawer(false));
  el.desktopCollapseBtn.addEventListener('click', () => setDesktopCollapsed(true));
  el.edgeOpenBtn.addEventListener('click', () => {
    if (isCompactViewport()) setMobileDrawer(true);
    else setDesktopCollapsed(false);
  });
  document.querySelectorAll('[data-close-drawer]').forEach((link) => {
    link.addEventListener('click', () => setMobileDrawer(false));
  });

  // Auto-close mobile drawer softly after adding a curve so user immediately sees the graph
  el.btnAddSeed.addEventListener('click', () => {
    if (isCompactViewport()) setMobileDrawer(false);
  });

  // Smooth, header-offset scrolling for all in-page menu & footer links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      setMobileDrawer(false);
      toggleDrawer(false);
      if (href === '#workstation') {
        window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      } else {
        target.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
      }
      try {
        window.history.replaceState(null, '', href);
      } catch {
        // ignore
      }
    });
  });

  // Wire "Load example" links from the reference guide below the fold
  document.querySelectorAll('[data-open-preset]').forEach((node) => {
    node.addEventListener('click', (e) => {
      e.preventDefault();
      setPanelTab('controls');
      loadPresetById(node.getAttribute('data-open-preset'), { scrollToTop: true });
    });
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key === 'Escape') {
      toggleDrawer(false);
      setMobileDrawer(false);
    } else if (e.code === 'Space') {
      e.preventDefault();
      setPlaying(!state.playing);
    } else if (e.key === 'r' || e.key === 'R') {
      resetCamera();
    } else if (e.key === 'c' || e.key === 'C') {
      state.userTrajs = [];
      state.staticDirty = true;
      renderFrame();
      showToast('Cleared added curves');
    }
  });

  // ResizeObserver for crisp layout resizing across desktop & mobile orientation flips
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => resizeCanvas()).observe(el.canvas.parentElement);
  }
  window.addEventListener('resize', resizeCanvas, { passive: true });

  // =========================================================================
  // 9. BOOTSTRAP
  // =========================================================================
  const savedTheme = (() => {
    try { return localStorage.getItem(THEME_KEY); } catch { return null; }
  })();
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
  setPlaying(!REDUCED_MOTION);
  loadHistory();
  resizeCanvas();

  const urlPreset = new URLSearchParams(window.location.search).get('preset');
  if (urlPreset && loadPresetById(urlPreset, { updateUrl: false })) {
    // Loaded preset from deep link
  } else {
    populatePresets();
    syncInputsFromState();
    recomputeAll(true);
  }
  const googleFontsLink = byId('googleFontsLink');
  if (googleFontsLink && googleFontsLink.media !== 'all') {
    googleFontsLink.media = 'all';
  }
  syncInspectorInert();
  window.addEventListener('resize', syncInspectorInert, { passive: true });
  el.historyDrawer.inert = true;
  ensureLoop();
})();
