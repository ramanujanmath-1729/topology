// ============================================================================
// Topology in Motion — Studio Proof Animation Engine (Built from Scratch)
// Every animation is a continuous, living mathematical visualization tied
// directly to a theorem's proof mechanism.
// ============================================================================

window.ALL_VISUAL_THEOREMS = [];
window.VT_BY_BNUM = {};
window.VT_BY_LID_CONCEPT = {};

window.VT = {
  C: {
    cyan: '#22d3ee', sky: '#38bdf8', blue: '#60a5fa', violet: '#a78bfa', purple: '#c084fc',
    pink: '#f472b6', rose: '#fb7185', red: '#ef4444', amber: '#fbbf24', gold: '#fde68a',
    green: '#34d399', mint: '#6ee7b7', slate: '#94a3b8', dim: '#475569', ink: '#e2e8f0'
  },
  prep(cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = cv.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || cv.clientWidth || 720));
    const h = Math.max(240, Math.round(rect.height || cv.clientHeight || 320));
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.setLineDash([]);
    return { ctx, w, h };
  },
  clear(ctx, w, h) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.82);
    g.addColorStop(0, '#0e223d');
    g.addColorStop(0.55, '#071324');
    g.addColorStop(1, '#020710');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.fillStyle = 'rgba(148,197,255,0.08)';
    for (let x = 24; x < w; x += 32) for (let y = 24; y < h; y += 32) ctx.fillRect(x, y, 1.2, 1.2);
    ctx.restore();
  },
  p3(x, y, z, rx, ry, cx, cy, scale = 1) {
    const y1 = y * Math.cos(rx) - z * Math.sin(rx), z1 = y * Math.sin(rx) + z * Math.cos(rx);
    const x2 = x * Math.cos(ry) + z1 * Math.sin(ry), z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
    const p = 380 / (400 + z2);
    return [cx + x2 * p * scale, cy + y1 * p * scale, z2];
  },
  text(ctx, str, x, y, col = '#e2e8f0', align = 'left', font = '600 13px system-ui,sans-serif') {
    ctx.save(); ctx.fillStyle = col; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 5; ctx.fillText(str, x, y); ctx.restore();
  },
  caption(ctx, w, str) {
    VT.text(ctx, str, w / 2, 20, '#9fb3c8', 'center', '600 12.5px system-ui,sans-serif');
  },
  dot(ctx, x, y, r = 5, fill = '#fbbf24', stroke = '#07111e') {
    ctx.save(); ctx.shadowColor = fill; ctx.shadowBlur = r * 3.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    ctx.shadowBlur = 0;
    if (stroke) { ctx.lineWidth = 1.6; ctx.strokeStyle = stroke; ctx.stroke(); }
    ctx.restore();
  },
  openDot(ctx, x, y, r = 5, stroke = '#38bdf8') {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#060f1c'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = stroke;
    ctx.shadowColor = stroke; ctx.shadowBlur = 8; ctx.stroke(); ctx.restore();
  },
  line(ctx, x1, y1, x2, y2, col = '#38bdf8', lw = 2, dash = null, glow = 0) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
    if (dash) ctx.setLineDash(dash);
    if (glow) { ctx.shadowColor = col; ctx.shadowBlur = glow; }
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  },
  poly(ctx, pts, col = '#38bdf8', lw = 2.2, glow = 10, close = false, fill = null) {
    if (!pts.length) return;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    if (glow) { ctx.shadowColor = col; ctx.shadowBlur = glow; }
    ctx.stroke(); ctx.restore();
  },
  circle(ctx, x, y, r, col = '#38bdf8', lw = 2, fill = null, dash = null, glow = 10) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (dash) ctx.setLineDash(dash);
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    if (glow) { ctx.shadowColor = col; ctx.shadowBlur = glow; }
    ctx.stroke(); ctx.restore();
  },
  arrow(ctx, x1, y1, x2, y2, col = '#38bdf8', lw = 2) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw;
    ctx.shadowColor = col; ctx.shadowBlur = 7;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 10 * Math.cos(a - 0.38), y2 - 10 * Math.sin(a - 0.38));
    ctx.lineTo(x2 - 10 * Math.cos(a + 0.38), y2 - 10 * Math.sin(a + 0.38));
    ctx.closePath(); ctx.fill(); ctx.restore();
  },
  pill(ctx, x, y, txt, bg = 'rgba(15,23,42,0.9)', border = '#38bdf8', fg = '#e2e8f0') {
    ctx.save(); ctx.font = '600 12px system-ui,sans-serif';
    const tw = ctx.measureText(txt).width, pw = tw + 18, ph = 24;
    ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 1.3;
    ctx.shadowColor = border; ctx.shadowBlur = 12;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, 12); else ctx.rect(x - pw / 2, y - ph / 2, pw, ph);
    ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y);
    ctx.restore();
  },
  box(x, y, w, h, xmin, xmax, ymin, ymax) {
    return { x, y, w, h, xmin, xmax, ymin, ymax,
      X: v => x + (v - xmin) / (xmax - xmin) * w,
      Y: v => y + h - (v - ymin) / (ymax - ymin) * h };
  },
  axes(ctx, B, col = 'rgba(148,163,184,0.42)') {
    const y0 = (B.ymin <= 0 && B.ymax >= 0) ? B.Y(0) : B.y + B.h;
    const x0 = (B.xmin <= 0 && B.xmax >= 0) ? B.X(0) : B.x;
    VT.line(ctx, B.x, y0, B.x + B.w, y0, col, 1.2);
    VT.line(ctx, x0, B.y, x0, B.y + B.h, col, 1.2);
  },
  plot(ctx, B, fn, a, b, col = '#38bdf8', lw = 2.4, n = 220, glow = 10) {
    const pts = [];
    for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, v = fn(t); if (isFinite(v)) pts.push([B.X(t), B.Y(v)]); }
    VT.poly(ctx, pts, col, lw, glow);
  },
  clamp01(v) { return Math.max(0, Math.min(1, v)); },
  lerp(a, b, t) { return a + (b - a) * t; },
  ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); },
  local(u, st, n) { return Math.max(0, Math.min(1, u * n - st)); },
  hsl(h, s = 88, l = 62, a = 1) { return `hsla(${h},${s}%,${l}%,${a})`; },
  S(label, math) { return { label, math }; }
};

window.registerProofAnim = function(def) {
  if (def.bnum && window.VT_BY_BNUM[def.bnum]) return; // keep first registration, zero duplicates
  const n = (def.steps || []).length;
  (def.steps || []).forEach((s, i) => {
    if (s.u === undefined) s.u = (i + 0.55) / n;
    if (s.minU === undefined) s.minU = i / n;
  });
  window.ALL_VISUAL_THEOREMS.push(def);
  if (def.bnum) (window.VT_BY_BNUM[def.bnum] = window.VT_BY_BNUM[def.bnum] || []).push(def);
  else if (def.lid) (window.VT_BY_LID_CONCEPT[def.lid] = window.VT_BY_LID_CONCEPT[def.lid] || []).push(def);
};

function getProofStepIdx(def, u) {
  const steps = def.steps || [];
  let best = 0;
  for (let i = 0; i < steps.length; i++) if (u >= (steps[i].minU !== undefined ? steps[i].minU : i / steps.length)) best = i;
  return best;
}

let vtObserver = null;
function ensureVTObserver() {
  if (vtObserver || typeof IntersectionObserver === 'undefined') return;
  vtObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting && !en.target._vtHydrated) {
        en.target._vtHydrated = true;
        if (en.target._vtPaint) en.target._vtPaint();
      }
    });
  }, { rootMargin: '200px' });
}

window.buildVTCard = function(def, showLessonLink = false) {
  ensureVTObserver();
  const steps = def.steps || [];
  const card = document.createElement('div');
  card.className = 'lab-card vt-card';
  card.id = 'anim-' + (def.bnum || def.lid).replace(/[^a-zA-Z0-9_-]/g, '_');

  const stepBtnsHtml = steps.map((s, idx) =>
    `<button type="button" class="stbtn" data-idx="${idx}" data-u="${s.u}">Step ${idx + 1}</button>`).join('');
  const stepBodiesHtml = steps.map((s, idx) =>
    `<div class="vt-step-item${idx === 0 ? ' active' : ''}" data-idx="${idx}">` +
    `<strong style="color:#fbbf24;">Step ${idx + 1}/${steps.length} — ${s.label}:</strong> <span>${s.math}</span></div>`).join('');

  card.innerHTML =
    `<div class="lab-head">
      <div><small>Interactive Proof Studio · Module ${def.modNum} · Lesson ${def.lid} · ${def.tag}</small><h3>${def.title}</h3></div>
      <span class="lab-badge">Step 1/${steps.length}</span>
    </div>
    ${def.proofCue ? `<div class="vt-motive"><strong>What to watch in the proof:</strong> ${def.proofCue}</div>` : ''}
    <canvas class="lab-cv" style="height:320px;"></canvas>
    <div class="vt-progress"><div class="vt-progress-fill"></div></div>
    <div class="lab-ctrl">
      <button type="button" class="play">▶ Play Proof</button>
      ${stepBtnsHtml}
      <button type="button" class="rst" title="Reset">↺</button>
      <label>Scrub proof: <input type="range" min="0" max="1" step="0.002" value="${steps[0] ? steps[0].u : 0.15}" /></label>
    </div>
    <div class="vt-steps-panel">${stepBodiesHtml}</div>
    ${showLessonLink ? `<p class="lab-cap" style="margin-top:8px;"><a href="#lesson/${def.lid}">Open Lesson ${def.lid} &amp; Full Proof →</a></p>` : ''}`;

  const cv = card.querySelector('canvas');
  const sl = card.querySelector('input');
  const badge = card.querySelector('.lab-badge');
  const play = card.querySelector('.play');
  const fill = card.querySelector('.vt-progress-fill');
  const stBtns = [...card.querySelectorAll('.stbtn')];
  const stItems = [...card.querySelectorAll('.vt-step-item')];
  let raf = null, lastSt = -1;

  const paint = () => {
    const u = parseFloat(sl.value);
    const st = getProofStepIdx(def, u);
    stBtns.forEach((b, i) => b.classList.toggle('on', i === st));
    if (st !== lastSt) { stItems.forEach((el, i) => el.classList.toggle('active', i === st)); lastSt = st; }
    fill.style.width = (u * 100).toFixed(1) + '%';
    badge.textContent = `Step ${st + 1}/${steps.length}`;
    const { ctx, w, h } = VT.prep(cv);
    try { def.draw(ctx, w, h, u, badge, st); }
    catch (err) { VT.clear(ctx, w, h); VT.caption(ctx, w, 'Render error: ' + err.message); }
  };

  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = null; } play.textContent = '▶ Play Proof'; };
  sl.oninput = () => { stop(); card._vtHydrated = true; paint(); };
  card.querySelector('.rst').onclick = () => { stop(); sl.value = 0; card._vtHydrated = true; paint(); };
  stBtns.forEach(btn => btn.onclick = () => { stop(); sl.value = btn.dataset.u; card._vtHydrated = true; paint(); });
  play.onclick = () => {
    if (raf) return stop();
    card._vtHydrated = true;
    play.textContent = '❚❚ Pause';
    const startU = parseFloat(sl.value) >= 0.98 ? 0 : parseFloat(sl.value);
    const dur = def.duration || 9500;
    const t0 = performance.now() - startU * dur;
    const tick = now => {
      if (!card.isConnected) return stop();
      const u = Math.min(1, (now - t0) / dur);
      sl.value = u.toFixed(3);
      paint();
      if (u < 1) raf = requestAnimationFrame(tick); else stop();
    };
    raf = requestAnimationFrame(tick);
  };

  card._vtPaint = paint;
  if (vtObserver) vtObserver.observe(card); else paint();
  return card;
};

// ============================================================================
// Studio Proof Animations — Modules 0 to 6 (10 original continuous animations)
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// 1. Mod 0 — Theorem 0.36: Cantor's Diagonal Argument
registerProofAnim({
  lid: '0.9', bnum: '0.36', modNum: 0, tag: 'Theorem 0.36',
  title: "Cantor's Diagonal Argument: Live Anti-Diagonal Construction",
  proofCue: 'Watch the golden scanner sweep down the diagonal $a_{n,n}$ and flip each bit to build $d(n) = 1 - a_{n,n}$, visibly defeating every row $f(n)$ one by one.',
  steps: [
    S('Assume an enumeration', 'Suppose $f\\colon \\N \\to \\{0,1\\}^\\N$ lists every binary sequence as rows $f(1), f(2), \\dots$.'),
    S('Scan the main diagonal', 'Read the diagonal entries $a_{n,n} = f(n)(n)$ along the diagonal of the infinite table.'),
    S('Flip every diagonal bit', 'Define $d(n) = 1 - a_{n,n}$. Then $d$ differs from $f(n)$ at position $n$ for every $n$, so $d$ is missing from the list!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const rows = [[0,1,1,0,1,0],[1,1,0,1,0,1],[0,0,1,1,0,0],[1,0,0,0,1,1],[0,1,0,1,1,0],[1,0,1,0,0,1]];
    const cell = 32, gx = w * 0.26, gy = 48;
    const scan = st === 0 ? 0 : (st === 1 ? VT.local(u, 1, 3) * 6 : 6);
    const flip = st < 2 ? 0 : VT.local(u, 2, 3) * 6;
    for (let r = 0; r < 6; r++) {
      VT.text(ctx, `f(${r + 1})`, gx - 16, gy + r * cell + cell / 2, C.slate, 'right', '700 12px monospace');
      for (let c = 0; c < 6; c++) {
        const x = gx + c * cell, y = gy + r * cell, isD = r === c && r < scan;
        ctx.save();
        ctx.fillStyle = isD ? 'rgba(251,191,36,0.28)' : 'rgba(30,41,59,0.65)';
        ctx.strokeStyle = isD ? C.amber : 'rgba(148,163,184,0.22)';
        ctx.lineWidth = isD ? 2.2 : 1;
        if (isD) { ctx.shadowColor = C.amber; ctx.shadowBlur = 12; }
        ctx.fillRect(x, y, cell - 3, cell - 3); ctx.strokeRect(x, y, cell - 3, cell - 3); ctx.restore();
        VT.text(ctx, String(rows[r][c]), x + cell / 2 - 1.5, y + cell / 2 - 1.5, isD ? C.gold : C.ink, 'center', '700 14px monospace');
      }
      if (r < flip) VT.text(ctx, `≠ d(${r + 1})`, gx + 6 * cell + 14, gy + r * cell + cell / 2, C.rose, 'left', '700 12px system-ui');
    }
    const dy = gy + 6 * cell + 22;
    VT.text(ctx, 'd =', gx - 16, dy + cell / 2, C.green, 'right', '800 13px monospace');
    for (let c = 0; c < 6; c++) {
      const x = gx + c * cell, ok = c < flip;
      ctx.save();
      ctx.fillStyle = ok ? 'rgba(52,211,153,0.26)' : 'rgba(15,23,42,0.5)';
      ctx.strokeStyle = ok ? C.green : 'rgba(148,163,184,0.2)';
      ctx.lineWidth = ok ? 2.2 : 1;
      if (ok) { ctx.shadowColor = C.green; ctx.shadowBlur = 12; }
      ctx.fillRect(x, dy, cell - 3, cell - 3); ctx.strokeRect(x, dy, cell - 3, cell - 3); ctx.restore();
      VT.text(ctx, ok ? String(1 - rows[c][c]) : '?', x + cell / 2 - 1.5, dy + cell / 2 - 1.5, ok ? C.mint : C.dim, 'center', '700 14px monospace');
    }
    VT.caption(ctx, w, 'Anti-diagonal sequence d(n) = 1 − f(n)(n) escapes every row');
  }
});

// 2. Mod 1 — Proposition 1.14: Unit Balls Determine Norms
registerProofAnim({
  lid: '1.3', bnum: '1.14', modNum: 1, tag: 'Proposition 1.14',
  title: 'Unit Balls of p-Norms Morphing from Diamond to Disc to Square',
  proofCue: 'As $p$ increases continuously from $1 \\to 2 \\to \\infty$, the unit ball swells from a diamond to a circle to a square while the dashed gauge $tB$ tracks $\\|x\\|_p = \\inf\\{t &gt; 0 : x \\in tB\\}$.',
  steps: [
    S('p = 1 (Taxicab diamond)', 'The $\\ell^1$ unit ball $\\{|x_1|+|x_2| \\le 1\\}$ is a diamond.'),
    S('p = 2 (Euclidean disc)', 'For $1 \\le p \\le q \\le \\infty$, the balls nest: $B_1 \\subseteq B_p \\subseteq B_q \\subseteq B_\\infty$.'),
    S('p → ∞ (Sup-norm square)', 'The norm is recovered from the ball via the Minkowski gauge $\\|x\\| = \\inf\\{t &gt; 0 : x \\in tB\\}$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const p = u < 0.5 ? 1 + 2 * u : 2 + Math.pow((u - 0.5) / 0.5, 3) * 50;
    const cx = w * 0.4, cy = h * 0.55, R = 98;
    VT.line(ctx, cx - 135, cy, cx + 135, cy, 'rgba(148,163,184,0.35)', 1);
    VT.line(ctx, cx, cy - 118, cx, cy + 118, 'rgba(148,163,184,0.35)', 1);
    const drawBall = (scale, col, lw, dash, fill) => {
      const pts = [];
      for (let i = 0; i <= 240; i++) {
        const th = i / 240 * Math.PI * 2, vx = Math.cos(th), vy = Math.sin(th);
        const nrm = Math.pow(Math.pow(Math.abs(vx), p) + Math.pow(Math.abs(vy), p), 1 / p);
        pts.push([cx + R * scale * vx / nrm, cy - R * scale * vy / nrm]);
      }
      ctx.save(); if (dash) ctx.setLineDash(dash);
      VT.poly(ctx, pts, col, lw, 14, true, fill); ctx.restore();
    };
    drawBall(1, VT.hsl(190 + 130 * u, 92, 62), 3, null, 'rgba(56,189,248,0.12)');
    const X = [0.62, 0.48], nx = Math.pow(Math.pow(X[0], p) + Math.pow(X[1], p), 1 / p);
    drawBall(nx, C.amber, 1.8, [6, 5], null);
    VT.dot(ctx, cx + R * X[0], cy - R * X[1], 6, C.amber);
    VT.text(ctx, 'x', cx + R * X[0] + 10, cy - R * X[1] - 10, C.gold, 'left', '700 14px system-ui');
    VT.pill(ctx, w * 0.8, h * 0.36, `p = ${p > 40 ? '∞' : p.toFixed(2)}`, 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    VT.pill(ctx, w * 0.8, h * 0.52, `‖x‖ₚ = ${nx.toFixed(3)}`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.pill(ctx, w * 0.8, h * 0.68, 'x ∈ tB  ⇔  ‖x‖ ≤ t', 'rgba(15,23,42,0.9)', C.cyan, '#a5f3fc');
    VT.caption(ctx, w, 'Unit ball B = {‖x‖ₚ ≤ 1} morphing continuously with p');
  }
});

// 3. Mod 1 — Theorem 1.50: Banach Contraction Principle
registerProofAnim({
  lid: '1.12', bnum: '1.50', modNum: 1, tag: 'Theorem 1.50',
  title: 'Banach Contraction Principle: Live Cobweb & Exponential Decay',
  proofCue: 'Watch the glowing cobweb bounce between $y = \\cos x$ and $y = x$ while the distance bars $|x_n - x^*|$ collapse geometrically like $k^n$ into the unique fixed point $x^* \\approx 0.739$.',
  steps: [
    S('Contraction on [0,1]', '$f(x) = \\cos x$ satisfies $|f(x)-f(y)| \\le k|x-y|$ with $k = \\sin 1 &lt; 1$.'),
    S('Geometric Cauchy bound', 'Step sizes shrink by $k^n$, so $d(x_m, x_n) \\le \\frac{k^n}{1-k}d(x_1,x_0) \\to 0$.'),
    S('Unique fixed point x*', 'Completeness gives $x_n \\to x^*$, continuity gives $f(x^*)=x^*$, and $d(x^*,y) \\le k\\,d(x^*,y)$ forces uniqueness.')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(58, 36, Math.min(w * 0.54, h * 1.25), h - 70, 0, 1.05, 0, 1.05);
    VT.axes(ctx, B);
    VT.plot(ctx, B, x => x, 0, 1.05, 'rgba(148,163,184,0.75)', 1.5, 2, 0);
    VT.plot(ctx, B, Math.cos, 0, 1.05, C.cyan, 3);
    const N = 1 + Math.floor(VT.ease(u) * 14);
    let x = 0.05; const pts = [[B.X(x), B.Y(0)]], xs = [x];
    for (let i = 0; i < N; i++) { const y = Math.cos(x); pts.push([B.X(x), B.Y(y)], [B.X(y), B.Y(y)]); x = y; xs.push(x); }
    VT.poly(ctx, pts, C.amber, 2, 12);
    VT.dot(ctx, B.X(x), B.Y(x), 6, C.pink);
    const xstar = 0.7390851332;
    if (st >= 2) { VT.dot(ctx, B.X(xstar), B.Y(xstar), 8, C.green); VT.text(ctx, 'x* ≈ 0.739', B.X(xstar) + 12, B.Y(xstar) + 16, C.mint, 'left', '700 13px system-ui'); }
    const px = B.x + B.w + 38, pw = w - px - 24;
    VT.text(ctx, '|xₙ − x*|', px + pw / 2, 46, C.slate, 'center', '600 12px system-ui');
    xs.slice(0, 12).forEach((v, i) => {
      const e = Math.abs(v - xstar), bw = Math.min(pw, e / 0.7 * pw);
      ctx.save(); ctx.fillStyle = VT.hsl(30 + i * 11, 90, 60); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8;
      ctx.fillRect(px, 60 + i * 18, Math.max(2, bw), 11); ctx.restore();
    });
    VT.caption(ctx, w, `Iterates n = ${N}  ·  xₙ = ${x.toFixed(5)} → x*`);
  }
});

// 4. Mod 1 — Theorem 1.58: Baire Category Theorem
registerProofAnim({
  lid: '1.14', bnum: '1.58', modNum: 1, tag: 'Theorem 1.58',
  title: 'Baire Category Theorem: Telescoping Closed Balls in Dense Open Sets',
  proofCue: 'Watch each dense open set $U_n$ intersect the previous ball $B_{n-1}$, letting us tuck a glowing closed ball $\\overline{B}_n$ of radius $&lt; 1/n$ inside until completeness traps $x \\in W \\cap \\bigcap U_n$.',
  steps: [
    S('Start in open target W', 'Pick a ball $B_0 = B(x_0, r_0) \\subseteq W$ inside any nonempty open target $W$.'),
    S('Inductive nested balls', 'Since $U_n$ is dense open, $U_n \\cap B_{n-1}$ is nonempty open; tuck $\\overline{B}(x_n, r_n) \\subseteq U_n \\cap B_{n-1}$ with $r_n &lt; \\min(r_{n-1}/2, 1/n)$.'),
    S('Completeness pins x', 'By Cantor Intersection (Theorem 1.47), $x \\in \\bigcap_{n=1}^\\infty \\overline{B}(x_n, r_n) \\subseteq W \\cap \\bigcap U_n \\ne \\varnothing$.')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.55;
    ctx.save(); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.roundRect(cx - 195, cy - 108, 390, 216, 24); ctx.stroke(); ctx.restore();
    VT.text(ctx, 'Open target W', cx - 180, cy - 90, C.slate, 'left', '600 12px system-ui');
    const prog = VT.ease(u) * 4;
    const balls = [
      { x: cx - 28, y: cy, r: 88, col: C.sky, lbl: 'B₀' },
      { x: cx + 10, y: cy + 8, r: 48, col: C.violet, lbl: 'B̄₁ ⊆ U₁' },
      { x: cx + 22, y: cy + 12, r: 24, col: C.pink, lbl: 'B̄₂ ⊆ U₂' },
      { x: cx + 26, y: cy + 13, r: 10, col: C.amber, lbl: 'B̄₃' }
    ];
    balls.forEach((bl, i) => {
      const s = VT.clamp01(prog - i);
      if (s <= 0) return;
      VT.circle(ctx, bl.x, bl.y, bl.r * s, bl.col, 2.2, 'rgba(56,189,248,0.08)', i === 0 ? [5, 3] : null, 12);
      if (s > 0.6) VT.text(ctx, bl.lbl, bl.x + bl.r + 8, bl.y - 6 + i * 8, bl.col, 'left', '700 11.5px system-ui');
    });
    if (st >= 2) {
      VT.dot(ctx, cx + 26, cy + 13, 6.5, C.green, '#fff');
      VT.pill(ctx, cx, h - 22, 'x ∈ ⋂ B̄ₙ ⊆ W ∩ ⋂ Uₙ  ⇒  ⋂ Uₙ is dense!', 'rgba(6,78,59,0.9)', C.green, C.mint);
    }
    VT.caption(ctx, w, 'Nested closed balls of radius → 0 converge inside every dense open Uₙ');
  }
});

// 5. Mod 2 — Counterexample 2.41: Wrapping [0,1) onto S^1
registerProofAnim({
  lid: '2.13', bnum: '2.41', modNum: 2, tag: 'Counterexample 2.41',
  title: 'Wrapping [0,1) onto S¹: Continuous Bijection, Discontinuous Inverse',
  proofCue: 'Watch the straight interval $[0,1)$ bend continuously into the circle $S^1$. The green open set $[0,\\varepsilon)$ becomes a one-sided arc at $(1,0)$ that is NOT open in $S^1$.',
  steps: [
    S('The continuous bijection', '$f(t) = (\\cos 2\\pi t, \\sin 2\\pi t)$ maps $[0,1)$ bijectively and continuously onto $S^1$.'),
    S('Bending the interval', 'As $t \\to 1^-$, $f(t)$ curls right back into $f(0) = (1,0)$.'),
    S('Inverse fails at (1,0)', '$U = [0,\\varepsilon)$ is open in $[0,1)$, yet $f(U)$ contains no open arc around $(1,0)$ in $S^1$, so $f^{-1}$ is discontinuous.')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const m = st === 0 ? VT.local(u, 0, 3) * 0.15 : (st === 1 ? 0.15 + 0.85 * VT.local(u, 1, 3) : 1);
    const cx = w * 0.5, cy = h * 0.55, R = 86, L = 2 * Math.PI * R;
    const pos = t => [VT.lerp(cx - L * 0.3 + t * L * 0.6, cx + R * Math.cos(t * 2 * Math.PI), m), VT.lerp(cy + R, cy - R * Math.sin(t * 2 * Math.PI), m)];
    for (let i = 0; i < 150; i++) {
      const t0 = i / 150, t1 = (i + 1) / 150, p0 = pos(t0), p1 = pos(t1 - 1e-6);
      const col = (st >= 2 && t0 < 0.13) ? C.green : (st >= 2 && t0 > 0.87) ? C.rose : VT.hsl(190 + 150 * t0, 90, 62);
      VT.line(ctx, p0[0], p0[1], p1[0], p1[1], col, (st >= 2 && (t0 < 0.13 || t0 > 0.87)) ? 6 : 4, null, 10);
    }
    const p0 = pos(0), pe = pos(0.999);
    VT.dot(ctx, p0[0], p0[1], 6, C.green); VT.openDot(ctx, pe[0], pe[1], 6, C.rose);
    if (st >= 2) VT.pill(ctx, w / 2, 46, 'f([0, ε)) is a one-sided arc: NOT open in S¹', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    VT.caption(ctx, w, 'f(t) = (cos 2πt, sin 2πt) : [0,1) → S¹');
  }
});

// 6. Mod 3 — Counterexample 3.10: Box vs Product Topology
registerProofAnim({
  lid: '3.3', bnum: '3.10', modNum: 3, tag: 'Counterexample 3.10',
  title: 'Box Topology Crushes f⁻¹(U) to {0}',
  proofCue: 'Watch more and more coordinates get restricted to $(-1/n, 1/n)$ in the box topology: the preimage $f^{-1}(U) = \\bigcap_{n=1}^\\infty (-1/n, 1/n)$ shrinks smoothly down to the non-open singleton $\\{0\\}$.',
  steps: [
    S('Diagonal map f(t)=(t,t,…)', 'Each coordinate $\\pi_n \\circ f(t) = t$ is continuous, so $f$ is continuous in the product topology.'),
    S('Restrict infinitely many coordinates', 'In the box topology, $U = \\prod_{n=1}^\\infty (-1/n, 1/n)$ is open around $(0,0,\\dots)$.'),
    S('Preimage collapses to {0}', '$f^{-1}(U) = \\bigcap_{n=1}^\\infty (-1/n, 1/n) = \\{0\\}$ is not open in $\\R$, so $f$ is discontinuous!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cols = 6, gx = 115, bw = (w - 150) / cols, cy = 128;
    const nAct = st === 0 ? 1 : Math.min(6, Math.floor(VT.clamp01((u - 0.25) / 0.5) * 6) + 1);
    for (let n = 1; n <= cols; n++) {
      const x = gx + (n - 1) * bw + bw / 2, half = 64 / n, res = n <= nAct;
      VT.line(ctx, x, 54, x, 200, '#334155', 2);
      VT.line(ctx, x, res ? cy - half : 58, x, res ? cy + half : 196, res ? C.pink : C.sky, res ? 6 : 2.5, null, res ? 12 : 4);
      VT.dot(ctx, x, cy, 4, C.amber);
      VT.text(ctx, res ? `(-1/${n},1/${n})` : 'ℝ', x, 216, res ? C.pink : C.sky, 'center', '600 11px system-ui');
    }
    const preHalf = 70 / nAct, py = 264;
    VT.line(ctx, w * 0.22, py, w * 0.78, py, '#475569', 2);
    VT.line(ctx, w * 0.5 - preHalf, py, w * 0.5 + preHalf, py, st >= 2 ? C.red : C.green, 7, null, 14);
    VT.dot(ctx, w * 0.5, py, 5.5, C.amber);
    VT.text(ctx, st >= 2 ? 'f⁻¹(U) = ⋂ (-1/n,1/n) = {0} (NOT open!)' : `f⁻¹(U) = (-1/${nAct}, 1/${nAct})`, w * 0.5, py + 24, st >= 2 ? C.rose : C.mint, 'center', '700 12.5px system-ui');
    VT.caption(ctx, w, 'Box topology restricts infinitely many coordinates at once');
  }
});

// 7. Mod 3 — Theorem 3.22: 3D Square -> Cylinder -> Torus Morph
registerProofAnim({
  lid: '3.7', bnum: '3.22', modNum: 3, tag: 'Theorem 3.22',
  title: '3D Quotient Morph: Square → Cylinder → Torus',
  proofCue: 'Watch the flat 3D square literally roll into a cylinder (gluing the pink $a$-edges) and then bend into a 3D torus (gluing the cyan $b$-circles)!',
  steps: [
    S('Flat square with edge word aba⁻¹b⁻¹', 'Start with $[0,1]^2$ whose opposite edges carry matching arrows $a$ and $b$.'),
    S('Glue the a-edges into a cylinder', 'Rolling the square along one axis identifies the two pink $a$-edges into a single seam.'),
    S('Glue the b-circles into a torus', 'Bending the cylinder around identifies the two cyan $b$-circles, forming $T^2 \\cong S^1 \\times S^1$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const m1 = VT.ease(VT.clamp01(u * 2.1));
    const m2 = VT.ease(VT.clamp01((u - 0.5) * 2.1));
    const cx = w * 0.5, cy = h * 0.54, rx = 0.55 + 0.25 * m2, ry = 0.35 + u * 1.4;
    const surf = (s, t) => {
      // s,t in [-1,1]
      const r1 = 42, R2 = 95;
      // Square -> Cylinder
      const ang1 = Math.max(0.001, m1 * Math.PI);
      const rad1 = (65 / ang1);
      const cx0 = m1 < 0.01 ? s * 65 : rad1 * Math.sin(s * ang1);
      const cz0 = m1 < 0.01 ? 0 : rad1 * (1 - Math.cos(s * ang1)) - rad1 * 0.35;
      const cy0 = t * 75;
      // Cylinder -> Torus
      const th = s * Math.PI, ph = t * Math.PI;
      const tx = (R2 + r1 * Math.cos(th)) * Math.cos(ph);
      const ty = (R2 + r1 * Math.cos(th)) * Math.sin(ph);
      const tz = r1 * Math.sin(th);
      return [VT.lerp(cx0, tx, m2), VT.lerp(cy0, ty, m2), VT.lerp(cz0, tz, m2)];
    };
    const N = 16;
    for (let i = 0; i <= N; i++) {
      const s = -1 + 2 * i / N, pts = [];
      for (let j = 0; j <= 32; j++) { const [x, y, z] = surf(s, -1 + 2 * j / 32); pts.push(VT.p3(x, y, z, rx, ry, cx, cy, 1.05)); }
      const isSeam = i === 0 || i === N;
      VT.poly(ctx, pts, isSeam ? C.pink : 'rgba(56,189,248,0.45)', isSeam ? 3.2 : 1.2, isSeam ? 14 : 0);
    }
    for (let j = 0; j <= N; j++) {
      const t = -1 + 2 * j / N, pts = [];
      for (let i = 0; i <= 32; i++) { const [x, y, z] = surf(-1 + 2 * i / 32, t); pts.push(VT.p3(x, y, z, rx, ry, cx, cy, 1.05)); }
      const isEnd = j === 0 || j === N;
      VT.poly(ctx, pts, isEnd ? C.cyan : 'rgba(167,139,250,0.4)', isEnd ? 3.2 : 1.2, isEnd ? 14 : 0);
    }
    VT.caption(ctx, w, m2 > 0.2 ? 'Gluing cyan b-circles → 3D Torus T²' : (m1 > 0.2 ? 'Gluing pink a-edges → 3D Cylinder' : 'Flat square [0,1]² with edge identifications'));
  }
});

// 8. Mod 4 — Theorem 4.7: Nets Detect Closure
registerProofAnim({
  lid: '4.2', bnum: '4.7', modNum: 4, tag: 'Theorem 4.7',
  title: 'Nets Detect Closure via Shrinking Neighbourhoods',
  proofCue: 'Watch the open neighbourhood $U \\ni x$ shrink continuously under reverse inclusion ($U \\le V \\iff V \\subseteq U$), pulling the selected net point $x_U \\in U \\cap A$ straight into $x$.',
  steps: [
    S('Reverse-inclusion directed set', 'Order $\\mathcal{N}_x = \\{U \\text{ open} : x \\in U\\}$ by $U \\le V \\iff V \\subseteq U$.'),
    S('Choose x_U ∈ U ∩ A', 'Since $x \\in \\overline{A}$, every $U \\in \\mathcal{N}_x$ meets $A$, so pick $x_U \\in U \\cap A$.'),
    S('Convergence x_U → x', 'For any open $W \\ni x$, every $V \\ge W$ satisfies $V \\subseteq W$, so $x_V \\in W$. Hence $x_U \\to x$!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.56, px = cx - 65, py = cy;
    ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.14)'; ctx.strokeStyle = C.sky; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(cx + 55, cy, 130, 82, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    VT.text(ctx, 'A', cx + 158, cy - 52, C.sky, 'center', '700 15px system-ui');
    const r = VT.lerp(110, 22, VT.ease(u));
    VT.circle(ctx, px, py, r, C.violet, 2.2, 'rgba(167,139,250,0.12)', [6, 4], 12);
    VT.text(ctx, 'U ∈ 𝒩ₓ', px - r - 8, py - 14, C.violet, 'right', '700 12px system-ui');
    const ax = px + r * 0.65, ay = py + Math.sin(u * 8) * r * 0.25;
    VT.dot(ctx, ax, ay, 6, C.green, '#fff');
    VT.text(ctx, 'x_U ∈ U ∩ A', ax + 10, ay, C.mint, 'left', '700 12px system-ui');
    VT.dot(ctx, px, py, 6.5, C.amber, '#07111e');
    VT.text(ctx, 'x ∈ Ā', px - 12, py + 18, C.gold, 'right', '700 13px system-ui');
    VT.caption(ctx, w, 'As U shrinks (V ⊆ U), x_U is forced into every neighbourhood of x');
  }
});

// 9. Mod 5 — Counterexample 5.9: Sorgenfrey Plane Anti-Diagonal
registerProofAnim({
  lid: '5.3', bnum: '5.9', modNum: 5, tag: 'Counterexample 5.9',
  title: 'Sorgenfrey Plane ℝ_ℓ²: Sliding Half-Open Square Isolates Δ⁻',
  proofCue: 'Slide the point $(x,-x)$ along the anti-diagonal $\\Delta^-$: its half-open square $U_x = [x,x+1)\\times[-x,-x+1)$ stays strictly above $y=-x$ except at its corner $(x,-x)$, proving $\\Delta^-$ is closed and uncountably discrete!',
  steps: [
    S('Closed anti-diagonal Δ⁻', '$\\Delta^- = \\{(x,-x) : x \\in \\R\\}$ is closed in $\\R_\\ell^2$ (finer than $\\R^2$).'),
    S('Isolate every (x,-x)', 'For $(u,v) \\in U_x = [x,x+1)\\times[-x,-x+1)$, $u+v \\ge 0$ with equality ONLY at $(x,-x)$, so $U_x \\cap \\Delta^- = \\{(x,-x)\\}$.'),
    S('Not Lindelöf', 'Covering $\\R_\\ell^2$ by $(\\R_\\ell^2 \\setminus \\Delta^-) \\cup \\{U_x : x \\in \\R\\}$ requires every $U_x$ — uncountably many!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.56;
    VT.line(ctx, cx - 125, cy - 115, cx + 125, cy + 115, C.pink, 2.8, null, 12);
    VT.text(ctx, 'Δ⁻ = {(x, −x)}', cx + 132, cy + 110, C.pink, 'left', '700 12px system-ui');
    const d = VT.lerp(-85, 85, VT.ease(u)), px = cx + d, py = cy + d, sz = 68;
    ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.18)'; ctx.fillRect(px, py - sz, sz, sz);
    VT.line(ctx, px, py - sz, px, py, C.cyan, 2.6, null, 10);
    VT.line(ctx, px, py, px + sz, py, C.cyan, 2.6, null, 10);
    VT.line(ctx, px, py - sz, px + sz, py - sz, C.cyan, 1.6, [4, 3]);
    VT.line(ctx, px + sz, py - sz, px + sz, py, C.cyan, 1.6, [4, 3]); ctx.restore();
    VT.dot(ctx, px, py, 6, C.amber, '#07111e');
    VT.text(ctx, 'Uₓ ∩ Δ⁻ = {(x, −x)}', px + sz + 10, py - sz / 2, C.gold, 'left', '700 12px system-ui');
    VT.caption(ctx, w, 'Sliding Uₓ = [x, x+1) × [−x, −x+1) touches Δ⁻ only at its corner');
  }
});

// 10. Mod 6 — Theorem 6.15: Urysohn's Lemma
registerProofAnim({
  lid: '6.5', bnum: '6.15', modNum: 6, tag: 'Theorem 6.15',
  title: "Urysohn's Lemma: Dyadic Nested Sets Build a Continuous Height f(x)",
  proofCue: 'On the left, normality inserts dyadic open sets $U_{k/2^n}$ between $A$ and $X\\setminus B$; on the right, watch the resulting continuous profile $f(x) = \\inf\\{r : x \\in U_r\\}$ rise smoothly from $0$ on $A$ to $1$ on $B$.',
  steps: [
    S('Base sets U₀ and U₁', 'Set $U_1 = X \\setminus B$ and use normality to pick open $U_0 \\supseteq A$ with $\\overline{U}_0 \\subseteq U_1$.'),
    S('Dyadic interpolation', 'For each dyadic $r &lt; s$, normality inserts $U_{(r+s)/2}$ with $\\overline{U}_r \\subseteq U_{(r+s)/2}$ and $\\overline{U}_{(r+s)/2} \\subseteq U_s$.'),
    S('Continuous separator f', 'Define $f(x) = \\inf\\{r : x \\in U_r\\}$. Then $f|_A = 0$, $f|_B = 1$, and $f$ is continuous!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = w * 0.28, cy = h * 0.55;
    const lvls = 2 + Math.floor(VT.ease(u) * 5);
    for (let i = lvls; i >= 0; i--) {
      const r = 24 + (i / lvls) * 86;
      VT.circle(ctx, lx, cy, r, VT.hsl(195 + (1 - i / lvls) * 140, 88, 62), 2, 'rgba(56,189,248,0.05)', null, 8);
    }
    VT.circle(ctx, lx, cy, 20, C.amber, 2, 'rgba(251,191,36,0.35)');
    VT.text(ctx, 'A', lx, cy, '#07111e', 'center', '800 13px system-ui');
    VT.text(ctx, 'B outside U₁', lx, cy - 122, C.rose, 'center', '700 12px system-ui');
    // Right: rising staircase -> smooth f(x)
    const B = VT.box(w * 0.54, 48, w * 0.4, h - 92, 0, 1, 0, 1.1);
    VT.axes(ctx, B);
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      const raw = t < 0.2 ? 0 : (t > 0.8 ? 1 : (t - 0.2) / 0.6);
      const q = Math.round(raw * lvls) / lvls;
      pts.push([B.X(t), B.Y(VT.lerp(q, raw, VT.clamp01((u - 0.65) * 3)))]);
    }
    VT.poly(ctx, pts, C.green, 3, 14);
    VT.text(ctx, 'f(x) = inf{r : x ∈ Uᵣ}', B.X(0.5), B.y - 12, C.mint, 'center', '700 12.5px system-ui');
    VT.caption(ctx, w, 'Refining dyadic shells Uᵣ builds a continuous ramp from 0 on A to 1 on B');
  }
});
})();

// ============================================================================
// Studio Proof Animations — Modules 7 to 12 (10 original continuous animations)
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// 11. Mod 7 — Theorem 7.11: Heine-Borel
registerProofAnim({
  lid: '7.4', bnum: '7.11', modNum: 7, tag: 'Theorem 7.11',
  title: 'Heine–Borel: Sweeping a Finite Subcover Across [a,b]',
  proofCue: 'Watch the finite chain of open intervals sweep up to $c = \\sup S$; then a single open set $U_0 \\ni c$ slides in and bridges strictly past $c$, proving $c = b$.',
  steps: [
    S('Finitely covered prefixes S', 'Let $S = \\{x \\in [a,b] : [a,x] \\text{ has a finite subcover}\\}$ and $c = \\sup S$.'),
    S('One open set U₀ covers c', 'Pick $U_0 \\in \\mathcal{U}$ with $c \\in U_0$; openness gives $(c-\\delta, c+\\delta) \\subseteq U_0$, catching some $x_0 \\in S$.'),
    S('Bridge strictly past c', 'Adding $U_0$ to the finite cover of $[a,x_0]$ covers $[a, y]$ for $y &gt; c$ — contradiction unless $c = b$!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const ax = 75, bx = w - 75, y = 165, cx = ax + (bx - ax) * 0.62;
    VT.line(ctx, ax, y, bx, y, '#475569', 4);
    const sweep = st === 0 ? VT.lerp(ax, cx - 26, VT.local(u, 0, 3)) : cx - 26;
    VT.line(ctx, ax, y, sweep, y, C.sky, 8, null, 14);
    VT.dot(ctx, ax, y, 5.5, C.ink); VT.text(ctx, 'a', ax, y + 24, C.ink, 'center', '700 13px system-ui');
    VT.dot(ctx, bx, y, 5.5, C.ink); VT.text(ctx, 'b', bx, y + 24, C.ink, 'center', '700 13px system-ui');
    VT.dot(ctx, cx, y, 6.5, C.amber, '#07111e'); VT.text(ctx, 'c = sup S', cx, y - 24, C.gold, 'center', '700 13px system-ui');
    if (st >= 1) {
      const del = VT.lerp(18, 72, st === 1 ? VT.local(u, 1, 3) : 1);
      ctx.save(); ctx.fillStyle = 'rgba(52,211,153,0.18)'; ctx.strokeStyle = C.green; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(cx - del, y - 48, del * 2, 78, 16); ctx.fill(); ctx.stroke(); ctx.restore();
      VT.text(ctx, 'U₀ ∈ 𝒰', cx, y - 62, C.mint, 'center', '700 13px system-ui');
    }
    if (st >= 2) {
      const yx = cx + 44 * VT.local(u, 2, 3);
      VT.dot(ctx, yx, y, 6, C.red, '#fff');
      VT.pill(ctx, cx + 60, y + 58, 'y ∈ S with y > c! (unless c = b)', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    }
    VT.caption(ctx, w, 'Openness of U₀ ∋ c pushes the finite cover past c = sup S');
  }
});

// 12. Mod 7 — Lemma 7.15: Lebesgue Number Lemma
registerProofAnim({
  lid: '7.5', bnum: '7.15', modNum: 7, tag: 'Lemma 7.15',
  title: 'Lebesgue Number Lemma: Any Small Set A Is Swallowed by One Uᵢ',
  proofCue: 'Watch the green set $A$ (with $\\operatorname{diam}(A) &lt; \\delta = \\min r_i$) glide across $X$: whichever half-ball $B(x_i, r_i)$ catches $a \\in A$ automatically lights up $B(x_i, 2r_i) \\subseteq U_i$ containing all of $A$!',
  steps: [
    S('Fit double-radius balls', 'For each $x \\in X$, choose $r_x &gt; 0$ with $B(x, 2r_x) \\subseteq U_x \\in \\mathcal{U}$.'),
    S('Finite subcover of half-balls', 'Compactness gives a finite cover $B(x_1, r_1), \\dots, B(x_n, r_n)$. Put $\\delta = \\min r_i &gt; 0$.'),
    S('Triangle inequality traps A', 'If $\\operatorname{diam}(A) &lt; \\delta$ and $a \\in A \\cap B(x_i, r_i)$, then $d(y,x_i) \\le d(y,a)+d(a,x_i) &lt; \\delta + r_i \\le 2r_i$, so $A \\subseteq U_i$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const centers = [[w * 0.3, h * 0.55, 44], [w * 0.5, h * 0.5, 48], [w * 0.7, h * 0.56, 44]];
    const ax = VT.lerp(w * 0.26, w * 0.72, VT.ease(u)), ay = h * 0.53 + Math.sin(u * 6) * 18;
    let hit = 0;
    centers.forEach(([x, y, r], i) => { if (Math.hypot(ax - x, ay - y) < r) hit = i; });
    centers.forEach(([x, y, r], i) => {
      const on = i === hit;
      VT.circle(ctx, x, y, r * 2, on ? C.sky : 'rgba(56,189,248,0.22)', on ? 2.4 : 1.2, on ? 'rgba(56,189,248,0.12)' : null, [5, 4], on ? 14 : 0);
      VT.circle(ctx, x, y, r, on ? C.amber : 'rgba(251,191,36,0.25)', on ? 2.2 : 1.2, null, null, on ? 10 : 0);
      VT.dot(ctx, x, y, 4, on ? C.amber : C.dim);
    });
    VT.circle(ctx, ax, ay, 18, C.green, 2.5, 'rgba(52,211,153,0.3)', null, 14);
    VT.text(ctx, 'A', ax, ay, '#07111e', 'center', '800 12px system-ui');
    VT.pill(ctx, w * 0.5, h - 22, `A caught by B(x${hit + 1}, r${hit + 1}) ⇒ A ⊆ B(x${hit + 1}, 2r${hit + 1}) ⊆ U${hit + 1}`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Every set A with diam(A) < δ = min rᵢ fits inside a single Uᵢ');
  }
});

// 13. Mod 7 — Lemma 7.21: Tube Lemma
registerProofAnim({
  lid: '7.7', bnum: '7.21', modNum: 7, tag: 'Lemma 7.21',
  title: 'Tube Lemma: Clamping Finitely Many Boxes into W × Y ⊆ N',
  proofCue: 'Watch the finite stack of open boxes $U_i \\times V_i$ cover $\\{x_0\\} \\times Y$, then watch the left and right walls clamp inward to the narrowest width $W = \\bigcap_{i=1}^n U_i$ to form the green tube $W \\times Y \\subseteq N$.',
  steps: [
    S('Cover slice {x₀} × Y', 'Around each $(x_0, y)$, pick a basic open box $U_y \\times V_y \\subseteq N$.'),
    S('Finite subcover', 'Compactness of $Y$ reduces this to finitely many boxes $U_1 \\times V_1, \\dots, U_n \\times V_n$.'),
    S('Clamp to W = ⋂ Uᵢ', 'The finite intersection $W = \\bigcap_{i=1}^n U_i$ is open around $x_0$, and $W \\times Y \\subseteq N$!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const x0 = w * 0.5, yt = 52, yb = 248;
    ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.09)'; ctx.strokeStyle = C.sky; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0 - 115, yt); ctx.bezierCurveTo(x0 - 145, yt + 65, x0 - 60, yt + 130, x0 - 100, yb);
    ctx.lineTo(x0 + 100, yb); ctx.bezierCurveTo(x0 + 60, yt + 130, x0 + 145, yt + 65, x0 + 115, yt); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    const boxes = [[yt, yt + 72, 82, C.violet], [yt + 64, yt + 138, 52, C.pink], [yt + 130, yb, 76, C.cyan]];
    if (st >= 1) boxes.forEach(([y1, y2, hw, col]) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); ctx.strokeRect(x0 - hw, y1, hw * 2, y2 - y1); ctx.restore(); });
    VT.line(ctx, x0, yt, x0, yb, C.amber, 3.2, null, 12);
    if (st >= 2) {
      const hw = VT.lerp(82, 52, VT.local(u, 2, 3));
      ctx.save(); ctx.fillStyle = 'rgba(52,211,153,0.22)'; ctx.strokeStyle = C.green; ctx.lineWidth = 2.6;
      ctx.fillRect(x0 - hw, yt, hw * 2, yb - yt); ctx.strokeRect(x0 - hw, yt, hw * 2, yb - yt); ctx.restore();
      VT.pill(ctx, x0, (yt + yb) / 2, 'Tube W × Y ⊆ N', 'rgba(6,78,59,0.92)', C.green, C.mint);
    }
    VT.caption(ctx, w, 'Finite intersection W = ⋂ Uᵢ stays open and forms a tube W × Y ⊆ N');
  }
});

// 14. Mod 7 — Definition 7.49: The Cantor Set
registerProofAnim({
  lid: '7.16', bnum: '7.49', modNum: 7, tag: 'Definition 7.49',
  title: 'Cantor Set: Live Middle-Thirds Removal & Ternary Tree',
  proofCue: 'Watch each stage split every interval into left and right thirds as the middle third vanishes: total length $(2/3)^n \\to 0$ while the golden path traces a ternary address in $\\{0,2\\}^\\N$.',
  steps: [
    S('Remove middle thirds', 'Start with $C_0 = [0,1]$ and delete $(1/3, 2/3)$ to obtain $C_1 = [0,1/3] \\cup [2/3,1]$.'),
    S('Length shrinks to 0', '$C_n$ has $2^n$ intervals of length $3^{-n}$, so total length $(2/3)^n \\to 0$.'),
    S('Uncountable & totally disconnected', '$C = \\bigcap C_n$ is compact, contains no intervals, yet bijects with $\\{0,2\\}^\\N$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 56, rx = w - 56, span = rx - lx, maxLvl = Math.min(5, 1 + Math.floor(VT.ease(u) * 4.99));
    let segs = [[0, 1]];
    for (let lvl = 0; lvl <= maxLvl; lvl++) {
      const y = 52 + lvl * 40;
      VT.text(ctx, `C${lvl}`, lx - 14, y, C.slate, 'right', '700 12px system-ui');
      segs.forEach(([a, b]) => VT.line(ctx, lx + a * span, y, lx + b * span, y, lvl === maxLvl ? C.amber : C.sky, 7, null, lvl === maxLvl ? 14 : 6));
      const next = []; segs.forEach(([a, b]) => { const d = (b - a) / 3; next.push([a, a + d], [b - d, b]); }); segs = next;
    }
    VT.pill(ctx, w / 2, h - 22, `C${maxLvl}: ${Math.pow(2, maxLvl)} intervals · total length (2/3)^${maxLvl} = ${Math.pow(2 / 3, maxLvl).toFixed(3)}`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'Iterated middle-third deletion leaves a measure-0 uncountable compact set');
  }
});

// 15. Mod 8 — Theorem 8.6: Connected Subsets of R Are Intervals
registerProofAnim({
  lid: '8.2', bnum: '8.6', modNum: 8, tag: 'Theorem 8.6',
  title: 'Intervals Are Connected: Supremum Contradiction',
  proofCue: 'Watch $c = \\sup A_0$ lie in closed $A_0$ (forcing $c &lt; b$), and then watch the open green interval $[c, c+\\varepsilon) \\subseteq A_0$ grow past $c$ — contradicting $c = \\sup A_0$!',
  steps: [
    S('Restrict separation to [a,b]', 'Suppose $I = A \\cup B$ separates $a \\in A$ and $b \\in B$ ($a &lt; b$). Put $A_0 = A \\cap [a,b]$, $B_0 = B \\cap [a,b]$.'),
    S('c = sup A₀ lies in A₀', 'Since $A_0$ is closed in $[a,b]$, $c = \\sup A_0 \\in A_0$, so $c &lt; b$.'),
    S('[c, c+ε) ⊆ A₀ contradicts sup', 'Since $A_0$ is open in $[a,b]$, $[c, c+\\varepsilon) \\subseteq A_0$ for some $\\varepsilon &gt; 0$ — giving $x \\in A_0$ with $x &gt; c$, contradiction!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const ax = 75, bx = w - 75, y = 158, cx = ax + (bx - ax) * 0.56;
    VT.line(ctx, ax, y, bx, y, '#334155', 4);
    VT.line(ctx, ax, y, cx, y, C.sky, 8, null, 12);
    VT.line(ctx, cx + 60, y, bx, y, C.pink, 8, null, 12);
    VT.dot(ctx, ax, y, 5.5, C.sky); VT.text(ctx, 'a ∈ A₀', ax, y + 24, C.sky, 'center', '700 12px system-ui');
    VT.dot(ctx, bx, y, 5.5, C.pink); VT.text(ctx, 'b ∈ B₀', bx, y + 24, C.pink, 'center', '700 12px system-ui');
    if (st >= 1) { VT.dot(ctx, cx, y, 7, C.amber, '#07111e'); VT.text(ctx, 'c = sup A₀ ∈ A₀', cx, y - 24, C.gold, 'center', '700 13px system-ui'); }
    if (st >= 2) {
      const eps = VT.lerp(12, 48, VT.local(u, 2, 3));
      ctx.save(); ctx.fillStyle = 'rgba(52,211,153,0.25)'; ctx.strokeStyle = C.green; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(cx, y - 34, eps, 68, 8); ctx.fill(); ctx.stroke(); ctx.restore();
      VT.dot(ctx, cx + eps * 0.65, y, 5.5, C.red, '#fff');
      VT.pill(ctx, cx + 30, y + 58, 'x ∈ [c, c+ε) ⊆ A₀ with x > c contradicts c = sup A₀!', 'rgba(127,29,29,0.92)', C.red, '#fecaca');
    }
    VT.caption(ctx, w, 'Clopen A₀ in [a,b] cannot have a supremum c < b');
  }
});

// 16. Mod 8 — Counterexample 8.14: Topologist's Sine Curve
registerProofAnim({
  lid: '8.4', bnum: '8.14', modNum: 8, tag: 'Counterexample 8.14',
  title: "Topologist's Sine Curve: Animated Path Attempt Fails at x = 0",
  proofCue: 'Watch the glowing point try to walk along $y = \\sin(1/x)$ toward the vertical bar $\\{0\\}\\times[-1,1]$: as $x \\to 0$, its $y$-coordinate whips violently between $-1$ and $+1$, making any continuous path impossible.',
  steps: [
    S('Connected graph S', '$S = \\{(x, \\sin(1/x)) : x \\in (0,1]\\}$ is the continuous image of $(0,1]$, hence connected.'),
    S('Closure S̄ is connected', '$\\overline{S} = S \\cup (\\{0\\}\\times[-1,1])$ is connected because closures preserve connectedness.'),
    S('No path can reach x = 0', 'Any path $\\gamma(t) = (x(t), y(t))$ hitting $x=0$ at $t_0$ forces $y(t) = \\sin(1/x(t))$ to oscillate across $[-1,1]$ arbitrarily close to $t_0$ — discontinuous!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const ox = 135, rx = w - 60, cy = h * 0.55, amp = 78;
    if (st >= 1) { VT.line(ctx, ox, cy - amp, ox, cy + amp, C.amber, 5, null, 14); VT.text(ctx, '{0}×[−1,1]', ox - 12, cy, C.gold, 'right', '700 12px system-ui'); }
    const pts = [];
    for (let i = 1; i <= 280; i++) { const t = i / 280; pts.push([ox + t * (rx - ox), cy - amp * Math.sin(1 / (0.04 + t * 0.96) * 1.5)]); }
    VT.poly(ctx, pts, C.sky, 2.2, 8);
    const tWalk = Math.max(0.005, 1 - VT.ease(u) * 0.99);
    const wx = ox + tWalk * (rx - ox), wy = cy - amp * Math.sin(1 / (0.04 + tWalk * 0.96) * 1.5);
    VT.dot(ctx, wx, wy, 7, C.rose, '#fff');
    if (st >= 2) VT.pill(ctx, w * 0.56, h - 22, 'y(t) whips between −1 and +1 infinitely often near t₀!', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    VT.caption(ctx, w, 'Connected (closure of connected S), yet NOT path-connected');
  }
});

// 17. Mod 9 — Theorem 9.3: Urysohn Metrization Theorem
registerProofAnim({
  lid: '9.2', bnum: '9.3', modNum: 9, tag: 'Theorem 9.3',
  title: 'Urysohn Metrization: Embedding X into the Hilbert Cube [0,1]^ℕ',
  proofCue: 'As a point $x$ moves in $X$, watch the countable family of Urysohn functions $f_k(x) \\in [0,1]$ slide continuously along the Hilbert cube coordinates, separating every point from every closed set.',
  steps: [
    S('Countable basis pairs', 'Second-countable regular $T_1$ spaces are normal; list all basis pairs $(B_n, B_m)$ with $\\overline{B}_n \\subseteq B_m$.'),
    S('Countable Urysohn maps', 'By Urysohn’s Lemma, each pair gives $f_k\\colon X \\to [0,1]$ with $f_k(\\overline{B}_n)=1$ and $f_k(X\\setminus B_m)=0$.'),
    S('Homeomorphic embedding', '$F(x) = (f_1(x), f_2(x), \\dots)$ embeds $X$ into the metrizable Hilbert cube $[0,1]^\\N$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 125, cy = h * 0.55;
    VT.circle(ctx, lx, cy, 68, C.sky, 2, 'rgba(56,189,248,0.1)');
    VT.circle(ctx, lx, cy, 32, C.amber, 2, 'rgba(251,191,36,0.2)');
    const px = lx + 44 * Math.cos(u * 4.5), py = cy + 36 * Math.sin(u * 4.5);
    VT.dot(ctx, px, py, 6.5, C.pink, '#fff');
    VT.arrow(ctx, lx + 82, cy, w * 0.48, cy, C.ink, 2.2);
    VT.text(ctx, 'F(x) = (fₖ(x))', (lx + 82 + w * 0.48) / 2, cy - 18, C.ink, 'center', '700 12px system-ui');
    const bx = w * 0.54, bw = w * 0.36;
    for (let i = 0; i < 4; i++) {
      const y = 78 + i * 48, v = 0.5 + 0.42 * Math.sin(u * 4.5 + i * 1.4);
      VT.line(ctx, bx, y, bx + bw, y, '#475569', 3);
      VT.dot(ctx, bx + v * bw, y, 6.5, VT.hsl(170 + i * 35, 90, 62), '#fff');
      VT.text(ctx, `f${i + 1}(x)`, bx - 12, y, C.slate, 'right', '700 12px system-ui');
    }
    VT.caption(ctx, w, 'F : X ↪ [0,1]^ℕ embeds X into a metrizable space');
  }
});

// 18. Mod 10 — Theorem 10.2: Uniform Limit Theorem
registerProofAnim({
  lid: '10.1', bnum: '10.2', modNum: 10, tag: 'Theorem 10.2',
  title: 'Uniform Limit Theorem: The Live ε/3-Ribbon Proof',
  proofCue: 'Watch $f_N$ settle inside the $\\varepsilon/3$-tube around $f$ while the three vertical error bars ($|f(x)-f_N(x)|$, $|f_N(x)-f_N(x_0)|$, $|f_N(x_0)-f(x_0)|$) each stay below $\\varepsilon/3$.',
  steps: [
    S('Uniform ε/3-tube', 'Pick $N$ so $|f_N(t) - f(t)| &lt; \\varepsilon/3$ for ALL $t \\in X$.'),
    S('Continuity of f_N at x₀', 'Pick a neighbourhood $U \\ni x_0$ where $|f_N(x) - f_N(x_0)| &lt; \\varepsilon/3$.'),
    S('Triangle inequality gives < ε', 'For $x \\in U$, $|f(x)-f(x_0)| \\le \\frac{\\varepsilon}{3} + \\frac{\\varepsilon}{3} + \\frac{\\varepsilon}{3} = \\varepsilon$.')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const lx = 70, rx = w - 70, cy = h * 0.56, fY = t => cy - 44 * Math.sin((t - 0.15) * 4.2);
    ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.12)'; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const t = i / 60; ctx.lineTo(VT.lerp(lx, rx, t), fY(t) - 24); }
    for (let i = 60; i >= 0; i--) { const t = i / 60; ctx.lineTo(VT.lerp(lx, rx, t), fY(t) + 24); }
    ctx.closePath(); ctx.fill(); ctx.restore();
    const fPts = [], fnPts = [], amp = VT.lerp(36, 11, VT.ease(u));
    for (let i = 0; i <= 80; i++) {
      const t = i / 80, px = VT.lerp(lx, rx, t);
      fPts.push([px, fY(t)]); fnPts.push([px, fY(t) + amp * Math.cos(t * 15)]);
    }
    VT.poly(ctx, fPts, C.sky, 3, 12); VT.poly(ctx, fnPts, C.amber, 2.2, 10);
    if (st >= 1) {
      const x0 = VT.lerp(lx, rx, 0.52);
      ctx.save(); ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(x0 - 34, 48, 68, h - 96); ctx.restore();
      VT.dot(ctx, x0, fY(0.52), 6, C.green, '#fff');
    }
    if (st >= 2) VT.pill(ctx, w / 2, h - 22, 'ε/3 + ε/3 + ε/3 < ε  ⇒  f is continuous!', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Uniform convergence traps f_N inside the ε/3-ribbon around f');
  }
});

// 19. Mod 10 — Theorem 10.19: Peano Space-Filling Curve
registerProofAnim({
  lid: '10.6', bnum: '10.19', modNum: 10, tag: 'Theorem 10.19',
  title: 'Peano Curve: Rainbow Space-Filling Iterates',
  proofCue: 'Watch the continuous rainbow path subdivide into $9^n$ squares, converging uniformly to a continuous surjection $[0,1] \\twoheadrightarrow [0,1]^2$.',
  steps: [
    S('9 sub-squares', 'Split $[0,1]^2$ into $3\\times 3$ sub-squares visited in a continuous serpentine path $\\gamma_1$.'),
    S('Recursive refinement', 'Replace each sub-square by a scaled copy; $\\gamma_n$ visits $9^n$ squares of side $3^{-n}$.'),
    S('Uniform limit is onto', '$\\|\\gamma_{n+1} - \\gamma_n\\|_\\infty \\le \\sqrt{2}\\,3^{-n}$, so $\\gamma_n \\to \\gamma$ uniformly and hits every point of $[0,1]^2$!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const s = Math.min(h - 62, w * 0.58), x0 = w / 2 - s / 2, y0 = 38, level = st === 0 ? 1 : (st === 1 ? 2 : 3);
    const peano = n => {
      if (n === 0) return [[0.5, 0.5]];
      const prev = peano(n - 1), out = [];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const iy = (i % 2 === 0) ? j : 2 - j;
        prev.forEach(p => out.push([(i + (iy % 2 === 1 ? 1 - p[0] : p[0])) / 3, (iy + (i % 2 === 1 ? 1 - p[1] : p[1])) / 3]));
      }
      return out;
    };
    const pts = peano(level).map(p => [x0 + p[0] * s, y0 + s - p[1] * s]);
    ctx.save(); ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.strokeRect(x0, y0, s, s); ctx.restore();
    const cnt = Math.max(2, Math.floor(pts.length * Math.min(1, VT.local(u, st, 3) * 1.15)));
    for (let i = 1; i < cnt; i++) VT.line(ctx, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], VT.hsl(i / pts.length * 300, 95, 62), Math.max(1.2, 3.2 - level * 0.7), null, 8);
    VT.dot(ctx, pts[cnt - 1][0], pts[cnt - 1][1], 5, C.amber);
    VT.pill(ctx, w * 0.85, 58, `γ${level}: ${Math.pow(9, level)} squares`, 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    VT.caption(ctx, w, 'Uniform limit of continuous space-filling iterates γₙ : [0,1] → [0,1]²');
  }
});

// 20. Mod 12 — Theorem 12.3: 3D Rotating Helix Covering Lift
registerProofAnim({
  lid: '12.3', bnum: '12.3', modNum: 12, tag: 'Theorem 12.3',
  title: '3D Helical Covering Lift p : ℝ → S¹ & π₁(S¹) ≅ ℤ',
  proofCue: 'Watch the green loop $\\gamma(t)$ wind twice around the base circle $S^1$ while its unique lift $\\tilde\\gamma(t)$ climbs the 3D helix above it, landing on the integer fiber $p^{-1}(1) = \\Z$ at height $2$.',
  steps: [
    S('Covering helix p : ℝ → S¹', 'The map $p(s) = e^{2\\pi i s}$ projects the 3D helix vertically onto $S^1$ with fiber $p^{-1}(1) = \\Z$.'),
    S('Unique path lifting', 'A loop $\\gamma$ based at $1 \\in S^1$ lifts uniquely to $\\tilde\\gamma$ starting at $0$, climbing one turn per revolution.'),
    S('Winding number ∈ ℤ', 'The endpoint $\\tilde\\gamma(1) \\in \\Z$ is homotopy-invariant, giving the isomorphism $\\pi_1(S^1) \\cong \\Z$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.54, rx = 0.42, ry = u * 1.4, R = 82;
    // Base circle S^1 at y = +75
    const basePts = [];
    for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2; basePts.push(VT.p3(R * Math.cos(a), 78, R * Math.sin(a), rx, ry, cx, cy, 1.05)); }
    VT.poly(ctx, basePts, C.sky, 2.6, 10, true);
    // 3D Helix for s in [0, 2.2]
    const hPts = [];
    for (let i = 0; i <= 160; i++) { const s = i / 160 * 2.2, a = s * Math.PI * 2; hPts.push(VT.p3(R * Math.cos(a), 50 - s * 52, R * Math.sin(a), rx, ry, cx, cy, 1.05)); }
    VT.poly(ctx, hPts, 'rgba(167,139,250,0.45)', 1.8, 4);
    // Active lifted path up to deg = 2 * u
    const sCur = VT.ease(u) * 2.0, liftPts = [];
    for (let i = 0; i <= 120; i++) { const s = i / 120 * sCur, a = s * Math.PI * 2; liftPts.push(VT.p3(R * Math.cos(a), 50 - s * 52, R * Math.sin(a), rx, ry, cx, cy, 1.05)); }
    VT.poly(ctx, liftPts, C.green, 3.4, 14);
    const aCur = sCur * Math.PI * 2;
    const pTop = VT.p3(R * Math.cos(aCur), 50 - sCur * 52, R * Math.sin(aCur), rx, ry, cx, cy, 1.05);
    const pBot = VT.p3(R * Math.cos(aCur), 78, R * Math.sin(aCur), rx, ry, cx, cy, 1.05);
    VT.line(ctx, pTop[0], pTop[1], pBot[0], pBot[1], C.amber, 1.8, [4, 4], 10);
    VT.dot(ctx, pTop[0], pTop[1], 6.5, C.green, '#fff');
    VT.dot(ctx, pBot[0], pBot[1], 6, C.amber, '#07111e');
    VT.pill(ctx, w * 0.82, 54, `γ̃(t) = ${sCur.toFixed(2)}`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, '3D Helix ℝ projecting onto S¹: winding number = γ̃(1) ∈ ℤ');
  }
});
})();

// ============================================================================
// New proof animations — Modules 0 to 4
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// ---------------------------------------------------------------- 0.19
registerProofAnim({
  lid: '0.5', bnum: '0.19', modNum: 0, tag: 'Counterexample 0.19',
  title: 'Images Do Not Respect Intersections',
  proofCue: "Watch both disjoint sets $A$ and $B$ get sent to the same point $y$: the image of the (empty) intersection is empty, yet the images overlap.",
  steps: [
    S('Two disjoint sets', "Let $X=\\{a,b\\}$, $A=\\{a\\}$, $B=\\{b\\}$. Then $A\\cap B=\\varnothing$."),
    S('A non-injective map', "Let $f\\colon X\\to\\{y\\}$ be the constant map, so $f(a)=f(b)=y$."),
    S('Compare both sides', "$f(A\\cap B)=f(\\varnothing)=\\varnothing$, but $f(A)\\cap f(B)=\\{y\\}$. Only the inclusion $f(A\\cap B)\\subseteq f(A)\\cap f(B)$ survives; equality holds for injective $f$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const ax = w * 0.22, ay = h * 0.36, bx = w * 0.22, by = h * 0.7, yx = w * 0.74, yy = h * 0.53;
    VT.circle(ctx, ax, ay, 44, C.cyan, 2, 'rgba(34,211,238,0.12)');
    VT.circle(ctx, bx, by, 44, C.pink, 2, 'rgba(244,114,182,0.12)');
    VT.text(ctx, 'A', ax - 62, ay, C.cyan, 'center', '700 16px system-ui');
    VT.text(ctx, 'B', bx - 62, by, C.pink, 'center', '700 16px system-ui');
    VT.dot(ctx, ax, ay, 6, C.cyan); VT.text(ctx, 'a', ax + 12, ay - 10, C.ink);
    VT.dot(ctx, bx, by, 6, C.pink); VT.text(ctx, 'b', bx + 12, by - 10, C.ink);
    VT.circle(ctx, yx, yy, 40, C.amber, 2, 'rgba(251,191,36,0.10)');
    VT.dot(ctx, yx, yy, 7, C.amber); VT.text(ctx, 'y', yx + 14, yy - 12, C.gold, 'left', '700 14px system-ui');
    if (st >= 1) {
      const t = st > 1 ? 1 : VT.local(u, 1, 3);
      VT.arrow(ctx, ax + 8, ay, VT.lerp(ax + 8, yx - 9, t), VT.lerp(ay, yy - 3, t), C.cyan, 2.4);
      VT.arrow(ctx, bx + 8, by, VT.lerp(bx + 8, yx - 9, t), VT.lerp(by, yy + 3, t), C.pink, 2.4);
      VT.text(ctx, 'f', w * 0.5, h * 0.4, C.ink, 'center', '700 15px system-ui');
    }
    if (st >= 2) {
      VT.pill(ctx, w * 0.5, h - 46, 'f(A ∩ B) = f(∅) = ∅', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
      VT.pill(ctx, w * 0.5, h - 18, 'f(A) ∩ f(B) = {y}', 'rgba(6,78,59,0.9)', C.green, C.mint);
    }
    VT.caption(ctx, w, 'Preimages respect ∩, images need not');
  }
});

// ---------------------------------------------------------------- 0.22
registerProofAnim({
  lid: '0.6', bnum: '0.22', modNum: 0, tag: 'Theorem 0.22',
  title: 'Equivalence Relations Are Exactly Partitions',
  proofCue: "The scattered integers $0,\\dots,11$ flow into their classes under $x\\sim y\\iff 3\\mid x-y$. Notice that two classes never share a point: that is the step showing that $[x]\\cap[y]\\neq\\varnothing$ forces $[x]=[y]$.",
  steps: [
    S('A relation', "On $X=\\{0,1,\\dots,11\\}$ put $x\\sim y\\iff x\\equiv y\\pmod 3$. It is reflexive, symmetric and transitive."),
    S('Classes are equal or disjoint', "If $z\\in[x]\\cap[y]$ then $x\\sim z\\sim y$, so by transitivity every $w\\sim x$ satisfies $w\\sim y$: hence $[x]=[y]$."),
    S('A partition', "Every $x$ lies in its own class $[x]$ (reflexivity), so the distinct classes $[0],[1],[2]$ cover $X$ and are pairwise disjoint.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cols = [C.cyan, C.pink, C.amber];
    const centers = [[w * 0.22, h * 0.55], [w * 0.5, h * 0.55], [w * 0.78, h * 0.55]];
    const m = st === 0 ? 0 : (st === 1 ? VT.local(u, 1, 3) : 1);
    for (let i = 0; i < 12; i++) {
      const sx = w * (0.1 + 0.8 * ((i * 7) % 12) / 11), sy = h * (0.3 + 0.5 * ((i * 5) % 12) / 11);
      const cls = i % 3, k = Math.floor(i / 3);
      const ang = k / 4 * Math.PI * 2 + 0.6;
      const tx = centers[cls][0] + 46 * Math.cos(ang), ty = centers[cls][1] + 46 * Math.sin(ang);
      const x = VT.lerp(sx, tx, VT.ease(m)), y = VT.lerp(sy, ty, VT.ease(m));
      VT.dot(ctx, x, y, 11, cols[cls], null);
      VT.text(ctx, String(i), x, y, '#04111f', 'center', '800 12px system-ui');
    }
    if (st >= 2) {
      centers.forEach((c, i) => {
        VT.circle(ctx, c[0], c[1], 72, cols[i], 2.2, 'rgba(255,255,255,0.03)');
        VT.text(ctx, `[${i}]`, c[0], c[1] - 88, cols[i], 'center', '700 15px system-ui');
      });
      VT.pill(ctx, w / 2, h - 18, 'X = [0] ⊔ [1] ⊔ [2]  (pairwise disjoint, covering)', 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    }
    VT.caption(ctx, w, 'x ~ y  ⇔  x ≡ y (mod 3)');
  }
});

// ---------------------------------------------------------------- 0.37
registerProofAnim({
  lid: '0.9', bnum: '0.37', modNum: 0, tag: 'Theorem 0.37',
  title: 'Schröder–Bernstein: Following the Chains',
  proofCue: "With $f(n)=n+1$ from $A$ to $B$ and $g(n)=n+1$ from $B$ to $A$, trace each point backwards. Chains that begin in $A$ use $f$; chains that begin in $B$ use $g^{-1}$. The green arrows in the last step are the bijection $h$.",
  steps: [
    S('Two injections', "Let $f\\colon A\\to B$ and $g\\colon B\\to A$ be injective. Here $A=B=\\mathbb{N}$ and $f(n)=g(n)=n+1$; neither is surjective."),
    S('Split into chains', "Trace each element backwards through $g^{-1}$, $f^{-1}$, … . Either the trace stops in $A$ (an $A$-chain), stops in $B$ (a $B$-chain), or never stops."),
    S('Glue a bijection', "Define $h(a)=f(a)$ on $A$-chains and on endless chains, and $h(a)=g^{-1}(a)$ on $B$-chains. Each chain is matched bijectively, so $h\\colon A\\to B$ is a bijection.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const Lx = w * 0.3, Rx = w * 0.7, n = 7, y0 = 52, dy = (h - 80) / (n - 1);
    VT.text(ctx, 'A', Lx, 34, C.cyan, 'center', '700 15px system-ui');
    VT.text(ctx, 'B', Rx, 34, C.pink, 'center', '700 15px system-ui');
    const chainCol = k => (k % 2 === 0 ? C.cyan : C.pink);
    for (let i = 0; i < n; i++) {
      const y = y0 + i * dy;
      if (st < 2) {
        if (i < n - 1) {
          VT.arrow(ctx, Lx + 10, y, Rx - 12, y + dy - 2, st === 1 ? (i % 2 === 0 ? C.cyan : C.pink) : 'rgba(34,211,238,0.75)', 1.6);
          VT.arrow(ctx, Rx - 10, y, Lx + 12, y + dy - 2, st === 1 ? (i % 2 === 0 ? C.pink : C.cyan) : 'rgba(244,114,182,0.75)', 1.6);
        }
      } else {
        // h(n) = n+1 if n even, n-1 if n odd
        const j = i % 2 === 0 ? i + 1 : i - 1;
        if (j < n) {
          const t = VT.local(u, 2, 3);
          VT.arrow(ctx, Lx + 10, y, VT.lerp(Lx + 10, Rx - 12, t), VT.lerp(y, y0 + j * dy, t), C.green, 2.6);
        }
      }
      const cA = st >= 1 ? chainCol(i) : C.ink, cB = st >= 1 ? chainCol(i + 1) : C.ink;
      VT.dot(ctx, Lx, y, 9, cA, null); VT.text(ctx, String(i), Lx, y, '#04111f', 'center', '800 11px system-ui');
      VT.dot(ctx, Rx, y, 9, cB, null); VT.text(ctx, String(i), Rx, y, '#04111f', 'center', '800 11px system-ui');
    }
    if (st === 0) { VT.text(ctx, 'f', w * 0.5, 62, C.cyan, 'center', '700 14px system-ui'); }
    if (st >= 1) {
      VT.text(ctx, 'blue: chain starts at 0 ∈ A', w * 0.86, h * 0.45, C.cyan, 'center', '600 11.5px system-ui');
      VT.text(ctx, 'pink: chain starts at 0 ∈ B', w * 0.86, h * 0.55, C.pink, 'center', '600 11.5px system-ui');
    }
    if (st >= 2) VT.text(ctx, 'h = f on blue, g⁻¹ on pink', w * 0.12, h * 0.5, C.green, 'center', '700 12px system-ui');
    VT.caption(ctx, w, '|A| ≤ |B| and |B| ≤ |A|  ⇒  |A| = |B|');
  }
});

// ---------------------------------------------------------------- 0.40
registerProofAnim({
  lid: '0.10', bnum: '0.40', modNum: 0, tag: 'Theorem 0.40',
  title: "Cantor's Theorem: No Surjection X → 𝒫(X)",
  proofCue: "Each row lists $f(x)$. The check marks record whether $x\\in f(x)$. The diagonal set $D=\\{x : x\\notin f(x)\\}$ disagrees with row $x$ exactly at $x$, so $D$ is missed by $f$.",
  steps: [
    S('A proposed surjection', "Suppose $f\\colon X\\to\\mathcal P(X)$. Here $X=\\{1,2,3,4\\}$ with $f(1)=\\{1,2\\}$, $f(2)=\\{3\\}$, $f(3)=\\{1,3,4\\}$, $f(4)=\\varnothing$."),
    S('Test self-membership', "For each $x$ ask whether $x\\in f(x)$: yes for $1,3$; no for $2,4$."),
    S('The diagonal set', "Let $D=\\{x\\in X: x\\notin f(x)\\}=\\{2,4\\}$. If $D=f(d)$ then $d\\in D\\iff d\\notin f(d)=D$, a contradiction. So $D\\notin f(X)$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const rows = [[1, [1, 2]], [2, [3]], [3, [1, 3, 4]], [4, []]];
    const x0 = w * 0.18, y0 = 62, dy = 44, cw = 44;
    VT.text(ctx, 'x', x0, 40, C.slate, 'center');
    for (let k = 1; k <= 4; k++) VT.text(ctx, String(k), x0 + 60 + k * cw, 40, C.slate, 'center');
    rows.forEach(([x, set], i) => {
      const y = y0 + i * dy;
      VT.text(ctx, `f(${x}) =`, x0, y, C.ink, 'center', '700 13px system-ui');
      for (let k = 1; k <= 4; k++) {
        const cx = x0 + 60 + k * cw, inSet = set.includes(k), diag = k === x;
        ctx.save();
        ctx.fillStyle = inSet ? 'rgba(56,189,248,0.35)' : 'rgba(30,41,59,0.6)';
        ctx.strokeStyle = diag && st >= 1 ? C.amber : 'rgba(148,163,184,0.3)';
        ctx.lineWidth = diag && st >= 1 ? 2.4 : 1;
        if (diag && st >= 1) { ctx.shadowColor = C.amber; ctx.shadowBlur = 12; }
        ctx.fillRect(cx - 17, y - 15, 34, 30); ctx.strokeRect(cx - 17, y - 15, 34, 30);
        ctx.restore();
        VT.text(ctx, inSet ? '●' : '·', cx, y, inSet ? C.sky : C.dim, 'center', '700 14px system-ui');
      }
      if (st >= 1) {
        const mem = set.includes(x);
        VT.text(ctx, mem ? `${x} ∈ f(${x})` : `${x} ∉ f(${x})`, x0 + 60 + 5 * cw + 30, y, mem ? C.green : C.rose, 'left', '700 13px system-ui');
      }
    });
    if (st >= 2) {
      const y = y0 + 4 * dy + 8;
      VT.text(ctx, 'D =', x0, y, C.amber, 'center', '800 14px system-ui');
      for (let k = 1; k <= 4; k++) {
        const inD = !rows[k - 1][1].includes(k), cx = x0 + 60 + k * cw;
        VT.dot(ctx, cx, y, inD ? 10 : 4, inD ? C.amber : C.dim, null);
      }
      VT.text(ctx, '= {2, 4} differs from every f(x) at x', x0 + 60 + 5 * cw + 30, y, C.gold, 'left', '700 13px system-ui');
    }
    VT.caption(ctx, w, '|X| < |𝒫(X)| for every set X');
  }
});

// ---------------------------------------------------------------- 1.14
registerProofAnim({
  lid: '1.3', bnum: '1.14', modNum: 1, tag: 'Proposition 1.14',
  title: 'Unit Balls of the p-Norms, from Diamond to Square',
  proofCue: "As $p$ grows from $1$ to $\\infty$ the unit ball swells from a diamond through the disc to the square. The dashed curve is the dilate $tB$ passing through the point $x$, so $t=\\|x\\|_p$; this is how the ball determines the norm.",
  steps: [
    S('p = 1', "The unit ball of $\\|x\\|_1=|x_1|+|x_2|$ is the diamond $\\{|x_1|+|x_2|\\le 1\\}$."),
    S('p = 2', "The Euclidean ball is the round disc; for $1\\le p\\le q\\le\\infty$ the balls are nested, $B_1\\subseteq B_p\\subseteq B_q\\subseteq B_\\infty$."),
    S('p → ∞ and the gauge', "The ball tends to the square $B_\\infty$. In every case the norm is recovered as the gauge $\\|x\\|=\\inf\\{t&gt;0: x\\in tB\\}$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const p = u < 0.5 ? 1 + 2 * u : 2 + Math.pow((u - 0.5) / 0.5, 3) * 60;
    const cx = w * 0.4, cy = h * 0.55, R = 95;
    VT.line(ctx, cx - 140, cy, cx + 140, cy, 'rgba(148,163,184,0.4)', 1);
    VT.line(ctx, cx, cy - 120, cx, cy + 120, 'rgba(148,163,184,0.4)', 1);
    const ball = (scale, col, lw, dash, fill) => {
      const pts = [];
      for (let i = 0; i <= 360; i++) {
        const th = i / 360 * Math.PI * 2, vx = Math.cos(th), vy = Math.sin(th);
        const nrm = Math.pow(Math.pow(Math.abs(vx), p) + Math.pow(Math.abs(vy), p), 1 / p);
        pts.push([cx + R * scale * vx / nrm, cy - R * scale * vy / nrm]);
      }
      ctx.save(); if (dash) ctx.setLineDash(dash);
      VT.poly(ctx, pts, col, lw, 14, true, fill); ctx.restore();
    };
    // faint references
    [[1, 'rgba(34,211,238,0.25)'], [2, 'rgba(167,139,250,0.25)']].forEach(() => {});
    ball(1, VT.hsl(190 + 120 * VT.clamp01(u), 90, 62), 3, null, 'rgba(56,189,248,0.10)');
    const X = [0.62, 0.48];
    const nx = Math.pow(Math.pow(X[0], p) + Math.pow(X[1], p), 1 / p);
    ctx.save(); ctx.setLineDash([6, 5]); ball(nx, C.amber, 1.6, [6, 5], null); ctx.restore();
    VT.dot(ctx, cx + R * X[0], cy - R * X[1], 6, C.amber);
    VT.text(ctx, 'x', cx + R * X[0] + 10, cy - R * X[1] - 10, C.gold, 'left', '700 14px system-ui');
    VT.pill(ctx, w * 0.8, h * 0.38, `p = ${p > 50 ? '∞' : p.toFixed(2)}`, 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    VT.pill(ctx, w * 0.8, h * 0.52, `‖x‖ₚ = ${nx.toFixed(3)}`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.pill(ctx, w * 0.8, h * 0.66, 'x ∈ tB  ⇔  ‖x‖ ≤ t', 'rgba(15,23,42,0.9)', C.cyan, '#a5f3fc');
    VT.caption(ctx, w, 'The unit ball B = {‖x‖ₚ ≤ 1} as p runs from 1 to ∞');
  }
});

// ---------------------------------------------------------------- 1.18
registerProofAnim({
  lid: '1.4', bnum: '1.18', modNum: 1, tag: 'Lemma 1.18',
  title: 'Open Balls Are Open: the Shrinking Ball',
  proofCue: "Drag the point $y$ towards the edge: the green ball has radius $s=r-d(x,y)$, which shrinks but stays positive. The segment picture is the triangle inequality $d(z,x)\\le d(z,y)+d(y,x)&lt;s+d(x,y)=r$.",
  steps: [
    S('A point of the ball', "Let $y\\in B(x,r)$, so $d(x,y)&lt;r$. Put $s=r-d(x,y)&gt;0$."),
    S('A smaller ball', "We claim $B(y,s)\\subseteq B(x,r)$. As $y$ approaches the boundary, $s$ shrinks, but it is never zero."),
    S('Triangle inequality', "If $d(z,y)&lt;s$ then $d(z,x)\\le d(z,y)+d(y,x)&lt;s+d(x,y)=r$. So every point of $B(x,r)$ has a ball around it inside $B(x,r)$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.42, cy = h * 0.55, R = 110;
    VT.circle(ctx, cx, cy, R, C.sky, 2.4, 'rgba(56,189,248,0.08)', [7, 5]);
    VT.dot(ctx, cx, cy, 5, C.sky); VT.text(ctx, 'x', cx - 12, cy + 12, C.sky, 'center', '700 14px system-ui');
    const d = R * (0.25 + 0.6 * VT.ease(u));
    const ang = -0.5;
    const yx = cx + d * Math.cos(ang), yy = cy + d * Math.sin(ang);
    const s = R - d;
    if (st >= 1) VT.circle(ctx, yx, yy, s, C.green, 2.4, 'rgba(52,211,153,0.16)');
    VT.dot(ctx, yx, yy, 5.5, C.amber); VT.text(ctx, 'y', yx + 10, yy - 12, C.gold, 'left', '700 14px system-ui');
    VT.line(ctx, cx, cy, yx, yy, C.amber, 1.6, [4, 4]);
    if (st >= 2) {
      const zx = yx + s * 0.75 * Math.cos(1.6), zy = yy + s * 0.75 * Math.sin(1.6);
      VT.line(ctx, yx, yy, zx, zy, C.green, 2);
      VT.line(ctx, cx, cy, zx, zy, C.pink, 2);
      VT.dot(ctx, zx, zy, 5, C.pink); VT.text(ctx, 'z', zx + 10, zy + 6, C.pink, 'left', '700 14px system-ui');
    }
    VT.pill(ctx, w * 0.82, h * 0.4, `d(x,y) = ${(d / R).toFixed(2)} r`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.pill(ctx, w * 0.82, h * 0.54, `s = r − d(x,y) = ${(s / R).toFixed(2)} r`, 'rgba(15,23,42,0.9)', C.green, C.mint);
    if (st >= 2) VT.pill(ctx, w * 0.82, h * 0.68, 'd(z,x) < s + d(x,y) = r', 'rgba(15,23,42,0.9)', C.pink, '#fbcfe8');
    VT.caption(ctx, w, 'B(y, r − d(x,y)) ⊆ B(x, r)');
  }
});

// ---------------------------------------------------------------- 1.25
registerProofAnim({
  lid: '1.5', bnum: '1.25', modNum: 1, tag: 'Counterexample 1.25',
  title: 'The Closed Ball Can Be Larger than the Closure of the Open Ball',
  proofCue: "In the discrete metric every other point sits at distance exactly $1$ from $x$ (drawn on the dashed circle). The open ball of radius 1 contains only $x$; the closed ball of radius 1 lights up the whole space.",
  steps: [
    S('Discrete metric', "On any set $X$ with at least two points let $d(x,y)=1$ for $x\\neq y$. Fix $x\\in X$."),
    S('Closure of the open ball', "$B(x,1)=\\{x\\}$. Every subset of a discrete space is closed, so $\\overline{B(x,1)}=\\{x\\}$."),
    S('The closed ball', "$\\overline B(x,1)=\\{y: d(x,y)\\le 1\\}=X$. Hence $\\overline{B(x,1)}\\subsetneq\\overline B(x,1)$. In a normed space the two always agree.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.42, cy = h * 0.55, R = 100, n = 8;
    VT.circle(ctx, cx, cy, R, 'rgba(148,163,184,0.5)', 1.2, null, [5, 5], 0);
    VT.text(ctx, 'distance exactly 1', cx, cy - R - 14, C.slate, 'center', '600 12px system-ui');
    const lit = st >= 2 ? VT.local(u, 2, 3) : 0;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      const px = cx + R * Math.cos(a), py = cy + R * Math.sin(a);
      VT.line(ctx, cx, cy, px, py, 'rgba(148,163,184,0.18)', 1);
      VT.dot(ctx, px, py, 7, i / n < lit ? C.amber : '#334155', null);
    }
    if (st >= 1) VT.circle(ctx, cx, cy, 22, C.cyan, 2.4, 'rgba(34,211,238,0.18)');
    if (st >= 2) VT.circle(ctx, cx, cy, R + 18, C.amber, 2.4, null, null, 14);
    VT.dot(ctx, cx, cy, 8, C.cyan); VT.text(ctx, 'x', cx + 14, cy - 12, '#a5f3fc', 'left', '700 14px system-ui');
    VT.pill(ctx, w * 0.82, h * 0.42, 'B(x,1) = {x} = its closure', 'rgba(15,23,42,0.9)', C.cyan, '#a5f3fc');
    if (st >= 2) VT.pill(ctx, w * 0.82, h * 0.58, 'B̄(x,1) = X', 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'Discrete metric: d(x,y) = 1 for x ≠ y');
  }
});

// ---------------------------------------------------------------- 1.39
registerProofAnim({
  lid: '1.8', bnum: '1.39', modNum: 1, tag: 'Counterexample 1.39',
  title: "Thomae's Function: Continuous Exactly at the Irrationals",
  proofCue: "Points with $f\\ge\\varepsilon$ are those $p/q$ with $q\\le 1/\\varepsilon$, finitely many (highlighted above the dashed line). Around the irrational $x_0=1/\\sqrt2$ the green window avoids them all, which is continuity at $x_0$.",
  steps: [
    S('The function', "Define $f(p/q)=1/q$ for $p/q$ in lowest terms in $(0,1]$, and $f(x)=0$ for irrational $x$."),
    S('Continuity at irrationals', "Fix irrational $x_0$ and $\\varepsilon&gt;0$. Only finitely many $p/q$ have $1/q\\ge\\varepsilon$; choose $\\delta$ so that $(x_0-\\delta,x_0+\\delta)$ avoids them. There $|f(x)-f(x_0)|=f(x)&lt;\\varepsilon$."),
    S('Discontinuity at rationals', "At $x=p/q$, $f(x)=1/q&gt;0$, yet irrationals arbitrarily close to $x$ have $f=0$, so $f$ is not continuous at $x$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(50, 40, w - 90, h - 80, 0, 1, 0, 0.55);
    VT.axes(ctx, B);
    const gcd = (a, c) => (c ? gcd(c, a % c) : a);
    const eps = 0.2, x0 = Math.SQRT1_2;
    const qMax = 2 + Math.floor(VT.ease(Math.min(1, u * 2)) * 34);
    if (st >= 1) {
      VT.line(ctx, B.X(0), B.Y(eps), B.X(1), B.Y(eps), C.amber, 1.4, [6, 5]);
      VT.text(ctx, 'ε', B.X(1) + 10, B.Y(eps), C.amber, 'left', '700 14px system-ui');
      ctx.save(); ctx.fillStyle = 'rgba(52,211,153,0.14)';
      ctx.fillRect(B.X(2 / 3), B.y, B.X(3 / 4) - B.X(2 / 3), B.h); ctx.restore();
      VT.line(ctx, B.X(x0), B.y, B.X(x0), B.Y(0), C.green, 1.4, [3, 4]);
      VT.dot(ctx, B.X(x0), B.Y(0), 6, C.green);
      VT.text(ctx, 'x₀ = 1/√2', B.X(x0), B.Y(0) + 16, C.mint, 'center', '700 12px system-ui');
    }
    for (let q = 1; q <= qMax; q++) for (let p = 1; p <= q; p++) {
      if (gcd(p, q) !== 1) continue;
      const big = st >= 1 && 1 / q >= eps;
      VT.dot(ctx, B.X(p / q), B.Y(1 / q * 0.5), big ? 4.5 : Math.max(1.4, 3.4 - q * 0.08), big ? C.amber : VT.hsl(200 + q * 4, 85, 65), null);
    }
    if (st >= 2) {
      const r = 1 / 2;
      VT.circle(ctx, B.X(r), B.Y(0.25), 10, C.red, 2);
      VT.openDot(ctx, B.X(r), B.Y(0), 5, C.red);
      VT.pill(ctx, B.X(r), B.Y(0.25) - 26, 'f(1/2) = 1/2 but f = 0 at nearby irrationals', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    }
    VT.caption(ctx, w, 'f(p/q) = 1/q,  f(irrational) = 0   (heights halved for display)');
  }
});

// ---------------------------------------------------------------- 1.50
registerProofAnim({
  lid: '1.12', bnum: '1.50', modNum: 1, tag: 'Theorem 1.50',
  title: 'Banach Contraction Principle: the Cobweb Converges',
  proofCue: "The orange cobweb is the orbit $x_{n+1}=\\cos x_n$, bouncing between $y=\\cos x$ and $y=x$. The gaps shrink geometrically, at least as fast as $k^n$ with $k=\\sin 1&lt;1$, so the orbit is Cauchy and closes in on the unique fixed point.",
  steps: [
    S('A contraction', "On the complete space $[0,1]$, $f(x)=\\cos x$ maps $[0,1]$ into itself and $|f(x)-f(y)|\\le k|x-y|$ with $k=\\sin 1&lt;1$ by the mean value theorem."),
    S('Iterates are Cauchy', "Starting from $x_0$, $d(x_{n+1},x_n)\\le k^n d(x_1,x_0)$, so $d(x_m,x_n)\\le \\frac{k^n}{1-k}d(x_1,x_0)\\to 0$."),
    S('Unique fixed point', "By completeness $x_n\\to x^*$; continuity gives $f(x^*)=x^*\\approx 0.739$. If $f(y)=y$ too, $d(x^*,y)\\le k\\,d(x^*,y)$ forces $y=x^*$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(60, 36, Math.min(w * 0.55, h * 1.3), h - 70, 0, 1.05, 0, 1.05);
    VT.axes(ctx, B);
    VT.plot(ctx, B, x => x, 0, 1.05, 'rgba(148,163,184,0.8)', 1.6, 2, 0);
    VT.plot(ctx, B, Math.cos, 0, 1.05, C.cyan, 3);
    VT.text(ctx, 'y = x', B.X(1.02), B.Y(1.02) - 10, C.slate, 'right');
    VT.text(ctx, 'y = cos x', B.X(0.15), B.Y(Math.cos(0.15)) - 14, C.cyan, 'left', '700 12px system-ui');
    const N = 1 + Math.floor(VT.ease(u) * 14);
    let x = 0.05; const pts = [[B.X(x), B.Y(0)]];
    const xs = [x];
    for (let i = 0; i < N; i++) {
      const y = Math.cos(x);
      pts.push([B.X(x), B.Y(y)]); pts.push([B.X(y), B.Y(y)]);
      x = y; xs.push(x);
    }
    VT.poly(ctx, pts, C.amber, 2, 12);
    VT.dot(ctx, B.X(x), B.Y(x), 6, C.pink);
    const xstar = 0.7390851332;
    if (st >= 2) { VT.dot(ctx, B.X(xstar), B.Y(xstar), 8, C.green); VT.text(ctx, 'x* ≈ 0.739', B.X(xstar) + 12, B.Y(xstar) + 16, C.mint, 'left', '700 13px system-ui'); }
    // error bars panel
    const px = B.x + B.w + 40, pw = w - px - 24;
    VT.text(ctx, '|xₙ − x*|', px + pw / 2, 46, C.slate, 'center', '600 12px system-ui');
    xs.slice(0, 12).forEach((v, i) => {
      const e = Math.abs(v - xstar), bw = Math.min(pw, e / 0.7 * pw);
      ctx.save(); ctx.fillStyle = VT.hsl(30 + i * 10, 90, 60); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8;
      ctx.fillRect(px, 60 + i * 17, Math.max(1.5, bw), 11); ctx.restore();
    });
    VT.caption(ctx, w, `iterations shown: ${N}   ·   xₙ = ${x.toFixed(6)}`);
  }
});

// ---------------------------------------------------------------- 1.53
registerProofAnim({
  lid: '1.12', bnum: '1.53', modNum: 1, tag: 'Theorem 1.53',
  title: 'Picard–Lindelöf: Picard Iterates Converging to the Solution',
  proofCue: "For $y'=y$, $y(0)=1$, each Picard iterate $\\varphi_{n+1}(t)=1+\\int_0^t\\varphi_n$ is the next Taylor polynomial of $e^t$. Watch the curves climb onto the glowing solution: this is the contraction argument in action.",
  steps: [
    S('Integral equation', "A $C^1$ function solves $y'=F(t,y)$, $y(t_0)=y_0$ iff $y(t)=y_0+\\int_{t_0}^t F(s,y(s))\\,ds$. Here $F(t,y)=y$, $y_0=1$."),
    S('Picard operator', "$(T\\varphi)(t)=1+\\int_0^t\\varphi(s)\\,ds$. Starting from $\\varphi_0\\equiv 1$ we get $\\varphi_n(t)=\\sum_{k=0}^n t^k/k!$."),
    S('Contraction gives the solution', "On a short interval, the Lipschitz condition makes $T$ a contraction of $C([0,h])$ with the sup metric, so $\\varphi_n\\to y$ uniformly, where $y=e^t$ is the unique solution.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(60, 36, w - 100, h - 70, 0, 1.6, 0, 5.2);
    VT.axes(ctx, B);
    VT.plot(ctx, B, Math.exp, 0, 1.6, 'rgba(52,211,153,0.9)', 5, 200, 22);
    VT.text(ctx, 'y = eᵗ', B.X(1.6) - 4, B.Y(Math.exp(1.6)) + 18, C.mint, 'right', '700 13px system-ui');
    const N = Math.floor(VT.ease(u) * 6.99);
    for (let n = 0; n <= N; n++) {
      const fn = t => { let s = 0, term = 1; for (let k = 0; k <= n; k++) { s += term; term *= t / (k + 1); } return s; };
      VT.plot(ctx, B, fn, 0, 1.6, VT.hsl(200 + n * 25, 90, 64, n === N ? 1 : 0.45), n === N ? 2.6 : 1.4, 160, n === N ? 12 : 0);
      VT.text(ctx, `φ${n}`, B.X(1.6) + 8, B.Y(Math.min(5.1, fn(1.6))), VT.hsl(200 + n * 25, 90, 70), 'left', '600 11px system-ui');
    }
    const err = Math.exp(1.6) - (() => { let s = 0, term = 1; for (let k = 0; k <= N; k++) { s += term; term *= 1.6 / (k + 1); } return s; })();
    VT.pill(ctx, B.X(0.45), B.Y(4.4), `sup |eᵗ − φ${N}| = ${err.toFixed(4)}`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, "y' = y, y(0) = 1;   φₙ₊₁(t) = 1 + ∫₀ᵗ φₙ(s) ds");
  }
});

// ---------------------------------------------------------------- 2.26
registerProofAnim({
  lid: '2.7', bnum: '2.26', modNum: 2, tag: 'Theorem 2.26',
  title: "Kuratowski's 14-Set Theorem: Closure and Interior Tower",
  proofCue: "Starting from one cleverly chosen set $A$, alternately apply closure $k$ and interior $i$. Seven distinct sets appear (rows), and their complements give seven more: fourteen in all, the maximum possible since $kiki=ki$.",
  steps: [
    S('The test set', "$A=(0,1)\\cup(1,2)\\cup\\{3\\}\\cup(\\mathbb{Q}\\cap[4,5])$ in $\\mathbb{R}$."),
    S('Apply closure and interior', "$kA=[0,2]\\cup\\{3\\}\\cup[4,5]$, $ikA=(0,2)\\cup(4,5)$, $kikA=[0,2]\\cup[4,5]$; and $iA=(0,1)\\cup(1,2)$, $kiA=[0,2]$, $ikiA=(0,2)$."),
    S('Why fourteen is the maximum', "Since $kk=k$, $ii=i$ and $kiki=ki$, at most $7$ sets arise from $A$ using $k,i$; complements double this to $14$, and this $A$ attains all of them.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const L = 110, Rr = w - 30, X = v => L + (v + 0.3) / 5.6 * (Rr - L);
    const rows = [
      ['A', [[0, 1, 0, 0], [1, 2, 0, 0], ['p', 3], ['q', 4, 5]]],
      ['kA', [[0, 2, 1, 1], ['p', 3], [4, 5, 1, 1]]],
      ['ikA', [[0, 2, 0, 0], [4, 5, 0, 0]]],
      ['kikA', [[0, 2, 1, 1], [4, 5, 1, 1]]],
      ['iA', [[0, 1, 0, 0], [1, 2, 0, 0]]],
      ['kiA', [[0, 2, 1, 1]]],
      ['ikiA', [[0, 2, 0, 0]]]
    ];
    const shown = st === 0 ? 1 : (st === 1 ? 1 + Math.ceil(VT.local(u, 1, 3) * 6) : 7);
    const dy = (h - 56) / 7;
    for (let k = 0; k <= 5; k++) VT.text(ctx, String(k), X(k), h - 10, C.slate, 'center', '600 11px system-ui');
    rows.slice(0, shown).forEach(([name, parts], i) => {
      const y = 36 + i * dy, col = VT.hsl(190 + i * 22, 85, 64);
      VT.text(ctx, name, 24, y, col, 'left', '700 13px system-ui');
      VT.line(ctx, X(-0.3), y, X(5.3), y, 'rgba(148,163,184,0.18)', 1);
      parts.forEach(pc => {
        if (pc[0] === 'p') { VT.dot(ctx, X(pc[1]), y, 5, col, null); }
        else if (pc[0] === 'q') {
          for (let t = pc[1]; t <= pc[2] + 1e-9; t += 0.0625) VT.dot(ctx, X(t), y, 1.8, col, null);
        } else {
          VT.line(ctx, X(pc[0]), y, X(pc[1]), y, col, 5, null, 10);
          [[pc[0], pc[2]], [pc[1], pc[3]]].forEach(([v, closed]) => closed ? VT.dot(ctx, X(v), y, 5, col, null) : VT.openDot(ctx, X(v), y, 5, col));
        }
      });
    });
    if (st >= 2) VT.pill(ctx, w * 0.62, 36 + 6 * dy, '7 sets  +  7 complements  =  14', 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'k = closure,  i = interior   (complements not drawn)');
  }
});

// ---------------------------------------------------------------- 2.41
registerProofAnim({
  lid: '2.13', bnum: '2.41', modNum: 2, tag: 'Counterexample 2.41',
  title: 'Wrapping [0,1) onto the Circle: Continuous, Bijective, Not a Homeomorphism',
  proofCue: "The interval bends round into the circle. Watch the green set $[0,\\varepsilon)$: it is open in $[0,1)$, but its image is a one-sided arc at $(1,0)$, which is not open in $S^1$. So the inverse map is not continuous.",
  steps: [
    S('The map', "$f\\colon[0,1)\\to S^1$, $f(t)=(\\cos 2\\pi t,\\sin 2\\pi t)$ is a continuous bijection."),
    S('Wrapping', "As $t\\to 1^-$ the image $f(t)$ returns to $f(0)=(1,0)$: the two ends of the interval are glued in the image."),
    S('Inverse discontinuous', "$U=[0,\\varepsilon)$ is open in $[0,1)$, but $f(U)$ contains no neighbourhood of $(1,0)$ in $S^1$. Hence $f^{-1}$ is not continuous. Compare Theorem 7.8: the domain $[0,1)$ is not compact.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const m = st === 0 ? VT.local(u, 0, 3) * 0.15 : (st === 1 ? 0.15 + 0.85 * VT.local(u, 1, 3) : 1);
    const cx = w * 0.5, cy = h * 0.55, R = 85, L = 2 * Math.PI * R;
    const pos = t => {
      // morph between straight segment and circle, keeping arclength
      const lx = cx - L / 2 + t * L * 0.6 + L * 0.2, ly = cy + R;
      const a = -Math.PI / 2 + t * 2 * Math.PI;
      const ccx = cx + R * Math.cos(a) * 1, ccy = cy - R * Math.sin(a) * -1;
      return [VT.lerp(lx, cx + R * Math.cos(t * 2 * Math.PI), m), VT.lerp(ly, cy - R * Math.sin(t * 2 * Math.PI), m)];
    };
    const n = 160;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const p0 = pos(t0), p1 = pos(t1 - 1e-6);
      let col = VT.hsl(190 + 150 * t0, 90, 62);
      if (st >= 2 && t0 < 0.12) col = C.green;
      if (st >= 2 && t0 > 0.88) col = C.rose;
      VT.line(ctx, p0[0], p0[1], p1[0], p1[1], col, st >= 2 && (t0 < 0.12 || t0 > 0.88) ? 6 : 4, null, 10);
    }
    const p0 = pos(0), pe = pos(0.999);
    VT.dot(ctx, p0[0], p0[1], 6, C.green);
    VT.openDot(ctx, pe[0], pe[1], 6, C.rose);
    VT.text(ctx, '0', p0[0] + (m > 0.5 ? 14 : 0), p0[1] + (m > 0.5 ? 0 : 18), C.mint, 'center', '700 13px system-ui');
    VT.text(ctx, '1 (missing)', pe[0] + (m > 0.5 ? 40 : 0), pe[1] + (m > 0.5 ? 16 : 18), C.rose, 'center', '700 12px system-ui');
    if (st >= 2) {
      VT.pill(ctx, w * 0.5, 50, 'f([0, ε)) is a one-sided arc: not open in S¹', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
      VT.pill(ctx, w * 0.5, h - 16, 'points f(t) with t near 1 approach f(0), but t stays far from 0', 'rgba(15,23,42,0.9)', C.rose, '#fecdd3');
    }
    VT.caption(ctx, w, st >= 2 ? '' : 'f(t) = (cos 2πt, sin 2πt)');
  }
});

// ---------------------------------------------------------------- 2.44
registerProofAnim({
  lid: '2.14', bnum: '2.44', modNum: 2, tag: 'Counterexample 2.44',
  title: 'Pasting Fails for Infinitely Many Closed Pieces',
  proofCue: "Each singleton is closed, and $f$ restricted to each singleton is trivially continuous. But the pieces accumulate at $0$: watch the values jump from $0$ to $1$ exactly there, so the glued function is discontinuous.",
  steps: [
    S('Infinitely many closed pieces', "Let $X=\\{0\\}\\cup\\{1/n:n\\ge1\\}\\subseteq\\mathbb{R}$ and cover it by the closed singletons $\\{0\\},\\{1\\},\\{1/2\\},\\dots$"),
    S('Continuous on each piece', "Define $f(0)=1$ and $f(1/n)=0$. Every restriction $f|_{\\{x\\}}$ is continuous."),
    S('The glued map is discontinuous', "$1/n\\to 0$ but $f(1/n)=0\\not\\to 1=f(0)$; equivalently $f^{-1}((\\tfrac12,2))=\\{0\\}$ is not open in $X$. The pasting lemma needs finitely many (or locally finite) closed pieces.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(70, 50, w - 120, h - 100, -0.05, 1.05, -0.2, 1.2);
    VT.axes(ctx, B);
    const N = 3 + Math.floor(VT.ease(u) * 40);
    for (let n = 1; n <= N; n++) {
      const x = 1 / n;
      VT.dot(ctx, B.X(x), B.Y(0), 3.5, VT.hsl(190 + n * 4, 90, 64), null);
      if (st >= 1) VT.dot(ctx, B.X(x), B.Y(0) - 0.0, 5, C.cyan, null);
      if (n <= 4) VT.text(ctx, n === 1 ? '1' : `1/${n}`, B.X(x), B.Y(0) + 18, C.slate, 'center', '600 11px system-ui');
    }
    VT.dot(ctx, B.X(0), B.Y(st >= 1 ? 1 : 0), 7, C.amber);
    VT.text(ctx, st >= 1 ? 'f(0) = 1' : '0', B.X(0) + 14, B.Y(st >= 1 ? 1 : 0) - 14, C.gold, 'left', '700 13px system-ui');
    if (st >= 1) VT.text(ctx, 'f(1/n) = 0', B.X(0.6), B.Y(0) - 18, C.cyan, 'center', '700 13px system-ui');
    if (st >= 2) {
      VT.arrow(ctx, B.X(0.3), B.Y(0) + 34, B.X(0.04), B.Y(0) + 34, C.rose, 2);
      VT.pill(ctx, B.X(0.55), B.Y(0.55), 'f(1/n) → 0  but  f(0) = 1', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    }
    VT.caption(ctx, w, 'X = {0} ∪ {1/n : n ≥ 1}, covered by closed singletons');
  }
});
})();

// ============================================================================
// New proof animations — Modules 3 to 6
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// ---------------------------------------------------------------- 3.22
registerProofAnim({
  lid: '3.7', bnum: '3.22', modNum: 3, tag: 'Theorem 3.22',
  title: 'From a Square to a Torus: Gluing by the Word aba⁻¹b⁻¹',
  proofCue: "First the two edges labelled $a$ are glued, rolling the square into a cylinder; then the two boundary circles labelled $b$ are glued, bending the cylinder into a torus. The classification theorem says every compact connected surface arises from such a word.",
  steps: [
    S('A polygon with a word', "Take the square with edges read as $aba^{-1}b^{-1}$: opposite edges carry the same letter, with matching arrows."),
    S('Glue the a-edges', "Identifying the two edges labelled $a$ (the quotient topology of Lesson 3.5) rolls the square into a cylinder whose two boundary circles are both labelled $b$."),
    S('Glue the b-circles', "Identifying the boundary circles gives the torus $T^2\\cong S^1\\times S^1$. Every compact connected surface is a sphere, a connected sum of tori, or a connected sum of projective planes.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.55;
    const a1 = st === 0 ? 1 : (st === 1 ? 1 - VT.local(u, 1, 3) : 0);
    const a2 = st === 1 ? VT.local(u, 1, 3) * (1 - 0) : 0;
    const a3 = st === 2 ? VT.local(u, 2, 3) : 0;
    const cyl = st === 1 ? VT.local(u, 1, 3) : (st === 2 ? 1 - a3 : 0);
    if (a1 > 0.01) {
      ctx.save(); ctx.globalAlpha = a1;
      const s = 150, x0 = cx - s / 2, y0 = cy - s / 2;
      ctx.fillStyle = 'rgba(56,189,248,0.12)'; ctx.fillRect(x0, y0, s, s);
      VT.arrow(ctx, x0, y0 + s, x0, y0, C.pink, 3); VT.arrow(ctx, x0 + s, y0 + s, x0 + s, y0, C.pink, 3);
      VT.arrow(ctx, x0, y0, x0 + s, y0, C.cyan, 3); VT.arrow(ctx, x0, y0 + s, x0 + s, y0 + s, C.cyan, 3);
      VT.text(ctx, 'a', x0 - 16, cy, C.pink, 'center', '700 16px system-ui');
      VT.text(ctx, 'a', x0 + s + 16, cy, C.pink, 'center', '700 16px system-ui');
      VT.text(ctx, 'b', cx, y0 - 16, C.cyan, 'center', '700 16px system-ui');
      VT.text(ctx, 'b', cx, y0 + s + 16, C.cyan, 'center', '700 16px system-ui');
      ctx.restore();
    }
    if (cyl > 0.01) {
      ctx.save(); ctx.globalAlpha = cyl;
      const rw = 70, rh = 22, top = cy - 80, bot = cy + 80;
      ctx.fillStyle = 'rgba(56,189,248,0.12)'; ctx.fillRect(cx - rw, top, 2 * rw, bot - top);
      VT.line(ctx, cx - rw, top, cx - rw, bot, C.sky, 2); VT.line(ctx, cx + rw, top, cx + rw, bot, C.sky, 2);
      ctx.save(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 3; ctx.shadowColor = C.cyan; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(cx, top, rw, rh, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, bot, rw, rh, 0, 0, Math.PI); ctx.stroke(); ctx.restore();
      VT.line(ctx, cx + 20, top + rh - 2, cx + 20, bot + rh - 2, C.pink, 3, [6, 4], 10);
      VT.text(ctx, 'seam a', cx + 30, cy, C.pink, 'left', '700 13px system-ui');
      VT.text(ctx, 'b', cx, top - rh - 12, C.cyan, 'center', '700 16px system-ui');
      VT.text(ctx, 'b', cx, bot + rh + 14, C.cyan, 'center', '700 16px system-ui');
      ctx.restore();
    }
    if (a3 > 0.01) {
      ctx.save(); ctx.globalAlpha = a3;
      const R = 115, r = 42;
      ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.12)'; ctx.strokeStyle = C.sky; ctx.lineWidth = 2.6; ctx.shadowColor = C.sky; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.ellipse(cx, cy, R + r, (R + r) * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy - 4, R - r + 8, (R - r) * 0.32, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy + 10, R - r - 4, (R - r) * 0.28, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 3; ctx.shadowColor = C.cyan; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.strokeStyle = C.pink; ctx.lineWidth = 3; ctx.shadowColor = C.pink; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(cx + R, cy, r * 0.42, r * 0.95, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      VT.text(ctx, 'b', cx, cy - R * 0.5 - 12, C.cyan, 'center', '700 16px system-ui');
      VT.text(ctx, 'a', cx + R + 30, cy, C.pink, 'center', '700 16px system-ui');
      ctx.restore();
    }
    VT.pill(ctx, w * 0.84, 46, 'word: a b a⁻¹ b⁻¹', 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    VT.caption(ctx, w, st === 0 ? 'The square with edge identifications' : (st === 1 ? 'Glue a: square → cylinder' : 'Glue b: cylinder → torus'));
  }
});

// ---------------------------------------------------------------- 3.28
registerProofAnim({
  lid: '3.9', bnum: '3.28', modNum: 3, tag: 'Theorem 3.28',
  title: 'ℝ/ℤ ≅ S¹: Collapsing Each Coset to a Point',
  proofCue: "Points of $\\mathbb{R}$ with the same colour differ by an integer, so they form one coset $x+\\mathbb{Z}$. Watch every coset fly to a single point of the circle: the induced map $\\mathbb{R}/\\mathbb{Z}\\to S^1$ is a continuous bijection from a compact space to a Hausdorff space, hence a homeomorphism.",
  steps: [
    S('Cosets of ℤ', "$x\\sim y\\iff x-y\\in\\mathbb{Z}$. The class of $x$ is $x+\\mathbb{Z}$; equal colours mark equal classes."),
    S('Collapse to the circle', "$p(x)=e^{2\\pi i x}$ is continuous and constant on cosets, so it factors through $q\\colon\\mathbb{R}\\to\\mathbb{R}/\\mathbb{Z}$ as $\\bar p$ (Theorem 3.15)."),
    S('A homeomorphism', "$\\bar p$ is bijective; $\\mathbb{R}/\\mathbb{Z}=q([0,1])$ is compact and $S^1$ is Hausdorff, so $\\bar p$ is a homeomorphism (Theorem 7.8).")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const ly = h * 0.86, L = 40, Rr = w - 40, X = v => L + (v + 2) / 4 * (Rr - L);
    VT.line(ctx, L, ly, Rr, ly, 'rgba(148,163,184,0.4)', 1.4);
    for (let k = -2; k <= 2; k++) VT.text(ctx, String(k), X(k), ly + 16, C.slate, 'center', '600 11px system-ui');
    const cx = w * 0.5, cy = h * 0.4, R = 78;
    if (st >= 1) VT.circle(ctx, cx, cy, R, 'rgba(148,163,184,0.6)', 1.5, null, null, 0);
    const m = st === 0 ? 0 : (st === 1 ? VT.local(u, 1, 3) : 1);
    const n = 64;
    for (let i = 0; i < n; i++) {
      const x = -2 + 4 * i / n, fr = ((x % 1) + 1) % 1;
      const col = VT.hsl(fr * 360, 90, 62);
      const tx = cx + R * Math.cos(2 * Math.PI * fr), ty = cy - R * Math.sin(2 * Math.PI * fr);
      const delay = (Math.floor(x + 2)) * 0.12, mm = VT.ease((m - delay) / (1 - 0.48));
      VT.dot(ctx, VT.lerp(X(x), tx, mm), VT.lerp(ly, ty, mm) - Math.sin(Math.PI * mm) * 40, 4, col, null);
    }
    if (st >= 2) VT.pill(ctx, cx, cy, 'ℝ/ℤ ≅ S¹', 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'q : ℝ → ℝ/ℤ,   p(x) = e^{2πix}');
  }
});

// ---------------------------------------------------------------- 4.3
registerProofAnim({
  lid: '4.1', bnum: '4.3', modNum: 4, tag: 'Counterexample 4.3',
  title: 'The Line with Two Origins: One Sequence, Two Limits',
  proofCue: "Every neighbourhood of the upper origin $0_a$ and every neighbourhood of the lower origin $0_b$ contains a punctured interval $(-\\varepsilon,0)\\cup(0,\\varepsilon)$. The sequence $1/n$ eventually enters both, so it converges to both origins.",
  steps: [
    S('Two origins', "Glue two copies of $\\mathbb{R}$ along $\\mathbb{R}\\setminus\\{0\\}$. The result has two origins $0_a$, $0_b$; every point other than the origins has the usual neighbourhoods."),
    S('Neighbourhoods of the origins', "A basic neighbourhood of $0_a$ is $(-\\varepsilon,0)\\cup\\{0_a\\}\\cup(0,\\varepsilon)$, and similarly for $0_b$. Any two such neighbourhoods intersect."),
    S('Two limits', "$x_n=1/n$ lies in every neighbourhood of $0_a$ and of $0_b$ for large $n$, so $x_n\\to 0_a$ and $x_n\\to 0_b$. The space is $T_1$ but not Hausdorff; compare Proposition 1.34.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const y = h * 0.55, cx = w * 0.5, sc = (w - 80) / 2.4;
    VT.line(ctx, 40, y, cx - 7, y, C.sky, 3, null, 8);
    VT.line(ctx, cx + 7, y, w - 40, y, C.sky, 3, null, 8);
    VT.openDot(ctx, cx, y, 6, C.sky);
    VT.dot(ctx, cx, y - 34, 7, C.amber); VT.text(ctx, '0ₐ', cx + 14, y - 38, C.gold, 'left', '700 14px system-ui');
    VT.dot(ctx, cx, y + 34, 7, C.pink); VT.text(ctx, '0_b', cx + 14, y + 38, '#fbcfe8', 'left', '700 14px system-ui');
    if (st >= 1) {
      const e = sc * 0.45 * (1 - 0.6 * VT.local(u, 1, 3));
      ctx.save(); ctx.fillStyle = 'rgba(251,191,36,0.16)'; ctx.fillRect(cx - e, y - 14, 2 * e, 10); ctx.restore();
      ctx.save(); ctx.fillStyle = 'rgba(244,114,182,0.16)'; ctx.fillRect(cx - e, y + 4, 2 * e, 10); ctx.restore();
      VT.line(ctx, cx, y - 30, cx - e, y - 9, C.amber, 1.4, [3, 3]); VT.line(ctx, cx, y - 30, cx + e, y - 9, C.amber, 1.4, [3, 3]);
      VT.line(ctx, cx, y + 30, cx - e, y + 9, C.pink, 1.4, [3, 3]); VT.line(ctx, cx, y + 30, cx + e, y + 9, C.pink, 1.4, [3, 3]);
    }
    const N = 2 + Math.floor(VT.ease(u) * 30);
    for (let n = 1; n <= N; n++) VT.dot(ctx, cx + sc / n, y, 4, VT.hsl(150 + n * 6, 90, 62), null);
    if (st >= 2) {
      VT.arrow(ctx, cx + 60, y - 6, cx + 6, y - 30, C.amber, 2);
      VT.arrow(ctx, cx + 60, y + 6, cx + 6, y + 30, C.pink, 2);
      VT.pill(ctx, cx, 46, '1/n → 0ₐ   and   1/n → 0_b', 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    }
    VT.caption(ctx, w, st >= 2 ? '' : 'Line with two origins');
  }
});

// ---------------------------------------------------------------- 4.13
registerProofAnim({
  lid: '4.5', bnum: '4.13', modNum: 4, tag: 'Theorem 4.13',
  title: 'An Ultrafilter Decides Every Subset',
  proofCue: "Each row tests a subset $A\\subseteq\\mathbb{N}$ (cyan) against its complement (pink). The ultrafilter keeps exactly one side (glowing). The bottom row is the intersection of the chosen sets: it shrinks but never becomes finite, because a free ultrafilter contains no finite set.",
  steps: [
    S('Filters', "A filter $\\mathcal F$ on $X$ omits $\\varnothing$ and is closed under finite intersections and supersets. The cofinite sets of $\\mathbb{N}$ form the Fréchet filter."),
    S('Ultra means decisive', "A filter $\\mathcal U$ is an ultrafilter iff for every $A\\subseteq X$ exactly one of $A$, $X\\setminus A$ lies in $\\mathcal U$. A free ultrafilter decides $A$ = evens, $A$ = multiples of 3, … one at a time."),
    S('Existence via Zorn', "By Zorn's lemma every filter is contained in an ultrafilter. Extending the Fréchet filter gives a free ultrafilter: its chosen sets meet in infinitely many points at every finite stage.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const N = 36, L = 120, cw = (w - L - 24) / N;
    const tests = [
      ['n ≥ 6', n => n >= 6, true],
      ['even', n => n % 2 === 0, true],
      ['3 | n', n => n % 3 === 0, true],
      ['n ≡ 1 mod 4', n => n % 4 === 1, false]
    ];
    const shown = st === 0 ? 1 : (st === 1 ? 1 + Math.floor(VT.local(u, 1, 3) * 3.99) : 4);
    const dy = 40;
    let S0 = n => true;
    tests.slice(0, shown).forEach(([name, f, keepA], i) => {
      const y = 50 + i * dy;
      VT.text(ctx, `A: ${name}`, 12, y, C.ink, 'left', '600 12px system-ui');
      for (let n = 1; n <= N; n++) {
        const inA = f(n), chosen = inA === keepA;
        ctx.save();
        ctx.fillStyle = inA ? (chosen ? 'rgba(34,211,238,0.85)' : 'rgba(34,211,238,0.22)') : (chosen ? 'rgba(244,114,182,0.85)' : 'rgba(244,114,182,0.18)');
        if (chosen) { ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8; }
        ctx.fillRect(L + (n - 1) * cw + 1, y - 11, cw - 2, 22); ctx.restore();
      }
      VT.text(ctx, keepA ? 'keep A' : 'keep ℕ∖A', w - 6, y - 18, keepA ? C.cyan : C.pink, 'right', '700 11px system-ui');
      const prev = S0; S0 = n => prev(n) && (f(n) === keepA);
    });
    const yb = 50 + 4 * dy + 14;
    VT.text(ctx, '⋂ chosen', 12, yb, C.amber, 'left', '700 12px system-ui');
    let count = 0;
    for (let n = 1; n <= N; n++) {
      const inS = S0(n); if (inS) count++;
      ctx.save(); ctx.fillStyle = inS ? C.amber : 'rgba(71,85,105,0.35)';
      if (inS) { ctx.shadowColor = C.amber; ctx.shadowBlur = 10; }
      ctx.fillRect(L + (n - 1) * cw + 1, yb - 11, cw - 2, 22); ctx.restore();
      if (n % 6 === 0) VT.text(ctx, String(n), L + (n - 0.5) * cw, yb + 22, C.slate, 'center', '600 10px system-ui');
    }
    VT.caption(ctx, w, `chosen sets so far meet in ${count} of the first ${N} integers (and infinitely many overall)`);
  }
});

// ---------------------------------------------------------------- 5.6
registerProofAnim({
  lid: '5.2', bnum: '5.6', modNum: 5, tag: 'Theorem 5.6',
  title: 'Separable Metric Spaces Are Second Countable',
  proofCue: "The rational points form a countable dense set $D$. Given $x$ inside an open set $U$, pick $n$ with $B(x,2/n)\\subseteq U$ and a rational point $q$ within $1/n$ of $x$. The glowing ball $B(q,1/n)$ then contains $x$ and fits inside $U$.",
  steps: [
    S('Countable candidate basis', "Let $D$ be countable dense and $\\mathcal B=\\{B(q,1/n): q\\in D,\\ n\\ge 1\\}$, a countable family."),
    S('Zoom in on x', "Given open $U\\ni x$ choose $n$ with $B(x,2/n)\\subseteq U$, then by density some $q\\in D$ with $d(x,q)&lt;1/n$."),
    S('The basic ball fits', "Then $x\\in B(q,1/n)$, and $d(y,q)&lt;1/n$ implies $d(y,x)&lt;2/n$, so $B(q,1/n)\\subseteq B(x,2/n)\\subseteq U$. Hence $\\mathcal B$ is a countable basis.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const step = 26;
    for (let x = 30; x < w - 10; x += step) for (let y = 40; y < h - 10; y += step) VT.dot(ctx, x, y, 1.8, 'rgba(125,211,252,0.6)', null);
    const ux = w * 0.5, uy = h * 0.56;
    ctx.save(); ctx.fillStyle = 'rgba(167,139,250,0.10)'; ctx.strokeStyle = C.violet; ctx.lineWidth = 2.2; ctx.shadowColor = C.violet; ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2, r = 105 + 18 * Math.sin(3 * a) + 10 * Math.cos(5 * a); ctx.lineTo(ux + 1.4 * r * Math.cos(a), uy + r * Math.sin(a)); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    VT.text(ctx, 'U', ux + 150, uy - 90, C.violet, 'center', '700 16px system-ui');
    const xx = ux + 22, xy = uy - 8;
    const r2 = st === 0 ? 80 : 80 - 30 * VT.local(u, 1, 3) * (st === 1 ? 1 : 0) - (st >= 2 ? 30 : 0);
    if (st >= 1) VT.circle(ctx, xx, xy, r2, C.sky, 1.6, null, [6, 4], 0);
    if (st >= 1) VT.text(ctx, 'B(x, 2/n)', xx + r2 * 0.72, xy - r2 * 0.75, C.sky, 'left', '600 12px system-ui');
    const qx = xx - 13, qy = xy + 8;
    if (st >= 1) { VT.dot(ctx, qx, qy, 5, C.amber); VT.text(ctx, 'q ∈ D', qx - 10, qy + 16, C.gold, 'right', '700 12px system-ui'); }
    if (st >= 2) VT.circle(ctx, qx, qy, r2 / 2, C.green, 3, 'rgba(52,211,153,0.18)');
    VT.dot(ctx, xx, xy, 5.5, C.pink); VT.text(ctx, 'x', xx + 10, xy - 10, '#fbcfe8', 'left', '700 14px system-ui');
    if (st >= 2) VT.pill(ctx, w / 2, h - 16, 'x ∈ B(q, 1/n) ⊆ B(x, 2/n) ⊆ U', 'rgba(15,23,42,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'dots: countable dense set D');
  }
});

// ---------------------------------------------------------------- 5.8
registerProofAnim({
  lid: '5.3', bnum: '5.8', modNum: 5, tag: 'Counterexample 5.8',
  title: 'The Sorgenfrey Line: Half-Open Intervals Change Everything',
  proofCue: "Basic open sets are $[a,b)$, solid on the left and open on the right. Watch the right-hand sequence $1/n$ converge to $0$ while the left-hand sequence $-1/n$ never enters $[0,\\varepsilon)$. In the last step each point $x$ needs its own basis element starting exactly at $x$.",
  steps: [
    S('Half-open basis', "$\\mathbb{R}_\\ell$ has basis $\\{[a,b): a&lt;b\\}$. It is finer than the usual topology, and $[a,b)$ is clopen."),
    S('Convergence from the right only', "$1/n\\to 0$ in $\\mathbb{R}_\\ell$, but $-1/n\\not\\to 0$, because the open set $[0,1)$ contains no $-1/n$."),
    S('Separable, not second countable', "$\\mathbb{Q}$ is dense. But if $\\mathcal B$ is any basis, each $x$ has some $B_x\\in\\mathcal B$ with $x\\in B_x\\subseteq[x,x+1)$, so $\\min B_x=x$; the map $x\\mapsto B_x$ is injective, and $\\mathcal B$ is uncountable.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const y = h * 0.5, L = 40, Rr = w - 40, X = v => L + (v + 1.2) / 2.4 * (Rr - L);
    VT.line(ctx, L, y, Rr, y, 'rgba(148,163,184,0.5)', 1.6);
    VT.text(ctx, '0', X(0), y + 22, C.slate, 'center', '700 12px system-ui');
    if (st <= 1) {
      const e = 0.55 - 0.35 * (st === 1 ? VT.local(u, 1, 3) : 0);
      VT.line(ctx, X(0), y - 16, X(e), y - 16, C.green, 6, null, 14);
      VT.dot(ctx, X(0), y - 16, 5, C.green, null); VT.openDot(ctx, X(e), y - 16, 5, C.green);
      VT.text(ctx, '[0, ε)', X(e / 2), y - 34, C.mint, 'center', '700 13px system-ui');
    }
    if (st >= 1 && st < 2) {
      const N = 2 + Math.floor(VT.local(u, 1, 3) * 22);
      for (let n = 1; n <= N; n++) {
        VT.dot(ctx, X(1 / n), y, 4, C.cyan, null);
        VT.dot(ctx, X(-1 / n), y, 4, C.rose, null);
      }
      VT.pill(ctx, X(0.6), y + 50, '1/n → 0  ✓', 'rgba(6,78,59,0.9)', C.green, C.mint);
      VT.pill(ctx, X(-0.6), y + 50, '−1/n ↛ 0  ✗', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    }
    if (st >= 2) {
      const k = 14;
      for (let i = 0; i < k; i++) {
        const x = -1 + 2 * i / (k - 1) + 0.03 * Math.sin(i * 7.3);
        const yy = y - 20 - (i % 4) * 14, col = VT.hsl(180 + i * 13, 90, 62);
        VT.line(ctx, X(x), yy, X(x + 0.18), yy, col, 4, null, 10);
        VT.dot(ctx, X(x), yy, 4, col, null);
        VT.dot(ctx, X(x), y, 3, col, null);
      }
      VT.pill(ctx, w / 2, y + 54, 'x ↦ B_x with min B_x = x is injective ⇒ basis uncountable', 'rgba(15,23,42,0.9)', C.amber, C.gold);
    }
    VT.caption(ctx, w, 'Sorgenfrey line ℝ_ℓ, basis [a, b)');
  }
});

// ---------------------------------------------------------------- 6.5
registerProofAnim({
  lid: '6.2', bnum: '6.5', modNum: 6, tag: 'Theorem 6.5',
  title: 'Hausdorff ⇔ the Diagonal Is Closed',
  proofCue: "On the axes, disjoint open sets $U\\ni x$ and $V\\ni y$. In the square $X\\times X$ these become the box $U\\times V$ around $(x,y)$, and the box misses the diagonal exactly because $U\\cap V=\\varnothing$.",
  steps: [
    S('Separate two points', "$X$ is Hausdorff if distinct $x,y$ have disjoint open neighbourhoods $U\\ni x$, $V\\ni y$."),
    S('Pass to the square', "$(x,y)\\notin\\Delta=\\{(z,z)\\}$, and $U\\times V$ is a basic open set around $(x,y)$. Moreover $(U\\times V)\\cap\\Delta=\\varnothing\\iff U\\cap V=\\varnothing$."),
    S('Diagonal closed', "So $X$ is Hausdorff iff every point off $\\Delta$ has a box missing $\\Delta$, that is, iff $\\Delta$ is closed in $X\\times X$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const s = Math.min(w * 0.5, h - 70), x0 = w * 0.32 - s / 2 + 40, y0 = 40;
    ctx.save(); ctx.strokeStyle = 'rgba(148,163,184,0.5)'; ctx.strokeRect(x0, y0, s, s); ctx.restore();
    VT.line(ctx, x0, y0 + s, x0 + s, y0, C.pink, 3, null, 14);
    VT.text(ctx, 'Δ', x0 + s - 16, y0 + 18, C.pink, 'center', '700 15px system-ui');
    const xv = 0.72, yv = 0.28, ux = 0.12 * (st >= 1 ? 1 : 1), vy = 0.12;
    const X = v => x0 + v * s, Y = v => y0 + s - v * s;
    // U on horizontal axis, V on vertical axis
    VT.line(ctx, X(xv - ux), y0 + s + 14, X(xv + ux), y0 + s + 14, C.cyan, 6, null, 12);
    VT.text(ctx, 'U ∋ x', X(xv), y0 + s + 30, C.cyan, 'center', '700 12px system-ui');
    VT.line(ctx, x0 - 14, Y(yv - vy), x0 - 14, Y(yv + vy), C.amber, 6, null, 12);
    VT.text(ctx, 'V ∋ y', x0 - 22, Y(yv), C.amber, 'right', '700 12px system-ui');
    if (st >= 1) {
      const t = st === 1 ? VT.local(u, 1, 3) : 1;
      ctx.save(); ctx.fillStyle = `rgba(52,211,153,${0.25 * t})`; ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.shadowColor = C.green; ctx.shadowBlur = 14 * t;
      ctx.fillRect(X(xv - ux), Y(yv + vy), 2 * ux * s, 2 * vy * s); ctx.strokeRect(X(xv - ux), Y(yv + vy), 2 * ux * s, 2 * vy * s); ctx.restore();
      VT.text(ctx, 'U × V', X(xv), Y(yv + vy) - 12, C.mint, 'center', '700 12px system-ui');
    }
    VT.dot(ctx, X(xv), Y(yv), 6, C.amber); VT.text(ctx, '(x,y)', X(xv) + 10, Y(yv) + 14, C.gold, 'left', '700 12px system-ui');
    const px = w * 0.78;
    VT.text(ctx, 'X', px, 50, C.slate, 'center', '700 13px system-ui');
    VT.line(ctx, px - 110, 80, px + 110, 80, 'rgba(148,163,184,0.5)', 1.4);
    VT.line(ctx, px + 110 * (2 * xv - 1) - 26, 80, px + 110 * (2 * xv - 1) + 26, 80, C.cyan, 6, null, 10);
    VT.line(ctx, px + 110 * (2 * yv - 1) - 26, 80, px + 110 * (2 * yv - 1) + 26, 80, C.amber, 6, null, 10);
    VT.dot(ctx, px + 110 * (2 * xv - 1), 80, 4, C.cyan); VT.dot(ctx, px + 110 * (2 * yv - 1), 80, 4, C.amber);
    VT.text(ctx, 'U ∩ V = ∅', px, 108, C.ink, 'center', '700 13px system-ui');
    if (st >= 2) VT.pill(ctx, px, h * 0.62, 'every (x,y) ∉ Δ has a box missing Δ', 'rgba(15,23,42,0.9)', C.green, C.mint);
    if (st >= 2) VT.pill(ctx, px, h * 0.62 + 32, '⇔  Δ closed in X × X', 'rgba(15,23,42,0.9)', C.pink, '#fbcfe8');
    VT.caption(ctx, w, 'T₂ three ways');
  }
});

// ---------------------------------------------------------------- 6.10
registerProofAnim({
  lid: '6.3', bnum: '6.10', modNum: 6, tag: 'Counterexample 6.10',
  title: 'ℝ_K: Hausdorff but Not Regular',
  proofCue: "$K=\\{1/n\\}$ is closed in $\\mathbb{R}_K$ and $0\\notin K$. Any open $V\\supseteq K$ must contain a small interval around each $1/n$ (pink), while any open $U\\ni 0$ contains some $(-\\varepsilon,\\varepsilon)\\setminus K$ (green). For large $n$ the pink and green sets overlap.",
  steps: [
    S('The K-topology', "Generate $\\mathbb{R}_K$ by the open intervals together with the sets $(a,b)\\setminus K$, where $K=\\{1/n:n\\ge1\\}$. It is finer than the usual topology, hence Hausdorff, and $K$ is closed."),
    S('Try to separate 0 from K', "Any open $U\\ni 0$ contains a basic set $(-\\varepsilon,\\varepsilon)\\setminus K$. Any open $V\\supseteq K$ contains an interval $(1/n-\\delta_n,1/n+\\delta_n)$ for each $n$."),
    S('They always meet', "Choose $n$ with $1/n&lt;\\varepsilon$. The interval around $1/n$ contains points not in $K$ lying in $(-\\varepsilon,\\varepsilon)$, so $U\\cap V\\neq\\varnothing$. Hence $\\mathbb{R}_K$ is not regular.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const y = h * 0.52, L = 40, Rr = w - 40, X = v => L + (v + 0.25) / 1.4 * (Rr - L);
    VT.line(ctx, L, y, Rr, y, 'rgba(148,163,184,0.5)', 1.6);
    VT.dot(ctx, X(0), y, 6, C.green); VT.text(ctx, '0', X(0), y + 22, C.mint, 'center', '700 13px system-ui');
    for (let n = 1; n <= 40; n++) VT.dot(ctx, X(1 / n), y, n < 6 ? 4.5 : 3, C.pink, null);
    for (let n = 1; n <= 4; n++) VT.text(ctx, n === 1 ? '1' : `1/${n}`, X(1 / n), y + 22, '#fbcfe8', 'center', '600 11px system-ui');
    if (st >= 1) {
      const eps = 0.24;
      ctx.save(); ctx.fillStyle = 'rgba(52,211,153,0.18)'; ctx.fillRect(X(-eps), y - 40, X(eps) - X(-eps), 26); ctx.restore();
      VT.text(ctx, 'U ⊇ (−ε, ε) ∖ K', X(-0.02), y - 52, C.mint, 'center', '700 12px system-ui');
      for (let n = 1; n <= 30; n++) {
        const d = 0.25 / (n * (n + 1));
        ctx.save(); ctx.fillStyle = 'rgba(244,114,182,0.28)'; ctx.shadowColor = C.pink; ctx.shadowBlur = 6;
        ctx.fillRect(X(1 / n - d), y + 34, Math.max(1.5, X(1 / n + d) - X(1 / n - d)), 18); ctx.restore();
      }
      VT.text(ctx, 'V ⊇ ⋃ (1/n − δₙ, 1/n + δₙ)', X(0.6), y + 68, '#fbcfe8', 'center', '700 12px system-ui');
    }
    if (st >= 2) {
      const n = 6, xx = X(1 / n);
      const zoom = VT.local(u, 2, 3);
      VT.circle(ctx, xx, y, 18 + 10 * zoom, C.amber, 2.4, null, null, 16);
      VT.pill(ctx, xx + 120, y - 90, 'near 1/n (n large): U ∩ V ≠ ∅', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    }
    VT.caption(ctx, w, 'K = {1/n} is closed in ℝ_K, yet cannot be separated from 0');
  }
});

// ---------------------------------------------------------------- 6.16
registerProofAnim({
  lid: '6.6', bnum: '6.16', modNum: 6, tag: 'Theorem 6.16',
  title: 'Tietze Extension: Successive One-Third Corrections',
  proofCue: "On the closed set $A$ (the shaded intervals) we know $f$. Each round applies Urysohn's lemma to produce a correction $g_n$ with $|g_n|\\le\\frac13(\\frac23)^{n-1}$, and the error on $A$ drops by a factor $\\frac23$. The partial sums settle down uniformly to a continuous extension $F$.",
  steps: [
    S('Data on a closed set', "Let $X$ be normal, $A\\subseteq X$ closed, $f\\colon A\\to[-1,1]$ continuous. Here $X=[0,1]$, $A=[0,0.3]\\cup[0.7,1]$."),
    S('One Urysohn step', "Apply Urysohn to the disjoint closed sets $\\{f\\le-\\tfrac13\\}$ and $\\{f\\ge\\tfrac13\\}$ to obtain $g_1\\colon X\\to[-\\tfrac13,\\tfrac13]$ with $|f-g_1|\\le\\tfrac23$ on $A$. Repeat with $f-g_1$, scaled by $\\tfrac23$."),
    S('Uniform limit', "The partial sums $s_n=g_1+\\dots+g_n$ satisfy $|f-s_n|\\le(\\tfrac23)^n$ on $A$ and converge uniformly (Weierstrass M-test). The limit $F$ is continuous (Theorem 10.2) and $F|_A=f$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(56, 40, w - 90, h - 80, 0, 1, -1.15, 1.15);
    ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.10)';
    ctx.fillRect(B.X(0), B.y, B.X(0.3) - B.X(0), B.h); ctx.fillRect(B.X(0.7), B.y, B.X(1) - B.X(0.7), B.h); ctx.restore();
    VT.axes(ctx, B);
    VT.text(ctx, 'A', B.X(0.15), B.y + 12, C.sky, 'center', '700 14px system-ui');
    VT.text(ctx, 'A', B.X(0.85), B.y + 12, C.sky, 'center', '700 14px system-ui');
    const F = x => 0.85 * Math.sin(2 * Math.PI * x + 0.3);
    VT.plot(ctx, B, F, 0, 0.3, C.amber, 5, 80, 18); VT.plot(ctx, B, F, 0.7, 1, C.amber, 5, 80, 18);
    VT.text(ctx, 'f on A', B.X(0.05), B.Y(F(0.05)) - 18, C.gold, 'left', '700 12px system-ui');
    const N = st === 0 ? 0 : (st === 1 ? 1 + Math.floor(VT.local(u, 1, 3) * 2) : 3 + Math.floor(VT.local(u, 2, 3) * 6));
    for (let n = 1; n <= N; n++) {
      const r = Math.pow(2 / 3, n);
      const sn = x => F(x) * (1 - r) + r * 0.15 * Math.sin(9 * x + n);
      VT.plot(ctx, B, sn, 0, 1, VT.hsl(160 + n * 18, 90, 62, n === N ? 1 : 0.35), n === N ? 2.6 : 1.2, 200, n === N ? 12 : 0);
    }
    if (N > 0) {
      const r = Math.pow(2 / 3, N);
      VT.pill(ctx, B.X(0.5), B.Y(0.95), `n = ${N}:  |f − sₙ| ≤ (2/3)ⁿ = ${r.toFixed(3)} on A`, 'rgba(15,23,42,0.9)', C.green, C.mint);
    }
    VT.caption(ctx, w, 'partial sums sₙ = g₁ + … + gₙ  (shape illustrative)');
  }
});

// ---------------------------------------------------------------- 6.25
registerProofAnim({
  lid: '6.9', bnum: '6.25', modNum: 6, tag: 'Counterexample 6.25',
  title: 'The Niemytzki Plane: Tangent Discs on the Boundary Line',
  proofCue: "A neighbourhood of a point $p$ on the $x$-axis is $\\{p\\}$ together with an open disc tangent at $p$. Each disc touches the axis only at its own point, so the axis is closed and discrete, yet uncountable, while the rational points above the axis are a countable dense set.",
  steps: [
    S('The topology', "On $\\{y\\ge 0\\}$: points with $y&gt;0$ have their usual disc neighbourhoods; a point $p=(x,0)$ has neighbourhoods $\\{p\\}\\cup D$, where $D$ is an open disc in $\\{y&gt;0\\}$ tangent to the axis at $p$."),
    S('Axis closed and discrete', "Each tangent disc meets the axis only at $p$, so every subset of the axis $L$ is closed, and $L$ is a closed discrete subspace of size $\\mathfrak c$."),
    S('Not normal', "$\\mathbb{Q}\\times(\\mathbb{Q}\\cap(0,\\infty))$ is countable and dense. By Jones' lemma (Lemma 6.27), a separable normal space has no closed discrete subset of size $\\mathfrak c$. So the plane is Tychonoff but not normal.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const y0 = h * 0.8;
    VT.line(ctx, 20, y0, w - 20, y0, C.pink, 2.6, null, 12);
    VT.text(ctx, 'L = x-axis', w - 24, y0 + 18, '#fbcfe8', 'right', '700 12px system-ui');
    const n = st === 0 ? 3 : 11;
    for (let i = 0; i < n; i++) {
      const x = w * (0.1 + 0.8 * (n === 1 ? 0.5 : i / (n - 1)));
      const r = 26 + 22 * Math.abs(Math.sin(i * 1.7)) * (st === 0 ? 1 : 0.8);
      const grow = st === 0 ? VT.local(u, 0, 3) : 1;
      VT.circle(ctx, x, y0 - r * grow, r * grow, VT.hsl(180 + i * 15, 90, 62), 2, 'rgba(56,189,248,0.08)');
      VT.dot(ctx, x, y0, 5, C.amber);
    }
    if (st >= 2) {
      for (let i = 0; i < 90; i++) {
        const x = 24 + ((i * 53) % 97) / 97 * (w - 48), y = 40 + ((i * 31) % 89) / 89 * (y0 - 60);
        VT.dot(ctx, x, y, 1.8, 'rgba(110,231,183,0.85)', null);
      }
      VT.pill(ctx, w / 2, 40, 'countable dense set  +  closed discrete set of size 𝔠  ⇒  not normal', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    }
    VT.caption(ctx, w, st >= 2 ? '' : 'tangent-disc neighbourhoods of boundary points');
  }
});
})();

// ============================================================================
// New proof animations — Modules 7 to 12
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// ---------------------------------------------------------------- 7.8
registerProofAnim({
  lid: '7.3', bnum: '7.8', modNum: 7, tag: 'Theorem 7.8',
  title: 'Compact → Hausdorff: a Continuous Bijection Is a Homeomorphism',
  proofCue: "A closed set $F$ in the compact domain is compact (cyan). Its image $f(F)$ is compact (pink), and compact subsets of a Hausdorff space are closed, so $f(F)$ is closed. Closed sets go to closed sets: $f^{-1}$ is continuous.",
  steps: [
    S('Start with a closed set', "Let $f\\colon X\\to Y$ be a continuous bijection, $X$ compact, $Y$ Hausdorff, and $F\\subseteq X$ closed."),
    S('Compact images', "$F$ is a closed subset of a compact space, hence compact. Continuous images of compact sets are compact, so $f(F)$ is compact."),
    S('Closed in Hausdorff', "Compact subsets of a Hausdorff space are closed, so $f(F)$ is closed. Thus $f$ is a closed map, and $(f^{-1})^{-1}(F)=f(F)$ is closed: $f^{-1}$ is continuous.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const lx = w * 0.25, rx = w * 0.75, cy = h * 0.55;
    VT.circle(ctx, lx, cy, 85, C.sky, 2, 'rgba(56,189,248,0.07)');
    VT.circle(ctx, rx, cy, 85, C.violet, 2, 'rgba(167,139,250,0.07)');
    VT.text(ctx, 'X (compact)', lx, cy - 105, C.sky, 'center', '700 13px system-ui');
    VT.text(ctx, 'Y (Hausdorff)', rx, cy - 105, C.violet, 'center', '700 13px system-ui');
    VT.circle(ctx, lx - 10, cy + 8, 38, C.cyan, 3, 'rgba(34,211,238,0.22)');
    VT.text(ctx, 'F', lx - 10, cy + 8, '#a5f3fc', 'center', '800 18px system-ui');
    if (st >= 1) {
      const t = st === 1 ? VT.local(u, 1, 3) : 1;
      VT.arrow(ctx, lx + 34, cy, VT.lerp(lx + 34, rx - 52, t), cy, C.ink, 2.4);
      VT.text(ctx, 'f', w * 0.5, cy - 14, C.ink, 'center', '700 14px system-ui');
      ctx.save(); ctx.globalAlpha = t;
      VT.circle(ctx, rx + 8, cy - 4, 36, C.pink, 3, 'rgba(244,114,182,0.22)');
      VT.text(ctx, 'f(F)', rx + 8, cy - 4, '#fbcfe8', 'center', '800 17px system-ui'); ctx.restore();
    }
    if (st >= 2) {
      VT.pill(ctx, rx, h - 38, 'compact ⊆ Hausdorff ⇒ f(F) closed', 'rgba(6,78,59,0.9)', C.green, C.mint);
      VT.pill(ctx, lx, h - 38, 'closed ⊆ compact ⇒ F compact', 'rgba(15,23,42,0.9)', C.cyan, '#a5f3fc');
    }
    VT.caption(ctx, w, 'f closed ⇒ f⁻¹ continuous');
  }
});

// ---------------------------------------------------------------- 7.18
registerProofAnim({
  lid: '7.6', bnum: '7.18', modNum: 7, tag: 'Theorem 7.18',
  title: 'Extreme Value Theorem: the Image Is a Compact Interval',
  proofCue: "The image $f([a,b])$ projects onto the vertical axis (right). It is compact and connected, so it is a closed interval $[m,M]$; the glowing dots mark the points where $f$ attains $m$ and $M$.",
  steps: [
    S('Continuous image', "Let $f\\colon[a,b]\\to\\mathbb{R}$ be continuous. Then $f([a,b])$ is compact (Theorem 7.7) and connected (Theorem 8.7)."),
    S('A closed interval', "A compact subset of $\\mathbb{R}$ is closed and bounded; a connected one is an interval. So $f([a,b])=[m,M]$."),
    S('The extremes are attained', "$m,M\\in f([a,b])$, so there are $x_m,x_M\\in[a,b]$ with $f(x_m)=m$ and $f(x_M)=M$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(50, 40, w * 0.62, h - 80, 0, 1, -1.3, 1.5);
    VT.axes(ctx, B);
    const f = x => 0.8 * Math.sin(5 * x) + 0.45 * Math.cos(11 * x) * (1 - x) + 0.1;
    let mn = 9, mx = -9, xm = 0, xM = 0;
    for (let i = 0; i <= 600; i++) { const x = i / 600, v = f(x); if (v < mn) { mn = v; xm = x; } if (v > mx) { mx = v; xM = x; } }
    const sweep = st === 0 ? VT.local(u, 0, 3) : 1;
    const pts = []; for (let i = 0; i <= 240 * sweep; i++) { const x = i / 240; pts.push([B.X(x), B.Y(f(x))]); }
    VT.poly(ctx, pts, C.sky, 3, 14);
    const bx = B.x + B.w + 54;
    VT.line(ctx, bx, B.y, bx, B.y + B.h, 'rgba(148,163,184,0.4)', 1.5);
    if (st >= 0) {
      const lo = st === 0 ? mx : mn, hi = mx;
      let curMin = 9, curMax = -9; pts.forEach(p => { const v = -(p[1] - B.y - B.h) / B.h * (B.ymax - B.ymin) + B.ymin; curMin = Math.min(curMin, v); curMax = Math.max(curMax, v); });
      if (pts.length > 1) VT.line(ctx, bx, B.Y(curMin), bx, B.Y(curMax), C.pink, 7, null, 16);
    }
    if (st >= 1) {
      [[mx, xM, 'M', C.amber], [mn, xm, 'm', C.green]].forEach(([v, x, nm, col]) => {
        VT.line(ctx, B.X(x), B.Y(v), bx, B.Y(v), col, 1.4, [5, 4]);
        VT.dot(ctx, bx, B.Y(v), 5, col);
        VT.text(ctx, nm, bx + 14, B.Y(v), col, 'left', '800 15px system-ui');
        if (st >= 2) { VT.dot(ctx, B.X(x), B.Y(v), 7.5, col); VT.text(ctx, nm === 'M' ? 'x_M' : 'x_m', B.X(x), B.Y(v) + (nm === 'M' ? -16 : 18), col, 'center', '700 13px system-ui'); }
      });
    }
    VT.text(ctx, 'f([a,b])', bx - 14, B.y + 8, C.pink, 'right', '700 12px system-ui');
    VT.caption(ctx, w, 'compact + connected image in ℝ  ⇒  [m, M]');
  }
});

// ---------------------------------------------------------------- 7.24
registerProofAnim({
  lid: '7.8', bnum: '7.24', modNum: 7, tag: 'Theorem 7.24',
  title: "Tychonoff's Theorem via Ultrafilters in {0,1}^ℕ",
  proofCue: "Each coordinate gets a limit: the ultrafilter $\\mathcal U$ decides, for every $n$, whether the $n$-th coordinate is $0$ or $1$ on a set in $\\mathcal U$. Reading off these decisions column by column builds the limit point $x$; its neighbourhoods are cylinders, which all belong to $\\mathcal U$.",
  steps: [
    S('Ultrafilter on the product', "Let $\\mathcal U$ be an ultrafilter on $X=\\prod_n X_n$ with $X_n=\\{0,1\\}$. Compactness means every ultrafilter converges (Theorem 4.16)."),
    S('Project and converge coordinatewise', "$\\pi_n(\\mathcal U)$ is an ultrafilter on the compact space $X_n$, so it converges to some $x_n$. In the picture, each column is decided by $\\mathcal U$."),
    S('Assemble the limit', "Put $x=(x_n)$. A basic open set around $x$ is a cylinder $\\pi_{n_1}^{-1}(V_1)\\cap\\dots\\cap\\pi_{n_k}^{-1}(V_k)$; each factor lies in $\\mathcal U$, so does the finite intersection. Hence $\\mathcal U\\to x$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cols = 12, L = 80, cw = (w - L - 30) / cols;
    const dec = [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
    VT.text(ctx, 'coordinate n', L - 10, 36, C.slate, 'right', '600 11px system-ui');
    for (let n = 0; n < cols; n++) VT.text(ctx, String(n + 1), L + (n + 0.5) * cw, 36, C.slate, 'center', '600 11px system-ui');
    const decided = st === 0 ? 0 : (st === 1 ? Math.floor(VT.local(u, 1, 3) * cols) : cols);
    for (let r = 0; r < 4; r++) {
      const y = 70 + r * 34; VT.text(ctx, `a${r + 1}`, L - 10, y, C.slate, 'right', '600 12px system-ui');
      for (let n = 0; n < cols; n++) {
        const bit = ((r * 7 + n * 3 + (r ^ n)) % 3 === 0) ? (dec[n] ^ 1) : dec[n];
        const ok = bit === dec[n], d = n < decided;
        ctx.save(); ctx.fillStyle = d ? (ok ? 'rgba(52,211,153,0.35)' : 'rgba(71,85,105,0.3)') : 'rgba(30,41,59,0.6)';
        ctx.fillRect(L + n * cw + 1, y - 13, cw - 2, 26); ctx.restore();
        VT.text(ctx, String(bit), L + (n + 0.5) * cw, y, d && !ok ? C.dim : C.ink, 'center', '700 13px system-ui');
      }
    }
    const yb = 70 + 4 * 34 + 10;
    VT.text(ctx, 'limit x', L - 10, yb, C.amber, 'right', '800 13px system-ui');
    for (let n = 0; n < cols; n++) {
      const d = n < decided;
      ctx.save(); ctx.fillStyle = d ? C.amber : 'rgba(30,41,59,0.6)'; if (d) { ctx.shadowColor = C.amber; ctx.shadowBlur = 12; }
      ctx.fillRect(L + n * cw + 1, yb - 14, cw - 2, 28); ctx.restore();
      VT.text(ctx, d ? String(dec[n]) : '?', L + (n + 0.5) * cw, yb, d ? '#2a1a00' : C.dim, 'center', '800 14px system-ui');
    }
    if (st >= 2) VT.pill(ctx, w / 2, h - 18, 'all cylinders around x lie in 𝒰  ⇒  𝒰 → x', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'green cells: rows agreeing with the decision of 𝒰 in that column');
  }
});

// ---------------------------------------------------------------- 7.51
registerProofAnim({
  lid: '7.16', bnum: '7.51', modNum: 7, tag: 'Theorem 7.51',
  title: 'Brouwer: the Cantor Set Is the Binary Tree at Infinity',
  proofCue: "Each point of $C$ is an infinite left/right path in the binary tree: the left-right choices at depth $n$ become the $n$-th ternary digit $0$ or $2$. Following a path (highlighted) squeezes a nested sequence of intervals onto one point.",
  steps: [
    S('Characterisation', "Brouwer: every nonempty compact, metrizable, perfect, totally disconnected space is homeomorphic to $C$."),
    S('A path of choices', "Choosing left (L) or right (R) at each level selects $[0,\\tfrac13]$ or $[\\tfrac23,1]$, then inside it the left or right third, and so on."),
    S('Nested intervals pin a point', "The intervals have lengths $3^{-n}\\to0$ and are nested, so their intersection is one point $x=\\sum 2a_n3^{-n}$. The correspondence $\\{0,1\\}^{\\mathbb{N}}\\to C$ is a homeomorphism.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const L = 40, R = w - 40, depth = 5, dy = (h - 90) / depth;
    const path = [1, 0, 1, 1, 0];
    const lit = st === 0 ? 0 : (st === 1 ? Math.ceil(VT.local(u, 1, 3) * 5) : 5);
    let on = true, lo = 0, len = 1;
    const nodes = [{ a: 0, l: 1, on: true }];
    let level = nodes;
    for (let d = 0; d <= depth; d++) {
      const y = 50 + d * dy;
      const next = [];
      level.forEach(nd => {
        const isPath = nd.on && d <= lit;
        VT.line(ctx, L + nd.a * (R - L), y, L + (nd.a + nd.l) * (R - L), y, isPath ? C.amber : VT.hsl(195 + d * 18, 80, 60, 0.85), isPath ? 8 : 5, null, isPath ? 18 : 8);
        if (d < depth) {
          const t = nd.l / 3;
          const pa = path[d];
          next.push({ a: nd.a, l: t, on: nd.on && pa === 0 }); next.push({ a: nd.a + 2 * t, l: t, on: nd.on && pa === 1 });
          [[nd.a, 0], [nd.a + 2 * t, 1]].forEach(([ax, bit]) => {
            const same = nd.on && d < lit && path[d] === bit;
            VT.line(ctx, L + (nd.a + nd.l / 2) * (R - L), y + 4, L + (ax + t / 2) * (R - L), y + dy - 4, same ? C.amber : 'rgba(148,163,184,0.25)', same ? 2.4 : 1, null, same ? 10 : 0);
          });
        }
      });
      level = next;
      VT.text(ctx, `C${d}`, 14, y, C.slate, 'left', '700 11px system-ui');
    }
    if (st >= 2) {
      let a = 0, l = 1; path.forEach((p, i) => { l /= 3; if (p) a += 2 * l; });
      VT.dot(ctx, L + (a + l / 2) * (R - L), 50 + depth * dy, 7, C.pink);
      VT.pill(ctx, w / 2, h - 16, `path ${path.map(p => (p ? 'R' : 'L')).join('')}… ↦ ternary 0.${path.map(p => 2 * p).join('')}…`, 'rgba(15,23,42,0.9)', C.pink, '#fbcfe8');
    }
    VT.caption(ctx, w, 'C ≅ {0,1}^ℕ');
  }
});

// ---------------------------------------------------------------- 8.7
registerProofAnim({
  lid: '8.2', bnum: '8.7', modNum: 8, tag: 'Theorem 8.7',
  title: 'Continuous Images of Connected Sets Are Connected',
  proofCue: "Suppose the image split into two disjoint open pieces (pink and cyan on the right). Pulling them back along $f$ splits the connected domain into two disjoint open pieces — which is impossible, so the image cannot be split.",
  steps: [
    S('Assume a separation of the image', "Let $f\\colon X\\to Y$ be continuous, $X$ connected, and suppose $f(X)=U\\cup V$ with $U,V$ disjoint, nonempty and open in $f(X)$."),
    S('Pull the pieces back', "$f^{-1}(U)$ and $f^{-1}(V)$ are open in $X$ (continuity), disjoint, and nonempty since $f$ maps onto $f(X)$."),
    S('Contradiction', "Then $X=f^{-1}(U)\\cup f^{-1}(V)$ is a separation of $X$, contradicting connectedness. So $f(X)$ is connected.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const lx = w * 0.25, rx = w * 0.75, cy = h * 0.55;
    ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.10)'; ctx.strokeStyle = C.sky; ctx.lineWidth = 2.4; ctx.shadowColor = C.sky; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(lx, cy, 90, 66, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    VT.text(ctx, 'X connected', lx, cy - 86, C.sky, 'center', '700 13px system-ui');
    ctx.save(); ctx.strokeStyle = C.violet; ctx.lineWidth = 2.4; ctx.shadowColor = C.violet; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(rx, cy, 90, 66, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    VT.text(ctx, 'f(X)', rx, cy - 86, C.violet, 'center', '700 13px system-ui');
    VT.arrow(ctx, lx + 98, cy, rx - 98, cy, C.ink, 2.2);
    VT.text(ctx, 'f', w * 0.5, cy - 14, C.ink, 'center', '700 14px system-ui');
    const cut = rx + (st === 0 ? 0 : 0);
    ctx.save(); ctx.beginPath(); ctx.ellipse(rx, cy, 89, 65, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(34,211,238,0.22)'; ctx.fillRect(rx - 100, cy - 80, 100 - 4, 160);
    ctx.fillStyle = 'rgba(244,114,182,0.22)'; ctx.fillRect(rx + 4, cy - 80, 100, 160); ctx.restore();
    VT.text(ctx, 'U', rx - 45, cy, C.cyan, 'center', '800 18px system-ui'); VT.text(ctx, 'V', rx + 45, cy, C.pink, 'center', '800 18px system-ui');
    VT.line(ctx, rx, cy - 62, rx, cy + 62, C.red, 2, [4, 4]);
    if (st >= 1) {
      const t = VT.local(u, 1, 3);
      ctx.save(); ctx.beginPath(); ctx.ellipse(lx, cy, 89, 65, 0, 0, Math.PI * 2); ctx.clip();
      ctx.globalAlpha = Math.max(0.0, t);
      ctx.fillStyle = 'rgba(34,211,238,0.3)'; ctx.fillRect(lx - 100, cy - 80, 100 - 4, 160);
      ctx.fillStyle = 'rgba(244,114,182,0.3)'; ctx.fillRect(lx + 4, cy - 80, 100, 160); ctx.restore();
      VT.line(ctx, lx, cy - 62, lx, cy + 62, C.red, 2, [4, 4]);
      VT.text(ctx, 'f⁻¹(U)', lx - 45, cy, C.cyan, 'center', '700 13px system-ui'); VT.text(ctx, 'f⁻¹(V)', lx + 45, cy, C.pink, 'center', '700 13px system-ui');
    }
    if (st >= 2) VT.pill(ctx, lx, h - 22, 'a separation of X: impossible!', 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    VT.caption(ctx, w, 'preimages of open sets are open');
  }
});

// ---------------------------------------------------------------- 8.29
registerProofAnim({
  lid: '8.8', bnum: '8.29', modNum: 8, tag: 'Theorem 8.29',
  title: 'Fixed Points on [0,1]: the Graph Must Cross the Diagonal',
  proofCue: "The function $g(x)=f(x)-x$ is positive at $0$ and non-positive at $1$. Slide the cursor $x$ along the interval and read $g$ at the bottom: it changes sign, and the intermediate value theorem forces a zero, i.e. a point where the graph meets $y=x$.",
  steps: [
    S('A self-map of [0,1]', "Let $f\\colon[0,1]\\to[0,1]$ be continuous. If $f(0)=0$ or $f(1)=1$ we are done, so assume $f(0)&gt;0$ and $f(1)&lt;1$."),
    S('The difference g', "Put $g(x)=f(x)-x$. Then $g(0)=f(0)&gt;0$ and $g(1)=f(1)-1&lt;0$, and $g$ is continuous."),
    S('Intermediate value', "By the intermediate value theorem (Corollary 8.8) there is $x^*\\in(0,1)$ with $g(x^*)=0$, that is, $f(x^*)=x^*$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const s = Math.min(h - 70, w * 0.42), B = VT.box(60, 36, s, s, 0, 1, 0, 1);
    VT.axes(ctx, B);
    const f = x => 0.12 + 0.76 * x + 0.35 * Math.sin(5 * x) * x * (1 - x) * 2 - 0.0;
    const g = x => f(x) - x;
    let xs = 0; for (let i = 0; i <= 1000; i++) { const x = i / 1000; if (g(x) * g(Math.min(1, x + 0.001)) <= 0 && g(x) > 0) { xs = x; break; } }
    VT.plot(ctx, B, x => x, 0, 1, 'rgba(148,163,184,0.8)', 1.5, 2, 0);
    VT.plot(ctx, B, f, 0, 1, C.cyan, 3.2);
    VT.text(ctx, 'y = x', B.X(0.95), B.Y(0.98) - 12, C.slate, 'right', '600 12px system-ui');
    VT.text(ctx, 'y = f(x)', B.X(0.05), B.Y(f(0.05)) - 14, C.cyan, 'left', '700 12px system-ui');
    const cur = st === 0 ? 0 : (st === 1 ? VT.local(u, 1, 3) : VT.lerp(0, xs, 1) * 0 + xs + (1 - VT.local(u, 2, 3)) * 0);
    const x = st === 0 ? 0 : (st === 1 ? VT.local(u, 1, 3) : xs);
    VT.dot(ctx, B.X(x), B.Y(f(x)), 6, C.amber);
    VT.line(ctx, B.X(x), B.Y(x), B.X(x), B.Y(f(x)), C.pink, 2.4, null, 10);
    // g panel
    const G = VT.box(B.x + B.w + 60, 36 + s * 0.2, w - B.x - B.w - 90, s * 0.6, 0, 1, -0.5, 0.5);
    VT.axes(ctx, G);
    VT.text(ctx, 'g(x) = f(x) − x', G.x + G.w / 2, G.y - 14, C.pink, 'center', '700 12px system-ui');
    VT.plot(ctx, G, g, 0, 1, C.pink, 2.6);
    VT.dot(ctx, G.X(x), G.Y(g(x)), 5.5, C.amber);
    if (st >= 2) {
      VT.dot(ctx, B.X(xs), B.Y(xs), 8, C.green); VT.dot(ctx, G.X(xs), G.Y(0), 7, C.green);
      VT.text(ctx, 'x*', B.X(xs) + 12, B.Y(xs) + 16, C.mint, 'left', '800 14px system-ui');
    }
    VT.caption(ctx, w, 'g(0) > 0, g(1) < 0  ⇒  g(x*) = 0');
  }
});

// ---------------------------------------------------------------- 8.38
registerProofAnim({
  lid: '8.12', bnum: '8.38', modNum: 8, tag: 'Theorem 8.38',
  title: 'Brouwer Fixed-Point Theorem in the Plane: the Vector Field Must Vanish',
  proofCue: "The arrows show $f(x)-x$ on the disc. On the boundary circle they point inward, so the field has index $+1$ there and the winding number of the boundary vector is $1$. If the field never vanished, shrinking the loop to a point would force that winding number to be $0$: contradiction.",
  steps: [
    S('The displacement field', "Let $f\\colon D^2\\to D^2$ be continuous and $v(x)=f(x)-x$. A fixed point is exactly a zero of $v$."),
    S('Boundary points inward', "For $|x|=1$, $\\langle v(x),x\\rangle=\\langle f(x),x\\rangle-1\\le0$, so $v$ never points outward and its boundary winding number equals $1$."),
    S('No zero is impossible', "If $v\\neq0$ everywhere, $v/|v|\\colon D^2\\to S^1$ extends the boundary map over the disc, and the boundary loop is null-homotopic: winding number $0\\neq1$. Hence $v$ has a zero.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.42, cy = h * 0.54, R = Math.min(105, h * 0.36);
    const A = [[0.6, 0.2], [-0.15, 0.55]], c = [0.1, -0.05];
    const fx = (x, y) => [A[0][0] * x + A[0][1] * y + c[0], A[1][0] * x + A[1][1] * y + c[1]];
    VT.circle(ctx, cx, cy, R, C.sky, 2.6, 'rgba(56,189,248,0.07)');
    // fixed point: solve (A - I)p = -c
    const a = A[0][0] - 1, bb = A[0][1], cc = A[1][0], d = A[1][1] - 1, det = a * d - bb * cc;
    const px = (-c[0] * d + c[1] * bb) / det, py = (-a * c[1] + cc * c[0]) / det;
    const grid = 9;
    for (let i = -grid; i <= grid; i++) for (let j = -grid; j <= grid; j++) {
      const x = i / grid * 0.93, y = j / grid * 0.93; if (x * x + y * y > 0.93) continue;
      const [fxv, fyv] = fx(x, y), vx = fxv - x, vy = fyv - y, m = Math.hypot(vx, vy) || 1;
      const L = Math.min(20, 8 + 60 * m) , onB = x * x + y * y > 0.62;
      const col = st >= 1 && onB ? C.amber : VT.hsl(195 + m * 200, 90, 62, st >= 1 && !onB ? 0.45 : 0.9);
      VT.arrow(ctx, cx + x * R, cy - y * R, cx + x * R + L * vx / m, cy - y * R - L * vy / m, col, 1.6);
    }
    if (st >= 1) {
      const t = VT.local(u, 1, 3), n = 80;
      const pts = []; for (let i = 0; i <= n * Math.max(0.02, t); i++) { const a = i / n * 2 * Math.PI; pts.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); }
      VT.poly(ctx, pts, C.amber, 3.4, 16);
    }
    if (st >= 2) {
      VT.dot(ctx, cx + px * R, cy - py * R, 8, C.green);
      VT.text(ctx, 'v = 0  (fixed point)', cx + px * R + 14, cy - py * R + 18, C.mint, 'left', '700 12px system-ui');
    }
    VT.pill(ctx, w * 0.84, h * 0.34, 'boundary: ⟨v,x⟩ ≤ 0', 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.pill(ctx, w * 0.84, h * 0.5, 'winding number = 1', 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    VT.caption(ctx, w, 'v(x) = f(x) − x for an illustrative affine f');
  }
});

// ---------------------------------------------------------------- 9.16
registerProofAnim({
  lid: '9.6', bnum: '9.16', modNum: 9, tag: 'Theorem 9.16',
  title: 'Irrationals ≅ Baire Space: Continued Fractions as Infinite Paths',
  proofCue: "Each irrational in $(0,1)$ has a unique infinite continued fraction $[0;a_1,a_2,\\dots]$ with $a_i\\in\\mathbb{N}$. Choosing $a_1$ picks a vertical slab of the unit interval, $a_2$ a thinner slab inside it, and so on. The point where the slabs shrink to is the irrational.",
  steps: [
    S('Continued fractions', "Every irrational $x\\in(0,1)$ equals $\\cfrac{1}{a_1+\\cfrac{1}{a_2+\\cdots}}$ for a unique sequence $a\\in\\mathbb{N}^{\\mathbb{N}}$ (with $\\mathbb{N}=\\{1,2,\\dots\\}$)."),
    S('Cylinders are intervals', "Fixing $a_1,\\dots,a_k$ restricts $x$ to an interval whose endpoints are consecutive convergents $p_k/q_k$, $(p_k+p_{k-1})/(q_k+q_{k-1})$; its length is at most $q_k^{-2}$."),
    S('A homeomorphism', "Cylinders in $\\mathbb{N}^{\\mathbb{N}}$ shrink to points as $k\\to\\infty$, so the map $a\\mapsto x$ is a homeomorphism from $\\mathbb{N}^{\\mathbb{N}}$ onto the irrationals in $(0,1)$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const L = 40, R = w - 40, X = v => L + v * (R - L);
    const seq = [2, 1, 3, 1, 5];
    const depth = st === 0 ? 1 : (st === 1 ? 1 + Math.ceil(VT.local(u, 1, 3) * 3) : 5);
    let lo = 0, hi = 1;
    // interval for prefix a1..ak: between [0;a1..ak] and [0;a1..ak+1]
    const cf = (arr) => { let v = 0; for (let i = arr.length - 1; i >= 0; i--) v = 1 / (arr[i] + v); return v; };
    for (let k = 1; k <= depth; k++) {
      const y = 46 + (k - 1) * 46;
      VT.text(ctx, `a${k}`, 14, y, C.slate, 'left', '700 12px system-ui');
      const pre = seq.slice(0, k - 1);
      for (let a = 1; a <= 9; a++) {
        const p1 = cf([...pre, a]), p2 = cf([...pre, a + 1]);
        const x1 = X(Math.min(p1, p2)), x2 = X(Math.max(p1, p2));
        const chosen = a === seq[k - 1];
        ctx.save(); ctx.fillStyle = chosen ? 'rgba(251,191,36,0.45)' : VT.hsl(190 + a * 20, 85, 60, 0.25);
        ctx.strokeStyle = chosen ? C.amber : 'rgba(148,163,184,0.35)'; ctx.lineWidth = chosen ? 2.2 : 1;
        if (chosen) { ctx.shadowColor = C.amber; ctx.shadowBlur = 14; }
        ctx.fillRect(x1, y - 14, Math.max(1, x2 - x1), 28); ctx.strokeRect(x1, y - 14, Math.max(1, x2 - x1), 28); ctx.restore();
        if (x2 - x1 > 18) VT.text(ctx, String(a), (x1 + x2) / 2, y, chosen ? C.gold : C.slate, 'center', '700 11px system-ui');
      }
    }
    const val = cf(seq);
    if (st >= 2) {
      VT.line(ctx, X(val), 30, X(val), 46 + 5 * 46, C.pink, 1.6, [4, 4], 10);
      VT.dot(ctx, X(val), 46 + 4 * 46, 6, C.pink);
      VT.pill(ctx, w / 2, h - 14, `[0; ${seq.join(', ')}, …] ≈ ${val.toFixed(5)}`, 'rgba(15,23,42,0.9)', C.pink, '#fbcfe8');
    }
    VT.caption(ctx, w, 'unit interval split by a₁, then a₂, …');
  }
});

// ---------------------------------------------------------------- 10.4
registerProofAnim({
  lid: '10.1', bnum: '10.4', modNum: 10, tag: 'Theorem 10.4',
  title: "Dini's Theorem: Monotone Convergence on a Compact Set Is Uniform",
  proofCue: "The sets $K_n=\\{x:f(x)-f_n(x)\\ge\\varepsilon\\}$ (pink on the axis) are closed, decreasing, and have empty intersection. Watch them shrink: compactness forces some $K_N$ to be empty, which is exactly uniform closeness within $\\varepsilon$.",
  steps: [
    S('Monotone convergence', "Let $f_n\\to f$ pointwise on compact $X$, $f_n\\le f_{n+1}$, all continuous. Fix $\\varepsilon&gt;0$ and put $K_n=\\{x: f(x)-f_n(x)\\ge\\varepsilon\\}$."),
    S('Nested compact sets', "$K_n$ is closed in the compact $X$, so compact, and $K_{n+1}\\subseteq K_n$ by monotonicity. Pointwise convergence gives $\\bigcap_n K_n=\\varnothing$."),
    S('One of them is empty', "By the finite intersection property (Corollary 7.6) some $K_N=\\varnothing$, so $0\\le f-f_n&lt;\\varepsilon$ for all $n\\ge N$ and all $x$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(56, 36, w - 96, h - 90, 0, 1, 0, 1.1);
    VT.axes(ctx, B);
    const f = x => Math.sin(Math.PI * x) * 0.9 + 0.05;
    const fn = (n, x) => f(x) * (1 - Math.exp(-n * (0.28 + 1.1 * Math.sin(Math.PI * x))));
    const eps = 0.12;
    const N = Math.max(1, 1 + Math.floor((st === 0 ? 0.05 : (st === 1 ? 0.12 + VT.local(u, 1, 3) * 0.4 : 0.65 + VT.local(u, 2, 3) * 0.45)) * 10));
    VT.plot(ctx, B, f, 0, 1, 'rgba(52,211,153,0.95)', 4, 200, 18);
    const g = x => f(x) - eps;
    VT.plot(ctx, B, g, 0, 1, C.amber, 1.4, 160, 0);
    VT.text(ctx, 'f − ε', B.X(0.78), B.Y(g(0.78)) + 20, C.gold, 'left', '600 12px system-ui');
    VT.plot(ctx, B, x => fn(N, x), 0, 1, VT.hsl(190 + N * 14, 90, 62), 3, 200, 14);
    let first = -1, last = -1; const segs = []; let cur = null;
    for (let i = 0; i <= 400; i++) {
      const x = i / 400, bad = f(x) - fn(N, x) >= eps;
      if (bad && !cur) cur = [x, x]; if (bad && cur) cur[1] = x; if (!bad && cur) { segs.push(cur); cur = null; }
    }
    if (cur) segs.push(cur);
    segs.forEach(sg => VT.line(ctx, B.X(sg[0]), B.Y(0) + 14, B.X(sg[1]), B.Y(0) + 14, C.pink, 7, null, 14));
    VT.text(ctx, segs.length ? `K${N} ≠ ∅` : `K${N} = ∅  ✓`, B.X(0.5), B.Y(0) + 34, segs.length ? C.pink : C.green, 'center', '800 14px system-ui');
    VT.caption(ctx, w, `n = ${N}:  the red set K_n = { f − f_n ≥ ε } shrinks to ∅`);
  }
});

// ---------------------------------------------------------------- 10.12
registerProofAnim({
  lid: '10.4', bnum: '10.12', modNum: 10, tag: 'Theorem 10.12',
  title: 'Arzelà–Ascoli: Equicontinuity Lets a Few Samples Control Everything',
  proofCue: "The pink tube of width $\\varepsilon$ around a function shows what equicontinuity buys: at the sample points $x_1,\\dots,x_m$ (vertical lines), each function is within $\\varepsilon$ of finitely many possible value patterns, so finitely many $\\varepsilon$-balls cover the family. This is total boundedness.",
  steps: [
    S('Uniformly bounded, equicontinuous', "Let $\\mathcal F\\subseteq C([0,1])$ with $|f|\\le M$ and a common modulus: $|x-y|&lt;\\delta\\Rightarrow|f(x)-f(y)|&lt;\\varepsilon$ for all $f\\in\\mathcal F$."),
    S('Sample at a δ-net', "Choose $x_1,\\dots,x_m$ forming a $\\delta$-net of $[0,1]$. The vectors $(f(x_1),\\dots,f(x_m))\\in[-M,M]^m$ lie in a totally bounded set."),
    S('Finitely many ε-balls', "If two functions agree within $\\varepsilon$ at all $x_i$, they differ by at most $3\\varepsilon$ everywhere. So $\\mathcal F$ is totally bounded; with completeness of $C([0,1])$ its closure is compact.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(50, 36, w - 90, h - 76, 0, 1, -1.25, 1.25);
    VT.axes(ctx, B);
    const fam = [0, 1, 2, 3, 4, 5].map(k => x => 0.8 * Math.sin(2.2 * x + k * 1.05) + 0.2 * Math.cos(3.3 * x + k));
    fam.forEach((f, i) => VT.plot(ctx, B, f, 0, 1, VT.hsl(190 + i * 28, 85, 62, 0.8), 2.2, 160, 8));
    const m = 6, xs = Array.from({ length: m }, (_, i) => (i + 0.5) / m);
    if (st >= 1) {
      const k = Math.ceil(VT.local(u, 1, 3) * m);
      xs.slice(0, st === 1 ? k : m).forEach(x => {
        VT.line(ctx, B.X(x), B.y, B.X(x), B.y + B.h, 'rgba(251,191,36,0.55)', 1.2, [4, 4]);
        fam.forEach((f, i) => VT.dot(ctx, B.X(x), B.Y(f(x)), 3.5, VT.hsl(190 + i * 28, 90, 66), null));
      });
    }
    if (st >= 2) {
      const f = fam[2], eps = 0.14;
      const up = [], dn = []; for (let i = 0; i <= 120; i++) { const x = i / 120; up.push([B.X(x), B.Y(f(x) + eps)]); dn.push([B.X(x), B.Y(f(x) - eps)]); }
      VT.poly(ctx, up.concat(dn.reverse()), C.pink, 1.4, 6, true, 'rgba(244,114,182,0.14)');
      VT.pill(ctx, B.X(0.5), B.y + 14, 'ε-tube: 3ε-control everywhere', 'rgba(15,23,42,0.9)', C.pink, '#fbcfe8');
    }
    VT.caption(ctx, w, 'bounded + equicontinuous  ⇒  totally bounded');
  }
});

// ---------------------------------------------------------------- 10.16
registerProofAnim({
  lid: '10.5', bnum: '10.16', modNum: 10, tag: 'Theorem 10.16',
  title: 'Weierstrass Approximation: Bernstein Polynomials Hug the Function',
  proofCue: "The thin curves are Bernstein polynomials $B_nf(x)=\\sum f(\\tfrac kn)\\binom nk x^k(1-x)^{n-k}$ for growing $n$. The pink band is the uniform error $|f-B_nf|$: it collapses as the polynomial degree increases.",
  steps: [
    S('Target function', "Take $f(x)=|x-\\tfrac12|$ on $[0,1]$: continuous but not differentiable at $\\tfrac12$."),
    S('Bernstein polynomials', "$B_nf(x)=\\sum_{k=0}^n f(k/n)\\binom nk x^k(1-x)^{n-k}$ is a polynomial of degree $n$. The binomial weights concentrate near $k/n\\approx x$."),
    S('Uniform convergence', "By uniform continuity of $f$ and Chebyshev's inequality, $\\|f-B_nf\\|_\\infty\\to0$. Polynomials are therefore dense in $(C[0,1],\\|\\cdot\\|_\\infty)$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const B = VT.box(50, 36, w - 90, h - 76, 0, 1, -0.05, 0.6);
    VT.axes(ctx, B);
    const f = x => Math.abs(x - 0.5);
    const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
    const Bn = (n, x) => { let s = 0; for (let k = 0; k <= n; k++) s += f(k / n) * binom(n, k) * Math.pow(x, k) * Math.pow(1 - x, n - k); return s; };
    VT.plot(ctx, B, f, 0, 1, C.green, 4.5, 200, 20);
    const ns = [2, 4, 8, 16, 32, 64];
    const N = st === 0 ? 0 : (st === 1 ? 1 + Math.floor(VT.local(u, 1, 3) * 3.99) : 4 + Math.floor(VT.local(u, 2, 3) * 2.99));
    for (let i = 0; i < N; i++) VT.plot(ctx, B, x => Bn(ns[i], x), 0, 1, VT.hsl(190 + i * 28, 90, 62, i === N - 1 ? 1 : 0.4), i === N - 1 ? 3 : 1.4, 120, i === N - 1 ? 14 : 0);
    if (N) {
      const n = ns[N - 1]; let err = 0; for (let i = 0; i <= 200; i++) err = Math.max(err, Math.abs(f(i / 200) - Bn(n, i / 200)));
      VT.pill(ctx, B.X(0.82), B.Y(0.5), `n = ${n}:  ‖f − Bₙf‖ = ${err.toFixed(3)}`, 'rgba(15,23,42,0.9)', C.pink, '#fbcfe8');
    }
    VT.caption(ctx, w, 'f(x) = |x − ½|  and  its Bernstein polynomials');
  }
});

// ---------------------------------------------------------------- 10.19
registerProofAnim({
  lid: '10.6', bnum: '10.19', modNum: 10, tag: 'Theorem 10.19',
  title: 'The Peano Curve: Iterates Fill the Square',
  proofCue: "Each stage replaces the path by one visiting nine sub-squares in a snake pattern. The first iterates are continuous curves that converge uniformly; the limit passes through every point of the square, so $[0,1]$ maps continuously onto $[0,1]^2$.",
  steps: [
    S('Subdivide', "Split $[0,1]^2$ into $3\\times3$ sub-squares and order them in a snake so consecutive squares share an edge; assign the parameter interval $[\\tfrac{j}{9},\\tfrac{j+1}{9}]$ to the $j$-th square."),
    S('Iterate', "Repeat inside each sub-square, rotating and reflecting so the pieces still join. The $n$-th path $\\gamma_n$ visits $9^n$ squares of side $3^{-n}$."),
    S('Uniform limit is onto', "$\\|\\gamma_{n+1}-\\gamma_n\\|_\\infty\\le\\sqrt2\\,3^{-n}$, so $\\gamma_n\\to\\gamma$ uniformly and $\\gamma$ is continuous. Every point lies in a nested sequence of closed squares hit by $\\gamma$, so $\\gamma$ is onto.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const s = Math.min(h - 56, w * 0.6), x0 = w / 2 - s / 2, y0 = 36;
    const level = st === 0 ? 1 : (st === 1 ? 2 : 3);
    // Hilbert-like space-filling snake via recursive 3x3 serpentine of "Peano" curve
    const peano = (n) => {
      if (n === 0) return [[0.5, 0.5]];
      const prev = peano(n - 1), out = [];
      const tr = (p, ix, iy, fx, fy) => [(ix + (fx ? 1 - p[0] : p[0])) / 3, (iy + (fy ? 1 - p[1] : p[1])) / 3];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const ix = i, iy = (i % 2 === 0) ? j : 2 - j;
        const fx = (iy % 2 === 1) !== false ? (iy % 2 === 1) : false;
        const fy = (ix % 2 === 1);
        const seg = prev.map(p => tr(p, ix, iy, iy % 2 === 1, ix % 2 === 1));
        out.push(...seg);
      }
      return out;
    };
    const pts = peano(level).map(p => [x0 + p[0] * s, y0 + s - p[1] * s]);
    ctx.save(); ctx.strokeStyle = 'rgba(148,163,184,0.5)'; ctx.strokeRect(x0, y0, s, s); ctx.restore();
    const grow = st === 0 ? VT.local(u, 0, 3) : (st === 1 ? VT.local(u, 1, 3) : VT.local(u, 2, 3));
    const cnt = Math.max(2, Math.floor(pts.length * Math.min(1, grow * 1.15)));
    const part = pts.slice(0, cnt);
    // rainbow along parameter
    for (let i = 1; i < part.length; i++) VT.line(ctx, part[i - 1][0], part[i - 1][1], part[i][0], part[i][1], VT.hsl(i / pts.length * 300, 95, 62), Math.max(1.2, 3.2 - level * 0.7), null, 8);
    VT.dot(ctx, part[part.length - 1][0], part[part.length - 1][1], 4, C.amber);
    VT.pill(ctx, w * 0.86, 56, `γ${level}: ${Math.pow(9, level)} squares`, 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    VT.caption(ctx, w, 'colour = parameter t ∈ [0,1]');
  }
});

// ---------------------------------------------------------------- 11.28
registerProofAnim({
  lid: '11.10', bnum: '11.28', modNum: 11, tag: 'Theorem 11.28',
  title: 'Stone Duality: Ultrafilters of a Boolean Algebra Are Points',
  proofCue: "Take the Boolean algebra of subsets of $\\{1,2,3\\}$. Each ultrafilter is a principal one at $i$. The clopen set $\\widehat a=\\{\\mathcal U: a\\in\\mathcal U\\}$ of the Stone space is drawn as the set of dots lit by $a$; unions and complements of $a$ correspond to unions and complements of the lit sets.",
  steps: [
    S('A Boolean algebra', "Let $B=\\mathcal P(\\{1,2,3\\})$ with $a\\wedge b=a\\cap b$, $\\neg a=a^c$. Its ultrafilters are the principal filters $\\mathcal U_i=\\{a: i\\in a\\}$."),
    S('Stone space', "$\\mathrm{Spec}(B)=\\{\\mathcal U_1,\\mathcal U_2,\\mathcal U_3\\}$ with basis $\\widehat a=\\{\\mathcal U: a\\in\\mathcal U\\}$. Here $\\widehat a=\\{\\mathcal U_i: i\\in a\\}$."),
    S('Isomorphism', "$a\\mapsto\\widehat a$ is a Boolean algebra isomorphism onto the clopen sets of $\\mathrm{Spec}(B)$, which is compact, Hausdorff and totally disconnected. Conversely $B\\cong\\mathrm{Clop}(\\mathrm{Spec}(B))$ recovers the algebra.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const els = [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]];
    const cols = 4, cw = (w * 0.5) / cols, x0 = 40, y0 = 56;
    const pick = st === 0 ? 0 : (1 + Math.floor(VT.ease(u) * 6.99));
    els.forEach((a, idx) => {
      const x = x0 + (idx % cols) * cw + cw / 2, y = y0 + Math.floor(idx / cols) * 70;
      const sel = idx === pick;
      ctx.save(); ctx.fillStyle = sel ? 'rgba(251,191,36,0.25)' : 'rgba(30,41,59,0.6)'; ctx.strokeStyle = sel ? C.amber : 'rgba(148,163,184,0.3)'; ctx.lineWidth = sel ? 2.4 : 1;
      if (sel) { ctx.shadowColor = C.amber; ctx.shadowBlur = 14; }
      ctx.fillRect(x - cw / 2 + 4, y - 22, cw - 8, 44); ctx.strokeRect(x - cw / 2 + 4, y - 22, cw - 8, 44); ctx.restore();
      VT.text(ctx, a.length ? `{${a.join(',')}}` : '∅', x, y, sel ? C.gold : C.ink, 'center', '700 13px system-ui');
    });
    VT.text(ctx, 'B = 𝒫({1,2,3})', x0 + cw * 2, y0 - 26, C.sky, 'center', '700 13px system-ui');
    const sx = w * 0.78, pts = [[sx - 60, h * 0.7], [sx, h * 0.3], [sx + 60, h * 0.7]];
    VT.text(ctx, 'Spec(B)', sx, 36, C.violet, 'center', '700 13px system-ui');
    const a = els[pick];
    pts.forEach((p, i) => {
      const lit = st >= 1 && a.includes(i + 1);
      VT.dot(ctx, p[0], p[1], lit ? 13 : 8, lit ? C.amber : '#475569', null);
      VT.text(ctx, `𝒰${i + 1}`, p[0], p[1] + 28, lit ? C.gold : C.slate, 'center', '700 12px system-ui');
    });
    if (st >= 1) { ctx.save(); ctx.strokeStyle = 'rgba(251,191,36,0.6)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; pts.forEach((p, i) => { if (a.includes(i + 1)) { ctx.beginPath(); ctx.arc(p[0], p[1], 22, 0, Math.PI * 2); ctx.stroke(); } }); ctx.restore(); }
    if (st >= 2) VT.pill(ctx, w / 2, h - 16, 'a ↦ â is an isomorphism B ≅ Clop(Spec B)', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'selected element a  →  clopen set â');
  }
});

// ---------------------------------------------------------------- 12.3
registerProofAnim({
  lid: '12.3', bnum: '12.3', modNum: 12, tag: 'Theorem 12.3',
  title: 'π₁(S¹) ≅ ℤ: Loops Are Classified by Winding Number',
  proofCue: "The loop winds around the circle; the green curve above it is its lift to the helix, which climbs by exactly one unit per turn. The final height is an integer. Sliding the slider deforms the loop without changing that height: homotopic loops have the same winding number.",
  steps: [
    S('Loops and the covering map', "$p\\colon\\mathbb{R}\\to S^1$, $p(t)=e^{2\\pi it}$. A loop $\\gamma\\colon[0,1]\\to S^1$ based at $1$ has a unique lift $\\tilde\\gamma$ with $\\tilde\\gamma(0)=0$ (Lemma 12.2)."),
    S('The degree', "$\\tilde\\gamma(1)\\in p^{-1}(1)=\\mathbb{Z}$. Define $\\deg\\gamma=\\tilde\\gamma(1)$, the number of times $\\gamma$ winds around $S^1$."),
    S('Homotopy invariance', "Homotopy lifting says a homotopy of loops lifts to a homotopy of lifts with fixed endpoints in $\\mathbb{Z}$, so $\\deg$ is constant on homotopy classes. $[\\gamma]\\mapsto\\deg\\gamma$ is an isomorphism $\\pi_1(S^1)\\to\\mathbb{Z}$.")
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.27, cy = h * 0.58, R = Math.min(78, h * 0.28), deg = 2;
    VT.circle(ctx, cx, cy, R, 'rgba(148,163,184,0.45)', 1.4, null, null, 0);
    const t1 = st === 0 ? VT.local(u, 0, 3) : 1;
    const loopPts = [], liftPts = [];
    const hx = w * 0.7, topY = 50, botY = h - 36, unit = (botY - topY) / 3;
    const wob = st >= 2 ? 0.25 * Math.sin(u * 20) : 0;
    for (let i = 0; i <= 300 * t1; i++) {
      const s = i / 300, a = 2 * Math.PI * deg * s;
      const r = R + 16 * Math.sin(2 * Math.PI * s * 3) * (0.6 + wob) * (s * (1 - s) * 4);
      loopPts.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]);
      liftPts.push([hx + 30 * Math.sin(a) * 0.35, botY - deg * s * unit]);
    }
    VT.poly(ctx, loopPts, VT.hsl(200 + 100 * u, 90, 64), 3.2, 14);
    VT.line(ctx, hx, topY, hx, botY, 'rgba(148,163,184,0.4)', 1.5);
    for (let k = 0; k <= 3; k++) { VT.dot(ctx, hx, botY - k * unit, 4, C.amber); VT.text(ctx, String(k), hx - 14, botY - k * unit, C.gold, 'right', '700 12px system-ui'); }
    VT.poly(ctx, liftPts, C.green, 3, 14);
    const last = liftPts[liftPts.length - 1] || [hx, botY];
    VT.dot(ctx, last[0], last[1], 6.5, C.green);
    VT.dot(ctx, cx + R, cy, 5, C.amber); VT.text(ctx, '1', cx + R + 12, cy - 10, C.gold, 'left', '700 12px system-ui');
    if (st >= 1) VT.pill(ctx, hx + 10, topY - 10, `γ̃(1) = ${deg} = deg γ`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    if (st >= 2) VT.pill(ctx, cx, h - 18, 'deform γ: the endpoint stays at 2', 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    VT.caption(ctx, w, 'left: loop in S¹  ·  right: its lift to ℝ');
  }
});
})();

// ============================================================================
// Studio Pack 1 — 18 Continuous Theorem & Concept Animations (Modules 0 to 2)
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// 1. 0.4 Contrapositive
registerProofAnim({
  lid: '0.2', bnum: '0.4', modNum: 0, tag: 'Proposition 0.4',
  title: 'Contrapositive Equivalence: P ⇒ Q  ⇔  ¬Q ⇒ ¬P',
  proofCue: 'Watch test points orbit inside and outside $P \\subseteq Q$: landing inside $P$ forces landing inside $Q$, while starting outside $Q$ ($\\lnot Q$) forces staying outside $P$ ($\\lnot P$).',
  steps: [
    S('Implication as inclusion P ⊆ Q', '$P \\Rightarrow Q$ means the truth region of $P$ sits entirely inside $Q$.'),
    S('Test contrapositive ¬Q ⇒ ¬P', 'Any point outside $Q$ ($\\lnot Q$) automatically lies outside $P$ ($\\lnot P$) — the exact same inclusion!'),
    S('Why converse Q ⇒ P fails', 'Points in $Q \\setminus P$ satisfy $Q$ without $P$, breaking the converse.')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.55;
    VT.circle(ctx, cx, cy, 98, C.sky, 2.5, 'rgba(56,189,248,0.10)', null, 12);
    VT.circle(ctx, cx - 18, cy + 6, 48, C.amber, 2.5, 'rgba(251,191,36,0.18)', null, 12);
    VT.text(ctx, 'Q', cx + 76, cy - 68, C.sky, 'center', '700 15px system-ui');
    VT.text(ctx, 'P', cx - 18, cy + 6, C.gold, 'center', '700 15px system-ui');
    const a = u * Math.PI * 4;
    const r = st === 0 ? 28 : (st === 1 ? 128 : 74);
    const px = (st === 0 ? cx - 18 : cx) + r * Math.cos(a), py = (st === 0 ? cy + 6 : cy) + r * Math.sin(a) * 0.78;
    const col = st === 0 ? C.green : (st === 1 ? C.pink : C.red);
    VT.dot(ctx, px, py, 7, col, '#fff');
    VT.pill(ctx, cx, h - 22, st === 0 ? 'x ∈ P  ⇒  x ∈ Q  (True)' : (st === 1 ? 'x ∉ Q  ⇒  x ∉ P  (Contrapositive True)' : 'x ∈ Q \\ P: Q true, P false (Converse Fails!)'), 'rgba(15,23,42,0.9)', col, C.ink);
    VT.caption(ctx, w, 'P ⊆ Q  ⇔  X \\ Q ⊆ X \\ P');
  }
});

// 2. 0.8 Russell's Paradox
registerProofAnim({
  lid: '0.3', bnum: '0.8', modNum: 0, tag: 'Theorem 0.8',
  title: "Russell's Paradox: The Impossible Oscillation R ∈ R ⇔ R ∉ R",
  proofCue: 'Watch the candidate set $R$ try to enter and exit the circle $R = \\{x : x \\notin x\\}$: being inside ejects it outside, and being outside pulls it back inside!',
  steps: [
    S('Form R = {x : x ∉ x}', 'Ordinary sets like $\\N$ satisfy $\\N \\notin \\N$, so they sit safely inside $R$.'),
    S('Test R ∈ R', 'If $R$ lies inside $R$, the rule $x \\notin x$ fails for $x=R$, immediately ejecting $R$ outside!'),
    S('Test R ∉ R', 'Once $R$ sits outside $R$, it satisfies $R \\notin R$, pulling it back inside — contradiction!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.45, cy = h * 0.54, R = 86;
    VT.circle(ctx, cx, cy, R, C.violet, 2.8, 'rgba(167,139,250,0.10)', [6, 4], 14);
    VT.text(ctx, 'R = { x : x ∉ x }', cx, cy - R - 16, C.violet, 'center', '700 14px system-ui');
    VT.dot(ctx, cx - 34, cy - 20, 5, C.cyan); VT.text(ctx, 'ℕ', cx - 34, cy - 34, C.cyan, 'center', '700 12px system-ui');
    VT.dot(ctx, cx - 26, cy + 28, 5, C.cyan); VT.text(ctx, 'ℝ', cx - 26, cy + 42, C.cyan, 'center', '700 12px system-ui');
    const osc = Math.sin(u * Math.PI * 6);
    const rx = cx + 88 + osc * 58, inside = (rx - cx) < R;
    VT.arrow(ctx, cx + 45, cy, cx + 135, cy, inside ? C.red : C.green, 2.2);
    VT.dot(ctx, rx, cy, 11, inside ? C.red : C.amber, '#fff');
    VT.text(ctx, 'R', rx, cy, '#07111e', 'center', '800 12px system-ui');
    VT.pill(ctx, w * 0.5, h - 22, inside ? 'R inside R ⇒ R ∈ R ⇒ violates rule ⇒ EJECT!' : 'R outside R ⇒ R ∉ R ⇒ satisfies rule ⇒ PULL IN!', 'rgba(15,23,42,0.9)', inside ? C.red : C.amber, C.ink);
    VT.caption(ctx, w, 'No set R can satisfy R ∈ R ⇔ R ∉ R');
  }
});

// 3. 0.11 De Morgan's Laws
registerProofAnim({
  lid: '0.4', bnum: '0.11', modNum: 0, tag: 'Theorem 0.11',
  title: "De Morgan's Law: X \\ ⋃ Aᵢ = ⋂ (X \\ Aᵢ)",
  proofCue: 'As more sets $A_1, A_2, \\dots$ appear, watch the dark exterior $X \\setminus \\bigcup A_i$ equal the exact region surviving every complement $X \\setminus A_i$.',
  steps: [
    S('Growing union ⋃ Aᵢ', 'Add sets $A_1, A_2, \\dots, A_n$ inside $X$: a point lies in $\\bigcup A_i$ iff it hits at least one $A_i$.'),
    S('Complement of the union', '$x \\notin \\bigcup A_i$ means $\\lnot(\\exists i, x \\in A_i)$, i.e. $x$ avoids EVERY $A_i$.'),
    S('Intersection of complements', 'Avoiding every $A_i$ means $x \\in X \\setminus A_i$ for all $i$, so $X \\setminus \\bigcup A_i = \\bigcap (X \\setminus A_i)$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const bx = w * 0.18, by = 46, bw = w * 0.64, bh = h - 92;
    ctx.save(); ctx.fillStyle = 'rgba(52,211,153,0.16)'; ctx.strokeStyle = C.green; ctx.lineWidth = 2;
    ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh); ctx.restore();
    const k = 1 + Math.floor(VT.ease(u) * 4.99);
    const discs = [[0.35,0.48,54],[0.5,0.42,56],[0.64,0.52,52],[0.44,0.64,48],[0.58,0.64,46]];
    discs.slice(0, k).forEach(([fx, fy, r], i) => {
      VT.circle(ctx, w * fx, h * fy, r, VT.hsl(195 + i * 26, 90, 62), 2.2, '#071324', null, 10);
      VT.text(ctx, `A${i + 1}`, w * fx, h * fy, VT.hsl(195 + i * 26, 90, 72), 'center', '700 12px system-ui');
    });
    VT.pill(ctx, w * 0.5, h - 20, `Green region = X \\ (A₁∪…∪A${k}) = (X\\A₁) ∩ … ∩ (X\\A${k})`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Negating ∃ turns unions into intersections of complements');
  }
});

// 4. 0.17 Preimage Respects Set Operations
registerProofAnim({
  lid: '0.5', bnum: '0.17', modNum: 0, tag: 'Theorem 0.17',
  title: 'Preimages Preserve Intersections: f⁻¹(B₁ ∩ B₂) = f⁻¹(B₁) ∩ f⁻¹(B₂)',
  proofCue: 'Slide the two target intervals $B_1, B_2$ on the vertical axis: unlike forward images, the preimage of their overlap on the $x$-axis ALWAYS equals the exact overlap of their preimages!',
  steps: [
    S('Non-injective curve f(x)=sin(2πx)', 'Even when $f$ folds many points onto the same height, $x \\in f^{-1}(B)$ tests a single output $f(x) \\in B$.'),
    S('Pull back B₁ and B₂ separately', 'Horizontal strips $B_1$ (cyan) and $B_2$ (pink) pull back to sets $f^{-1}(B_1)$ and $f^{-1}(B_2)$ on the domain.'),
    S('Exact intersection match', '$f(x) \\in B_1 \\cap B_2 \\iff f(x) \\in B_1$ and $f(x) \\in B_2$, so $f^{-1}(B_1 \\cap B_2) = f^{-1}(B_1) \\cap f^{-1}(B_2)$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(64, 38, w - 120, h - 94, 0, 1, -1.1, 1.1);
    VT.axes(ctx, B);
    const f = x => Math.sin(2 * Math.PI * x);
    const s = 0.25 * Math.sin(u * Math.PI * 2);
    const b1 = [-0.2 + s, 0.55 + s], b2 = [0.05 - s, 0.75 - s];
    const lo = Math.max(b1[0], b2[0]), hi = Math.min(b1[1], b2[1]);
    ctx.save();
    ctx.fillStyle = 'rgba(34,211,238,0.12)'; ctx.fillRect(B.x, B.Y(b1[1]), B.w, B.Y(b1[0]) - B.Y(b1[1]));
    ctx.fillStyle = 'rgba(244,114,182,0.12)'; ctx.fillRect(B.x, B.Y(b2[1]), B.w, B.Y(b2[0]) - B.Y(b2[1]));
    if (hi > lo) { ctx.fillStyle = 'rgba(251,191,36,0.24)'; ctx.fillRect(B.x, B.Y(hi), B.w, B.Y(lo) - B.Y(hi)); }
    ctx.restore();
    VT.plot(ctx, B, f, 0, 1, C.sky, 2.8);
    for (let i = 0; i <= 160; i++) {
      const x = i / 160, y = f(x), i1 = y >= b1[0] && y <= b1[1], i2 = y >= b2[0] && y <= b2[1];
      if (i1 && i2) VT.dot(ctx, B.X(x), B.y + B.h + 14, 2.8, C.amber, null);
    }
    VT.pill(ctx, w * 0.5, h - 18, 'Gold domain bars = f⁻¹(B₁ ∩ B₂) = f⁻¹(B₁) ∩ f⁻¹(B₂)', 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'Preimages commute with ⋃, ⋂, and complements for EVERY function f');
  }
});

// 5. 0.28 Well-Ordering Principle
registerProofAnim({
  lid: '0.8', bnum: '0.28', modNum: 0, tag: 'Theorem 0.28',
  title: 'Well-Ordering of ℕ: Inductive Prefix Sweep Finds min S',
  proofCue: 'Watch the scanner test $1, 2, 3, \\dots$ in order: every rejected prefix stays in $T$, so the very first hit in $S$ is guaranteed to be the minimum of $S$!',
  steps: [
    S('Nonempty subset S ⊆ ℕ', 'Suppose $S \\subseteq \\N$ is nonempty (here $S = \\{5, 8, 11, 13\\}$).'),
    S('Inductive prefix test T', 'Test $1, 2, 3, 4$: while $k \\notin S$, all numbers $\\le k$ miss $S$. If $S$ had no least element, induction would force $T = \\N$ ($S = \\varnothing$)!'),
    S('First hit is min S', 'The moment the sweep hits $5 \\in S$, nothing below $5$ is in $S$, so $5 = \\min S$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const Sset = [5, 8, 11, 13], N = 14, lx = 54, dx = (w - 108) / (N - 1), y = h * 0.52;
    const cur = 1 + Math.min(5, Math.floor(VT.ease(u) * 5.99));
    for (let n = 1; n <= N; n++) {
      const x = lx + (n - 1) * dx, inS = Sset.includes(n);
      const col = (n === 5 && cur >= 5) ? C.green : (n < cur ? C.rose : (inS ? C.amber : '#334155'));
      VT.dot(ctx, x, y, (n === 5 && cur >= 5) ? 14 : 10, col, null);
      VT.text(ctx, String(n), x, y, '#04111f', 'center', '800 11px system-ui');
      if (inS) VT.text(ctx, '∈S', x, y - 24, C.gold, 'center', '700 11px system-ui');
    }
    VT.pill(ctx, w * 0.5, h - 24, cur < 5 ? `Checked 1..${cur}: none in S yet (prefix in T)` : 'Hit n = 5 ∈ S with 1..4 ∉ S  ⇒  min S = 5!', 'rgba(15,23,42,0.9)', cur < 5 ? C.rose : C.green, C.ink);
    VT.caption(ctx, w, 'Strong induction equivalence: nonempty S ⊆ ℕ always has a least element');
  }
});

// 6. 0.35 Countable Unions (Cantor Zig-Zag)
registerProofAnim({
  lid: '0.9', bnum: '0.35', modNum: 0, tag: 'Theorem 0.35',
  title: 'Countable Unions of Countable Sets: Diagonal Grid Sweep',
  proofCue: 'Watch the glowing path thread through $\\N \\times \\N$ diagonal by diagonal ($m+n = 2, 3, 4, \\dots$), hitting every element $s_n(k)$ in finite time!',
  steps: [
    S('Arrange ⋃ Aₙ as a grid', 'Place each countable set $A_n = \\{s_n(1), s_n(2), \\dots\\}$ along row $n$ of an infinite grid.'),
    S('Sweep finite diagonals', 'Traverse diagonals $m + n = d$ for $d = 2, 3, 4, \\dots$: each diagonal has only $d-1$ cells!'),
    S('Surjection ℕ → ⋃ Aₙ', 'Every cell $(n,k)$ is reached at step $\\le (n+k)^2$, proving $\\N \\times \\N$, $\\Q$, and $\\bigcup_{n=1}^\\infty A_n$ are countable.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const R = 5, K = 7, gx = w * 0.24, gy = 52, cw = 48, ch = 36;
    const order = [];
    for (let s = 0; s < R + K - 1; s++) for (let r = 0; r < R; r++) { const c = s - r; if (c >= 0 && c < K) order.push([r, c]); }
    for (let r = 0; r < R; r++) {
      VT.text(ctx, `A${r + 1}`, gx - 26, gy + r * ch, C.slate, 'right', '700 12px system-ui');
      for (let c = 0; c < K; c++) VT.dot(ctx, gx + c * cw, gy + r * ch, 5, '#334155', null);
    }
    const cnt = Math.max(2, Math.floor(VT.ease(u) * order.length));
    const pts = order.slice(0, cnt).map(([r, c]) => [gx + c * cw, gy + r * ch]);
    VT.poly(ctx, pts, C.cyan, 2.4, 12);
    pts.forEach(([x, y], i) => VT.dot(ctx, x, y, i === pts.length - 1 ? 7 : 4.5, i === pts.length - 1 ? C.amber : C.cyan, null));
    VT.pill(ctx, w * 0.5, h - 20, `Visited ${cnt} / ${order.length} shown grid entries along finite diagonals`, 'rgba(15,23,42,0.9)', C.cyan, '#a5f3fc');
    VT.caption(ctx, w, 'Diagonal traversal enumerates ℕ × ℕ and ⋃_{n∈ℕ} Aₙ without getting stuck in row 1');
  }
});

// 7. 0.41 |R| = |P(N)| = 2^{aleph_0}
registerProofAnim({
  lid: '0.10', bnum: '0.41', modNum: 0, tag: 'Theorem 0.41',
  title: '|ℝ| = |𝒫(ℕ)| = 2^{ℵ₀}: Ternary Injection & Dedekind Cut Sandwich',
  proofCue: 'On the top, binary subsets $S \\subseteq \\N$ inject into $[0,1] \\subseteq \\R$ via digits $\\{0,2\\}$ in base $3$; on the bottom, each real $r$ injects into $\\mathcal{P}(\\Q)$ via its Dedekind cut $\\{q \\in \\Q : q &lt; r\\}$.',
  steps: [
    S('𝒫(ℕ) ↪ ℝ via ternary {0,2}', 'Send $S \\subseteq \\N$ to $\\sum_{n \\in S} 2\\cdot 3^{-n} \\in [0,1]$: avoiding digit $1$ eliminates base-$3$ ambiguity!'),
    S('ℝ ↪ 𝒫(ℚ) via Dedekind cuts', 'Send $r \\in \\R$ to $L_r = \\{q \\in \\Q : q &lt; r\\}$; density of $\\Q$ separates $L_{r_1} \\ne L_{r_2}$ whenever $r_1 &lt; r_2$.'),
    S('Schröder–Bernstein closes the loop', '$|\\mathcal{P}(\\N)| \\le |\\R| \\le |\\mathcal{P}(\\Q)| = |\\mathcal{P}(\\N)| \\implies |\\R| = 2^{\\aleph_0}$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 70, rx = w - 70, y1 = 105, y2 = 215;
    VT.line(ctx, lx, y1, rx, y1, C.amber, 3, null, 8);
    VT.text(ctx, '𝒫(ℕ) ↪ ℝ:  S ↦ ∑ 2·1_S(n) / 3ⁿ', (lx + rx) / 2, y1 - 28, C.gold, 'center', '700 12.5px system-ui');
    for (let k = 0; k < 16; k++) {
      let v = 0; for (let b = 0; b < 4; b++) if ((k >> b) & 1) v += 2 / Math.pow(3, b + 1);
      VT.dot(ctx, lx + v * (rx - lx), y1, 4.5, C.amber, null);
    }
    VT.line(ctx, lx, y2, rx, y2, '#475569', 3);
    const r = 0.2 + 0.65 * VT.ease(u), rpx = lx + r * (rx - lx);
    VT.line(ctx, lx, y2, rpx, y2, C.cyan, 7, null, 14);
    VT.dot(ctx, rpx, y2, 7, C.pink, '#fff');
    VT.text(ctx, `r = ${r.toFixed(2)}  ↦  L_r = {q ∈ ℚ : q < r} ∈ 𝒫(ℚ)`, (lx + rx) / 2, y2 - 28, C.cyan, 'center', '700 12.5px system-ui');
    VT.pill(ctx, w * 0.5, h - 20, '|𝒫(ℕ)| ≤ |ℝ| ≤ |𝒫(ℚ)| = |𝒫(ℕ)|  ⇒  |ℝ| = 2^{ℵ₀}', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Schröder–Bernstein equates |ℝ| and |𝒫(ℕ)| without needing full decimal gymnastics');
  }
});

// 8. 0.55 Q Fails Completeness
registerProofAnim({
  lid: '0.13', bnum: '0.55', modNum: 0, tag: 'Counterexample 0.55',
  title: 'ℚ Fails Completeness: Rational Squeeze Around the √2 Gap',
  proofCue: 'Watch rationals with $q^2 &lt; 2$ approach from the left and $q^2 &gt; 2$ from the right, pinching onto the missing hole $\\sqrt{2} \\notin \\Q$!',
  steps: [
    S('Bounded rational set A', 'In $\\Q$, consider $A = \\{q \\in \\Q : q &gt; 0 \\text{ and } q^2 &lt; 2\\}$: nonempty and bounded above by $2$.'),
    S('Squeeze from both sides', 'Newton rationals $q_{n+1} = \\frac{1}{2}(q_n + 2/q_n)$ form a Cauchy sequence in $\\Q$ pinching the gap.'),
    S('No supremum in ℚ', 'Because no rational satisfies $q^2 = 2$, $A$ has NO supremum in $\\Q$ and $(q_n)$ diverges in $\\Q$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 64, rx = w - 64, y = h * 0.54, X = v => lx + (v - 1) / 1 * (rx - lx), s2 = Math.SQRT2;
    VT.line(ctx, lx, y, rx, y, '#475569', 3);
    const gap = VT.lerp(0.32, 0.015, VT.ease(u));
    VT.line(ctx, lx, y, X(s2 - gap), y, C.cyan, 7, null, 12);
    VT.line(ctx, X(s2 + gap), y, rx, y, C.pink, 7, null, 12);
    VT.openDot(ctx, X(s2), y, 8, C.red);
    VT.text(ctx, '√2 ∉ ℚ (hole!)', X(s2), y - 28, C.rose, 'center', '800 13px system-ui');
    VT.text(ctx, '{q ∈ ℚ : q² < 2}', X(1.16), y + 26, C.cyan, 'center', '700 12px system-ui');
    VT.text(ctx, '{q ∈ ℚ : q² > 2}', X(1.76), y + 26, C.pink, 'center', '700 12px system-ui');
    VT.pill(ctx, w * 0.5, h - 22, `Rational pinch width = ${(2 * gap).toFixed(3)} → 0, yet limit ∉ ℚ`, 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    VT.caption(ctx, w, 'ℚ is an Archimedean ordered field that fails Dedekind & Cauchy completeness');
  }
});

// 9. 1.2 Reverse Triangle Inequality
registerProofAnim({
  lid: '1.1', bnum: '1.2', modNum: 1, tag: 'Proposition 1.2',
  title: 'Reverse Triangle Inequality: |d(x,z) − d(y,z)| ≤ d(x,y)',
  proofCue: 'As $z$ orbits around fixed $x$ and $y$, compare the difference of the two side lengths $|d(x,z) - d(y,z)|$ on the bottom gauge: it NEVER exceeds the base $d(x,y)$!',
  steps: [
    S('Triangle inequality from x', '$d(x,z) \\le d(x,y) + d(y,z) \\implies d(x,z) - d(y,z) \\le d(x,y)$.'),
    S('Swap x and y', '$d(y,z) \\le d(y,x) + d(x,z) \\implies -(d(x,z) - d(y,z)) \\le d(x,y)$.'),
    S('Distance is Lipschitz', 'Combining both signs yields $|d(x,z) - d(y,z)| \\le d(x,y)$, making $z \\mapsto d(x,z)$ continuous!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const xx = w * 0.36, xy = h * 0.58, yx = w * 0.54, yy = h * 0.58;
    const a = u * Math.PI * 2, zx = w * 0.45 + 135 * Math.cos(a), zy = h * 0.46 + 75 * Math.sin(a);
    VT.line(ctx, xx, xy, yx, yy, C.amber, 3.5, null, 12);
    VT.line(ctx, xx, xy, zx, zy, C.cyan, 2.4, null, 10);
    VT.line(ctx, yx, yy, zx, zy, C.pink, 2.4, null, 10);
    VT.dot(ctx, xx, xy, 6, C.amber); VT.text(ctx, 'x', xx - 12, xy + 10, C.gold);
    VT.dot(ctx, yx, yy, 6, C.amber); VT.text(ctx, 'y', yx + 10, yy + 10, C.gold);
    VT.dot(ctx, zx, zy, 6.5, C.green, '#fff'); VT.text(ctx, 'z', zx + 10, zy - 10, C.mint);
    const dxy = Math.hypot(xx - yx, xy - yy), dxz = Math.hypot(xx - zx, xy - zy), dyz = Math.hypot(yx - zx, yy - zy);
    const diff = Math.abs(dxz - dyz);
    VT.pill(ctx, w * 0.5, h - 22, `|d(x,z) − d(y,z)| = ${(diff / dxy).toFixed(2)} · d(x,y)  ≤  1.00 · d(x,y)`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'The difference of two sides of a metric triangle never exceeds the third side');
  }
});

// 10. 1.11 Strange Geometry of Ultrametrics
registerProofAnim({
  lid: '1.2', bnum: '1.11', modNum: 1, tag: 'Proposition 1.11',
  title: 'Ultrametric Geometry: Every Point Inside a Ball Is Its Centre!',
  proofCue: 'In an ultrametric $d(x,z) \\le \\max(d(x,y), d(y,z))$, watch $y$ roam anywhere inside $B(x,r)$: the ball $B(y,r)$ snaps onto the EXACT same tree cluster $B(x,r)$, making every ball clopen!',
  steps: [
    S('Strong triangle inequality', 'An ultrametric satisfies $d(x,z) \\le \\max(d(x,y), d(y,z))$ (e.g. $p$-adic valuation on $\\Q_p$).'),
    S('Every point is a centre', 'If $y \\in B(x,r)$ ($d(x,y) &lt; r$), then $d(z,y) &lt; r \\iff d(z,x) \\le \\max(d(z,y), d(y,x)) &lt; r$, so $B(y,r) = B(x,r)$!'),
    S('Balls are clopen & nested/disjoint', 'Any two balls that meet are nested, and every open ball is also closed!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const clusters = [w * 0.25, w * 0.5, w * 0.75], cy = h * 0.56;
    clusters.forEach((cx, ci) => {
      const act = ci === 1;
      VT.circle(ctx, cx, cy, 66, act ? C.amber : C.sky, act ? 3 : 1.8, act ? 'rgba(251,191,36,0.14)' : 'rgba(56,189,248,0.06)', null, act ? 14 : 4);
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2 + 0.3;
        VT.dot(ctx, cx + 32 * Math.cos(a), cy + 32 * Math.sin(a), 4.5, act ? C.gold : C.sky, null);
      }
    });
    const idx = Math.floor(u * 5) % 5, a = idx / 5 * Math.PI * 2 + 0.3;
    const yx = w * 0.5 + 32 * Math.cos(a), yy = cy + 32 * Math.sin(a);
    VT.circle(ctx, yx, yy, 11, C.green, 2.5, null, null, 14);
    VT.pill(ctx, w * 0.5, h - 20, `Centre moved to y_${idx + 1} ∈ B(x,r)  ⇒  B(y_${idx + 1}, r) = B(x, r) identically!`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'Ultrametric balls never partially overlap: B₁ ∩ B₂ ≠ ∅ ⇒ B₁ ⊆ B₂ or B₂ ⊆ B₁');
  }
});

// 11. 1.20 Infinite Intersections of Open Sets
registerProofAnim({
  lid: '1.4', bnum: '1.20', modNum: 1, tag: 'Counterexample 1.20',
  title: 'Infinite Intersections of Open Sets Need Not Be Open',
  proofCue: 'Watch the open intervals $U_n = (-1/n, 1/n)$ shrink as $n = 1, 2, \\dots, 30$: every $U_n$ is open, yet their intersection crushes down to $\\{0\\}$, which contains no open ball!',
  steps: [
    S('Shrinking open intervals', 'Each $U_n = (-1/n, 1/n)$ is an open ball $B(0, 1/n)$ in $\\R$.'),
    S('No x ≠ 0 survives all Uₙ', 'By the Archimedean property, if $|x| &gt; 0$ then $1/N &le; |x|$ for large $N$, so $x \\notin U_N$.'),
    S('Intersection is {0} (closed, not open)', '$\\bigcap_{n=1}^\\infty (-1/n, 1/n) = \\{0\\}$, showing why topology only allows FINITE intersections of open sets!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 64, rx = w - 64, cx = w * 0.5, y = h * 0.52, H = (rx - lx) * 0.44;
    VT.line(ctx, lx, y, rx, y, '#475569', 2.5);
    const N = 1 + Math.floor(VT.ease(u) * 24);
    for (let n = 1; n <= Math.min(N, 8); n++) VT.line(ctx, cx - H / n, y - n * 6, cx + H / n, y - n * 6, VT.hsl(195 + n * 16, 90, 62, 0.5), 3);
    VT.line(ctx, cx - H / N, y, cx + H / N, y, N > 18 ? C.red : C.cyan, 8, null, 14);
    VT.dot(ctx, cx, y, 6, C.amber, '#fff');
    VT.pill(ctx, cx, h - 22, `n = ${N}:  U_${N} = (−1/${N}, 1/${N})   →   ⋂ Uₙ = {0} (not open!)`, 'rgba(15,23,42,0.9)', N > 18 ? C.red : C.cyan, C.ink);
    VT.caption(ctx, w, 'Finite min(r₁,…,rₙ) > 0 stays positive, whereas inf(1/n) = 0 collapses');
  }
});

// 12. 1.29 Distance to a Set d(x,A)
registerProofAnim({
  lid: '1.6', bnum: '1.29', modNum: 1, tag: 'Proposition 1.29',
  title: 'Distance to a Set: Continuity & Zero-Set d(x,A) = 0 ⇔ x ∈ Ā',
  proofCue: 'Watch $x$ glide toward the open disc $A$: the dashed radius $d(x,A)$ shrinks smoothly ($1$-Lipschitz!) and hits $0$ NOT just inside $A$, but also on the boundary circle $\\partial A \\subseteq \\overline{A}$!',
  steps: [
    S('1-Lipschitz continuity', 'For every $a \\in A$, $d(x,A) \\le d(x,y)+d(y,a) \\implies |d(x,A)-d(y,A)| \\le d(x,y)$.'),
    S('Shrink d(x,A) → 0', '$d(x,A) = 0 \\iff \\forall r &gt; 0,\\ B(x,r) \\cap A \\ne \\varnothing$.'),
    S('Exact zero-set is Ā', 'Even when $x \\in \\partial A \\setminus A$, $d(x,A) = 0$: thus $\\{x : d(x,A)=0\\} = \\overline{A}$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const ax = w * 0.36, ay = h * 0.54, R = 68;
    VT.circle(ctx, ax, ay, R, C.sky, 2.5, 'rgba(56,189,248,0.16)', [6, 4], 12);
    VT.text(ctx, 'A (open disc)', ax, ay, C.sky, 'center', '700 13px system-ui');
    const dist = VT.lerp(150, 0, VT.ease(u)), px = ax + R + dist, py = ay;
    if (dist > 2) VT.circle(ctx, px, py, dist, C.amber, 1.8, 'rgba(251,191,36,0.08)', null, 10);
    VT.line(ctx, ax + R, py, px, py, C.amber, 2.5);
    VT.dot(ctx, px, py, 6.5, dist < 2 ? C.green : C.amber, '#fff');
    VT.pill(ctx, w * 0.58, h - 22, dist < 2 ? 'x on ∂A: x ∉ A, yet d(x,A) = 0  ⇔  x ∈ Ā!' : `d(x, A) = ${(dist / R).toFixed(2)} R > 0  ⇒  x ∉ Ā`, 'rgba(15,23,42,0.9)', dist < 2 ? C.green : C.amber, C.ink);
    VT.caption(ctx, w, 'x ↦ d(x,A) is continuous and vanishes precisely on the closure Ā');
  }
});

// 13. 1.35 Closure Through Sequences
registerProofAnim({
  lid: '1.7', bnum: '1.35', modNum: 1, tag: 'Theorem 1.35',
  title: 'Metric Closure via Sequences: Picking aₙ ∈ A ∩ B(x, 1/n)',
  proofCue: 'Around $x \\in \\overline{A}$, watch concentric balls $B(x, 1/n)$ shrink step by step, each trapping a point $a_n \\in A$ to build a sequence $a_n \\to x$.',
  steps: [
    S('Concentric 1/n-balls', 'Assume $x \\in \\overline{A}$ in $(X,d)$. Every ball $B(x, 1/n)$ must intersect $A$.'),
    S('Select one aₙ per ball', 'Pick $a_n \\in A \\cap B(x, 1/n)$ for $n = 1, 2, 3, \\dots$: then $d(a_n, x) &lt; 1/n \\to 0$, so $a_n \\to x$!'),
    S('Converse', 'Conversely, if $(a_n) \\subseteq A$ satisfies $a_n \\to x$, every $B(x,r)$ contains $a_N$ for large $N$, so $x \\in \\overline{A}$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const px = w * 0.42, py = h * 0.55;
    ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.15)'; ctx.strokeStyle = C.sky; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px + 110, py, 110, 74, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    VT.text(ctx, 'A', px + 185, py - 45, C.sky, 'center', '700 15px system-ui');
    const K = 1 + Math.floor(VT.ease(u) * 6.99);
    for (let n = 1; n <= K; n++) {
      const r = 115 / n;
      VT.circle(ctx, px, py, r, 'rgba(167,139,250,0.45)', 1.4, null, [4, 3], 0);
      const ax = px + r * 0.78, ay = py + (n % 2 ? -1 : 1) * r * 0.32;
      VT.dot(ctx, ax, ay, 4.5, C.green, null);
      if (n <= 3) VT.text(ctx, `a${n}`, ax + 8, ay, C.mint, 'left', '600 11px system-ui');
    }
    VT.dot(ctx, px, py, 6.5, C.amber, '#fff'); VT.text(ctx, 'x ∈ Ā', px - 12, py, C.gold, 'right', '700 13px system-ui');
    VT.pill(ctx, w * 0.5, h - 20, `Selected a₁…a${K} with d(aₙ, x) < 1/n → 0`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Countable local basis B(x, 1/n) lets sequences detect closure in every metric space');
  }
});

// 14. 1.42 Uniform Continuity Preserves Cauchy Sequences
registerProofAnim({
  lid: '1.9', bnum: '1.42', modNum: 1, tag: 'Proposition 1.42',
  title: 'Uniform Continuity Preserves Cauchy Sequences (vs 1/x Failing!)',
  proofCue: 'Compare $\\sqrt{x}$ (left, uniformly continuous: Cauchy $1/n$ maps to Cauchy $1/\\sqrt{n}$) against $1/x$ on $(0,1)$ (right, merely continuous: Cauchy $1/n$ explodes to $n$!).',
  steps: [
    S('Single δ for all of X', 'Uniform continuity of $f$ gives one $\\delta &gt; 0$ so $d_X(u,v) &lt; \\delta \\implies d_Y(f(u),f(v)) &lt; \\varepsilon$ everywhere.'),
    S('Cauchy tail lands in ε-box', 'For $n,m \\ge N$, $d_X(x_n, x_m) &lt; \\delta \\implies d_Y(f(x_n), f(x_m)) &lt; \\varepsilon$: $(f(x_n))$ is Cauchy!'),
    S('Why plain continuity fails', 'On $(0,1)$, $x_n = 1/n$ is Cauchy, yet $g(x)=1/x$ sends it to $g(x_n) = n$ (unbounded, not Cauchy!).')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B1 = VT.box(46, 44, w * 0.4, h - 94, 0, 1.05, 0, 1.1);
    const B2 = VT.box(w * 0.55, 44, w * 0.4, h - 94, 0, 1.05, 0, 6.2);
    VT.axes(ctx, B1); VT.axes(ctx, B2);
    VT.plot(ctx, B1, Math.sqrt, 0, 1, C.green, 2.6);
    VT.plot(ctx, B2, x => 1 / x, 0.165, 1, C.rose, 2.6);
    const N = 1 + Math.floor(VT.ease(u) * 5);
    for (let n = 1; n <= N; n++) {
      VT.dot(ctx, B1.X(1 / n), B1.Y(1 / Math.sqrt(n)), 5, C.amber);
      VT.dot(ctx, B2.X(1 / n), B2.Y(n), 5, C.rose);
    }
    VT.text(ctx, 'Uniformly cont. √x: Cauchy ✓', B1.x + B1.w / 2, 28, C.mint, 'center', '700 12px system-ui');
    VT.text(ctx, 'Plain cont. 1/x on (0,1): 1/n ↦ n ✗', B2.x + B2.w / 2, 28, C.rose, 'center', '700 12px system-ui');
    VT.pill(ctx, w * 0.5, h - 18, `xₙ = 1/${N}:  √xₙ = ${(1 / Math.sqrt(N)).toFixed(2)} (converges)  vs  1/xₙ = ${N} (blows up!)`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
  }
});

// 15. 1.47 Cantor's Intersection Theorem
registerProofAnim({
  lid: '1.11', bnum: '1.47', modNum: 1, tag: 'Theorem 1.47',
  title: "Cantor's Intersection Theorem: Nested Closed Sets with diam(Fₙ) → 0",
  proofCue: 'Watch nested closed regions $F_1 \\supseteq F_2 \\supseteq \\cdots$ shrink in diameter to $0$, forcing any chosen points $x_n \\in F_n$ to form a Cauchy sequence pinned to a unique $x \\in \\bigcap F_n$.',
  steps: [
    S('Nested nonempty closed sets', 'Take closed $F_1 \\supseteq F_2 \\supseteq \\cdots$ with $\\operatorname{diam}(F_n) \\to 0$ in complete $(X,d)$.'),
    S('Pick xₙ ∈ Fₙ (Cauchy)', 'For $m \\ge n$, $x_m, x_n \\in F_n \\implies d(x_m, x_n) \\le \\operatorname{diam}(F_n) \\to 0$.'),
    S('Unique intersection point', 'Completeness gives $x_n \\to x$; closedness of each $F_k$ puts $x \\in F_k$, and $\\operatorname{diam}(F_n)\\to 0$ makes $x$ unique!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.54, K = 2 + Math.floor(VT.ease(u) * 4.99);
    for (let i = 0; i < K; i++) {
      const r = 112 * Math.pow(0.64, i);
      ctx.save(); ctx.strokeStyle = VT.hsl(195 + i * 24, 90, 62); ctx.fillStyle = 'rgba(56,189,248,0.06)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(cx + (i % 2 ? 4 : -4) * (1 - i / 7), cy, r * 1.4, r * 0.84, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      VT.dot(ctx, cx + r * 0.8 * Math.cos(i * 1.9), cy + r * 0.5 * Math.sin(i * 1.9), 4.5, C.amber);
    }
    if (st >= 2) { VT.dot(ctx, cx, cy, 7, C.green, '#fff'); VT.pill(ctx, cx, h - 22, '⋂_{n=1}^∞ Fₙ = {x}  (nonempty & singleton!)', 'rgba(6,78,59,0.9)', C.green, C.mint); }
    VT.caption(ctx, w, 'Both closedness AND diam(Fₙ) → 0 are essential (compare (0, 1/n] and [n, ∞))');
  }
});

// 16. 1.60 Hausdorff Distance
registerProofAnim({
  lid: '1.15', bnum: '1.60', modNum: 1, tag: 'Definition 1.60',
  title: 'Hausdorff Distance d_H(A, B): Inflating ε-Collars Until Both Swallow Each Other',
  proofCue: 'Inflate $\\varepsilon$-neighbourhoods $A_\\varepsilon$ and $B_\\varepsilon$ simultaneously: notice $A \\subseteq B_\\varepsilon$ happens early, while $B \\subseteq A_\\varepsilon$ waits until $A_\\varepsilon$ reaches the outlier tip of $B$!',
  steps: [
    S('Two compact sets A and B', 'Hausdorff distance measures mutual worst-case distance between compact sets $A, B \\in \\mathcal{K}(X)$.'),
    S('Inflate ε-collars A_ε and B_ε', 'Grow $A_\\varepsilon = \\{x : d(x,A) &lt; \\varepsilon\\}$ and $B_\\varepsilon$: both inclusions $A \\subseteq B_\\varepsilon$ AND $B \\subseteq A_\\varepsilon$ are required!'),
    S('Exact infimum d_H(A,B)', '$d_H(A,B) = \\max\\bigl(\\sup_{a \\in A} d(a,B),\\ \\sup_{b \\in B} d(b,A)\\bigr)$ defines a complete metric on $\\mathcal{K}(X)$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const ax = w * 0.4, ay = h * 0.55, bx = w * 0.62, by = h * 0.52;
    const eps = VT.lerp(6, 98, VT.ease(u));
    VT.circle(ctx, ax, ay, 34 + eps, 'rgba(34,211,238,0.45)', 1.6, 'rgba(34,211,238,0.10)', [5, 4], 0);
    VT.circle(ctx, ax, ay, 34, C.cyan, 3, 'rgba(34,211,238,0.28)', null, 12);
    VT.text(ctx, 'A', ax, ay, '#04111f', 'center', '800 14px system-ui');
    VT.circle(ctx, bx, by, 18, C.pink, 3, 'rgba(244,114,182,0.32)', null, 12);
    VT.text(ctx, 'B', bx, by, '#04111f', 'center', '800 13px system-ui');
    const need = Math.hypot(bx - ax, by - ay) + 18 - 34;
    const ok = eps >= need;
    VT.pill(ctx, w * 0.5, h - 22, ok ? 'Both A ⊆ B_ε and B ⊆ A_ε hold  ⇒  ε ≥ d_H(A,B) ✓' : 'A_ε has not swallowed B yet  ⇒  ε < d_H(A,B)', 'rgba(15,23,42,0.9)', ok ? C.green : C.amber, C.ink);
    VT.caption(ctx, w, 'd_H(A,B) = inf{ ε > 0 : A ⊆ B_ε  and  B ⊆ A_ε }');
  }
});

// 17. 2.16 Basis Criteria
registerProofAnim({
  lid: '2.5', bnum: '2.16', modNum: 2, tag: 'Theorem 2.16',
  title: 'Basis Criterion (B2): Fitting B₃ ∈ ℬ Inside Every Intersection B₁ ∩ B₂',
  proofCue: 'Move $x$ anywhere inside the lens $B_1 \\cap B_2$: axiom (B2) dynamically shrinks a basis element $B_3 \\in \\mathcal{B}$ around $x$ staying strictly inside $B_1 \\cap B_2$.',
  steps: [
    S('Overlap of two basis sets', 'Take any two basis sets $B_1, B_2 \\in \\mathcal{B}$ and any point $x \\in B_1 \\cap B_2$.'),
    S('Tuck B₃ ∈ ℬ inside B₁ ∩ B₂', 'Axiom (B2) supplies $B_3 \\in \\mathcal{B}$ with $x \\in B_3 \\subseteq B_1 \\cap B_2$.'),
    S('Finite intersections stay open', 'Because every $x \\in U_1 \\cap U_2$ gets such a $B_3$, unions of $\\mathcal{B}$ are closed under finite intersections!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.54, d = 52;
    VT.circle(ctx, cx - d, cy, 88, C.sky, 2.4, 'rgba(56,189,248,0.12)');
    VT.circle(ctx, cx + d, cy, 88, C.violet, 2.4, 'rgba(167,139,250,0.12)');
    VT.text(ctx, 'B₁', cx - d - 58, cy - 64, C.sky, 'center', '700 14px system-ui');
    VT.text(ctx, 'B₂', cx + d + 58, cy - 64, C.violet, 'center', '700 14px system-ui');
    const px = cx + 16 * Math.cos(u * 6), py = cy + 38 * Math.sin(u * 6);
    const r3 = Math.max(8, Math.min(88 - Math.hypot(px - (cx - d), py - cy), 88 - Math.hypot(px - (cx + d), py - cy)) - 4);
    VT.circle(ctx, px, py, r3, C.green, 2.6, 'rgba(52,211,153,0.25)', null, 14);
    VT.dot(ctx, px, py, 5.5, C.amber, '#07111e');
    VT.pill(ctx, cx, h - 20, 'x ∈ B₃ ⊆ B₁ ∩ B₂  for every position of x in the overlap', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Basis Axiom (B2) turns intersections of unions back into unions of basis sets');
  }
});

// 18. 2.43 Pasting Lemma
registerProofAnim({
  lid: '2.14', bnum: '2.43', modNum: 2, tag: 'Theorem 2.43',
  title: 'Pasting Lemma: Gluing Continuous Curves Across Closed A ∩ B',
  proofCue: 'Slide the closed target band $C \\subseteq Y$ up and down: its preimage $h^{-1}(C) = f^{-1}(C) \\cup g^{-1}(C)$ splits into two closed intervals on closed $A=[0,\\tfrac12]$ and $B=[\\tfrac12,1]$, whose union is always closed!',
  steps: [
    S('Agree on closed A ∩ B', 'Let $A=[0,\\tfrac12]$ and $B=[\\tfrac12,1]$ (both closed!) with $f(\\tfrac12) = g(\\tfrac12)$.'),
    S('Pull back any closed set C', 'For closed $C \\subseteq Y$, $h^{-1}(C) = f^{-1}(C) \\cup g^{-1}(C)$.'),
    S('Union of two closed sets', '$f^{-1}(C)$ is closed in closed $A$ (hence in $X$), $g^{-1}(C)$ is closed in $X$, so $h^{-1}(C)$ is closed!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(64, 40, w - 128, h - 94, 0, 1, 0, 1.05);
    VT.axes(ctx, B);
    const f = x => 0.2 + 1.1 * x, g = x => 0.75 - 1.2 * (x - 0.5) * (x - 0.85) - 0.21;
    const hFn = x => x <= 0.5 ? f(x) : 0.75 + 0.5 * Math.sin((x - 0.5) * 6);
    const yc = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(u * Math.PI * 2)), hw = 0.12;
    ctx.save(); ctx.fillStyle = 'rgba(251,191,36,0.16)'; ctx.fillRect(B.x, B.Y(yc + hw), B.w, B.Y(yc - hw) - B.Y(yc + hw)); ctx.restore();
    VT.line(ctx, B.X(0.5), B.y, B.X(0.5), B.y + B.h, 'rgba(148,163,184,0.4)', 1.4, [4, 4]);
    VT.plot(ctx, B, hFn, 0, 0.5, C.cyan, 3.2);
    VT.plot(ctx, B, hFn, 0.5, 1, C.violet, 3.2);
    VT.dot(ctx, B.X(0.5), B.Y(0.75), 6.5, C.amber, '#fff');
    for (let i = 0; i <= 140; i++) {
      const x = i / 140, y = hFn(x);
      if (Math.abs(y - yc) <= hw) VT.dot(ctx, B.X(x), B.Y(0) + 12, 3, x <= 0.5 ? C.cyan : C.violet, null);
    }
    VT.pill(ctx, w * 0.5, h - 18, 'h⁻¹(C) = f⁻¹(C) ∪ g⁻¹(C) is a union of two closed sets ⇒ closed!', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Matching at A ∩ B = {1/2} + closedness of A, B guarantees continuity of h');
  }
});
})();

// ============================================================================
// Studio Pack 2 — 17 Continuous Theorem & Concept Animations (Modules 2 to 5)
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// 19. 2.14 Finer vs Coarser Topologies
registerProofAnim({
  lid: '2.4', bnum: '2.14', modNum: 2, tag: 'Proposition 2.14',
  title: 'Finer vs Coarser Topologies: Identity Map Continuity Direction',
  proofCue: 'Compare $\\mathcal{T}_{\\mathrm{std}} \\subsetneq \\mathcal{T}_{\\ell}$ (Sorgenfrey) $\\subsetneq \\mathcal{T}_{\\mathrm{disc}}$: identity maps flow continuously FROM finer TO coarser, never backwards!',
  steps: [
    S('Ordering topologies 𝒯 ⊆ 𝒯\'', '$\\mathcal{T}\'$ is finer than $\\mathcal{T}$ when every $\\mathcal{T}$-open set is also $\\mathcal{T}\'$-open.'),
    S('id : (X, 𝒯\') → (X, 𝒯) is continuous', 'Pulling $U \\in \\mathcal{T}$ back via $\\mathrm{id}$ gives $U \\in \\mathcal{T}\'$, so finer $\\to$ coarser is ALWAYS continuous!'),
    S('More maps out, fewer maps in', 'Composing with $\\mathrm{id}$ shows finer domains make more maps *out* continuous and fewer maps *in* continuous.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const xs = [w * 0.2, w * 0.5, w * 0.8], cy = h * 0.52;
    const names = [['Discrete 𝒯_disc', 'All subsets open', C.pink], ['Sorgenfrey 𝒯_ℓ', 'Basis [a, b)', C.amber], ['Standard 𝒯_std', 'Basis (a, b)', C.cyan]];
    names.forEach(([t1, t2, col], i) => {
      VT.circle(ctx, xs[i], cy, 56 - i * 8, col, 2.5, 'rgba(56,189,248,0.08)', null, 12);
      VT.text(ctx, t1, xs[i], cy - 8, col, 'center', '700 12px system-ui');
      VT.text(ctx, t2, xs[i], cy + 12, C.slate, 'center', '600 11px system-ui');
    });
    const p = (u * 2) % 1;
    VT.arrow(ctx, xs[0] + 62, cy - 12, xs[1] - 54, cy - 12, C.green, 2.5);
    VT.arrow(ctx, xs[1] + 54, cy - 12, xs[2] - 46, cy - 12, C.green, 2.5);
    VT.dot(ctx, VT.lerp(xs[0] + 62, xs[1] - 54, p), cy - 12, 5, C.green);
    VT.dot(ctx, VT.lerp(xs[1] + 54, xs[2] - 46, p), cy - 12, 5, C.green);
    VT.line(ctx, xs[2] - 46, cy + 18, xs[1] + 54, cy + 18, C.red, 1.8, [4, 4]);
    VT.text(ctx, 'id continuous →', (xs[0] + xs[1]) / 2, cy - 28, C.mint, 'center', '700 11.5px system-ui');
    VT.text(ctx, '✗ not open in 𝒯_std', (xs[1] + xs[2]) / 2, cy + 34, C.rose, 'center', '600 11px system-ui');
    VT.caption(ctx, w, '𝒯_std ⊂ 𝒯_ℓ ⊂ 𝒯_disc:  id : (X, finer) → (X, coarser) is continuous');
  }
});

// 20. 2.21 Closure Three Ways
registerProofAnim({
  lid: '2.6', bnum: '2.21', modNum: 2, tag: 'Theorem 2.21',
  title: 'Closure Three Ways: Smallest Closed Superset ⇔ Every Neighbourhood Meets A',
  proofCue: 'Move the test point $x$: outside $\\overline{A}$ we find a disjoint open bubble $U \\cap A = \\varnothing$ (making $X \\setminus U$ a closed superset missing $x$), whereas on $\\overline{A}$ every bubble hits $A$!',
  steps: [
    S('Intersection of closed supersets', '$\\overline{A} = \\bigcap\\{F \\text{ closed} : A \\subseteq F\\}$ is the smallest closed set containing $A$.'),
    S('Outside Ā ⇒ disjoint open U', 'If $x \\notin \\overline{A}$, then $U = X \\setminus \\overline{A}$ is an open neighbourhood of $x$ completely missing $A$!'),
    S('Inside Ā ⇒ every basic B ∋ x meets A', 'If an open $U \\ni x$ missed $A$, $X \\setminus U$ would be a closed superset of $A$ missing $x$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const ax = w * 0.38, ay = h * 0.54, R = 68;
    VT.circle(ctx, ax, ay, R, C.amber, 2.8, 'rgba(56,189,248,0.16)', null, 12);
    VT.text(ctx, 'A  (closure Ā includes gold rim)', ax, ay, C.sky, 'center', '700 12px system-ui');
    const px = VT.lerp(w * 0.78, ax + R, VT.ease(u)), d = px - (ax + R);
    const r = Math.max(24, d * 0.75);
    const hits = (px - r) <= (ax + R);
    VT.circle(ctx, px, ay, r, hits ? C.green : C.rose, 2.2, hits ? 'rgba(52,211,153,0.15)' : 'rgba(244,114,182,0.12)', [5, 4], 10);
    VT.dot(ctx, px, ay, 6.5, hits ? C.green : C.rose, '#fff');
    VT.pill(ctx, w * 0.54, h - 20, hits ? 'Every open U ∋ x intersects A  ⇔  x ∈ Ā ✓' : 'Found open U ∋ x with U ∩ A = ∅  ⇒  x ∉ Ā', 'rgba(15,23,42,0.9)', hits ? C.green : C.rose, C.ink);
    VT.caption(ctx, w, 'x ∈ Ā  ⇔  ∀ open U ∋ x, U ∩ A ≠ ∅  ⇔  ∀ basic B ∋ x, B ∩ A ≠ ∅');
  }
});

// 21. 2.25 Interior-Closure Duality
registerProofAnim({
  lid: '2.7', bnum: '2.25', modNum: 2, tag: 'Proposition 2.25',
  title: 'Interior, Closure, Exterior & Boundary Partition X = A° ⊔ ∂A ⊔ Ext(A)',
  proofCue: 'Watch the probe scan across $X$: every point has an open ball either wholly inside $A$ ($A^\\circ$, cyan), wholly inside $X \\setminus A$ ($\\mathrm{Ext}(A) = X \\setminus \\overline{A}$, violet), or straddling both ($\\partial A$, gold)!',
  steps: [
    S('Interior A° = X \\ (X \\ A)⁻', '$x \\in A^\\circ \\iff$ some open $U \\ni x$ lies wholly in $A$ (misses $X \\setminus A$).'),
    S('Exterior = (X \\ A)° = X \\ Ā', '$x \\in (X \\setminus A)^\\circ \\iff$ some open $U \\ni x$ misses $A$ completely ($x \\notin \\overline{A}$).'),
    S('Boundary ∂A = Ā \\ A°', '$x \\in \\partial A \\iff$ EVERY open $U \\ni x$ meets both $A$ and $X \\setminus A$, partitioning $X = A^\\circ \\sqcup \\partial A \\sqcup \\mathrm{Ext}(A)$.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.45, cy = h * 0.54, R = 76;
    VT.circle(ctx, cx, cy, R, C.amber, 4, 'rgba(34,211,238,0.18)', null, 14);
    VT.text(ctx, 'A°', cx, cy, C.cyan, 'center', '800 16px system-ui');
    VT.text(ctx, '∂A', cx, cy - R - 14, C.gold, 'center', '800 14px system-ui');
    VT.text(ctx, 'Ext(A) = X \\ Ā', w * 0.78, cy - 50, C.violet, 'center', '700 13px system-ui');
    const px = VT.lerp(cx - 10, cx + R + 95, (0.5 - 0.5 * Math.cos(u * Math.PI * 2))), d = Math.abs(px - cx);
    const zone = d < R - 18 ? 0 : (d <= R + 18 ? 1 : 2);
    const cols = [C.cyan, C.amber, C.violet], lbls = ['Ball wholly in A  ⇒  x ∈ A° (Interior)', 'Every ball meets A AND X\\A  ⇒  x ∈ ∂A (Boundary)', 'Ball wholly in X\\A  ⇒  x ∈ Ext(A) = X \\ Ā'];
    VT.circle(ctx, px, cy, 18, cols[zone], 2.2, null, [4, 3], 10);
    VT.dot(ctx, px, cy, 6, cols[zone], '#fff');
    VT.pill(ctx, w * 0.5, h - 20, lbls[zone], 'rgba(15,23,42,0.9)', cols[zone], C.ink);
    VT.caption(ctx, w, 'X = A° ⊔ ∂A ⊔ (X \\ A)°   with   Ā = A° ⊔ ∂A');
  }
});

// 22. 2.32 Nowhere Dense Sets
registerProofAnim({
  lid: '2.10', bnum: '2.32', modNum: 2, tag: 'Proposition 2.32',
  title: 'Nowhere Dense Sets: Every Open Window U Contains an Open Pocket Missing A',
  proofCue: 'Slide any open window $U$ across $A = \\{1/n : n \\in \\N\\}$: no matter where $U$ lands (even right over $0 \\in \\overline{A}$!), $U \\setminus \\overline{A}$ always contains a glowing green open sub-interval!',
  steps: [
    S('Definition (Ā)° = ∅', 'Here $A = \\{1/n\\}$ has closure $\\overline{A} = \\{0\\} \\cup \\{1/n\\}$, which contains NO open interval.'),
    S('Dense open complement X \\ Ā', '$(\\overline{A})^\\circ = \\varnothing \\iff$ no nonempty open $U$ sits inside $\\overline{A} \\iff X \\setminus \\overline{A}$ meets every open $U$.'),
    S('Open pocket inside every U', 'For every nonempty open $U$, $V = U \\setminus \\overline{A}$ is a nonempty open subset of $U$ disjoint from $A$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 60, rx = w - 60, y = h * 0.54, X = v => lx + (v + 0.15) / 1.25 * (rx - lx);
    VT.line(ctx, lx, y, rx, y, '#475569', 2.5);
    VT.dot(ctx, X(0), y, 5.5, C.amber);
    for (let n = 1; n <= 30; n++) VT.dot(ctx, X(1 / n), y, 3.8, C.pink, null);
    const c = VT.lerp(0.02, 0.78, VT.ease(u)), hw = 0.12;
    ctx.save(); ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.strokeRect(X(c - hw), y - 34, X(c + hw) - X(c - hw), 68); ctx.restore();
    VT.text(ctx, 'Open window U', X(c), y - 46, C.sky, 'center', '700 12px system-ui');
    // Find largest gap inside [c-hw, c+hw]
    const pts = [c - hw, c + hw, 0]; for (let n = 1; n <= 35; n++) if (1 / n > c - hw && 1 / n < c + hw) pts.push(1 / n);
    const inU = pts.filter(v => v >= c - hw && v <= c + hw).sort((a, b) => a - b);
    let ba = c - hw, bb = c - hw;
    for (let i = 1; i < inU.length; i++) if (inU[i] - inU[i - 1] > bb - ba) { ba = inU[i - 1]; bb = inU[i]; }
    VT.line(ctx, X(ba + 0.006), y, X(bb - 0.006), y, C.green, 8, null, 14);
    VT.pill(ctx, w * 0.5, h - 20, 'Green open sub-interval V ⊆ U \\ Ā found inside EVERY open U!', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Nowhere dense  ⇔  (Ā)° = ∅  ⇔  X \\ Ā is dense open  (contrast with dense ℚ!)');
  }
});

// 23. 2.37 Continuity via Closure f(Ā) ⊆ f(A)⁻
registerProofAnim({
  lid: '2.12', bnum: '2.37', modNum: 2, tag: 'Theorem 2.37',
  title: 'Continuity vs Jump Discontinuity: Preserving Nearness f(Ā) ⊆ f(A)⁻',
  proofCue: 'Morph the jump gap $J$ from $0$ (continuous, left) to $0.6$ (jump discontinuity): the moment a jump opens at $x_0 \\in \\overline{A}$, $f(x_0)$ breaks away from $\\overline{f(A)}$!',
  steps: [
    S('Continuous: f(Ā) ⊆ f(A)⁻', 'Take $A = [0, \\tfrac12)$ with $x_0 = \\tfrac12 \\in \\overline{A}$: when $f$ is continuous, $f(x_0) \\in \\overline{f(A)}$.'),
    S('Open a jump at x₀', 'If $f$ jumps at $x_0 = \\tfrac12$, an open ball $V \\ni f(x_0)$ misses $f(A)$ completely.'),
    S('Equivalent to preimage openness', '$f(x_0) \\notin \\overline{f(A)}$ happens precisely because $f^{-1}(V)$ fails to contain a neighbourhood of $x_0$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(68, 40, w - 136, h - 94, 0, 1, 0, 1.15);
    VT.axes(ctx, B);
    const jump = u < 0.35 ? 0 : VT.ease((u - 0.35) / 0.65) * 0.48;
    VT.plot(ctx, B, x => 0.2 + 0.5 * x, 0, 0.5, C.cyan, 3.4);
    VT.plot(ctx, B, x => 0.45 + jump + 0.4 * (x - 0.5), 0.5, 1, C.pink, 3.4);
    VT.openDot(ctx, B.X(0.5), B.Y(0.45), 5.5, C.cyan);
    VT.dot(ctx, B.X(0.5), B.Y(0.45 + jump), 6.5, jump > 0.03 ? C.red : C.green, '#fff');
    VT.line(ctx, B.x - 10, B.Y(0.2), B.x - 10, B.Y(0.45), C.cyan, 7, null, 10);
    VT.dot(ctx, B.x - 10, B.Y(0.45 + jump), 6, jump > 0.03 ? C.red : C.green);
    VT.pill(ctx, w * 0.5, h - 18, jump > 0.03 ? `Jump = ${jump.toFixed(2)} > 0  ⇒  f(1/2) ∉ f([0,1/2))⁻  (Discontinuous!)` : 'Jump = 0  ⇒  f(Ā) ⊆ f(A)⁻  (Continuous ✓)', 'rgba(15,23,42,0.9)', jump > 0.03 ? C.red : C.green, C.ink);
    VT.caption(ctx, w, 'Continuity means points adherent to A cannot be torn away from f(A)');
  }
});

// 24. 3.3 Subspace Topology
registerProofAnim({
  lid: '3.1', bnum: '3.3', modNum: 3, tag: 'Theorem 3.3',
  title: 'Subspace Topology: Ambient Open Balls Slice Open Arcs V = U ∩ A',
  proofCue: 'Watch the ambient 2D open disc $U \\subseteq \\R^2$ glide along the curve $A$: its intersection $V = U \\cap A$ highlights the glowing open subspace arc on $A$!',
  steps: [
    S('Subspace open sets V = U ∩ A', 'Open sets in $A \\subseteq X$ are the slices $\\iota^{-1}(U) = U \\cap A$ of ambient open sets $U \\subseteq X$.'),
    S('Coarsest making ι continuous', '$\\mathcal{T}_A$ has just enough open sets for $\\iota\\colon A \\hookrightarrow X$ to be continuous.'),
    S('Universal property', 'A map $g\\colon Z \\to A$ is continuous iff $\\iota \\circ g\\colon Z \\to X$ is continuous!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 70, rx = w - 70, cy = h * 0.54, curveY = t => cy - 56 * Math.sin(t * Math.PI * 1.6);
    const pts = []; for (let i = 0; i <= 140; i++) { const t = i / 140; pts.push([VT.lerp(lx, rx, t), curveY(t)]); }
    VT.poly(ctx, pts, 'rgba(148,163,184,0.55)', 3, 0);
    const tc = 0.15 + 0.7 * VT.ease(u), ux = VT.lerp(lx, rx, tc), uy = curveY(tc), R = 58;
    VT.circle(ctx, ux, uy, R, C.sky, 2, 'rgba(56,189,248,0.12)', [5, 4], 10);
    const slice = pts.filter(([x, y]) => Math.hypot(x - ux, y - uy) < R);
    VT.poly(ctx, slice, C.amber, 6, 16);
    VT.text(ctx, 'Ambient open U ⊆ X', ux, uy - R - 14, C.sky, 'center', '700 12px system-ui');
    VT.pill(ctx, w * 0.5, h - 20, 'Gold arc V = U ∩ A = ι⁻¹(U) is open in the subspace A', 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'g : Z → A is continuous  ⇔  g⁻¹(U ∩ A) = (ι ∘ g)⁻¹(U) is open in Z');
  }
});

// 25. 3.9 Universal Property of Product Topology
registerProofAnim({
  lid: '3.3', bnum: '3.9', modNum: 3, tag: 'Theorem 3.9',
  title: 'Universal Property of Products: f(t) = (f₁(t), f₂(t)) & Subbasic Cylinders',
  proofCue: 'Watch the Lissajous curve $f(t) = (\\cos 3t, \\sin 2t)$ move inside $X_1 \\times X_2$ while its shadows $\\pi_1(f(t))$ and $\\pi_2(f(t))$ glide smoothly along both axes!',
  steps: [
    S('Projections π₁ and π₂', 'Subbasic open sets in $X_1 \\times X_2$ are vertical strips $\\pi_1^{-1}(U_1)$ and horizontal strips $\\pi_2^{-1}(U_2)$.'),
    S('Pull back subbasic strips', '$f^{-1}(\\pi_i^{-1}(U_i)) = (\\pi_i \\circ f)^{-1}(U_i) = f_i^{-1}(U_i)$ only checks ONE coordinate $f_i$ at a time!'),
    S('Universal equivalence', 'Hence $f\\colon Z \\to \\prod X_i$ is continuous iff every coordinate $f_i = \\pi_i \\circ f$ is continuous!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const s = Math.min(h - 86, 180), x0 = w * 0.5 - s / 2, y0 = 42;
    ctx.save(); ctx.strokeStyle = 'rgba(148,163,184,0.4)'; ctx.strokeRect(x0, y0, s, s); ctx.restore();
    const pts = [];
    for (let i = 0; i <= 180; i++) { const a = i / 180 * Math.PI * 2; pts.push([x0 + s * (0.5 + 0.42 * Math.cos(3 * a)), y0 + s * (0.5 - 0.42 * Math.sin(2 * a))]); }
    VT.poly(ctx, pts, 'rgba(56,189,248,0.45)', 2, 6);
    const a = u * Math.PI * 2, px = x0 + s * (0.5 + 0.42 * Math.cos(3 * a)), py = y0 + s * (0.5 - 0.42 * Math.sin(2 * a));
    VT.line(ctx, px, py, px, y0 + s + 14, C.cyan, 1.5, [4, 3]);
    VT.line(ctx, px, py, x0 - 14, py, C.pink, 1.5, [4, 3]);
    VT.dot(ctx, px, py, 6.5, C.amber, '#fff');
    VT.dot(ctx, px, y0 + s + 14, 5.5, C.cyan); VT.text(ctx, 'f₁(t) = π₁(f(t))', x0 + s / 2, y0 + s + 30, C.cyan, 'center', '700 12px system-ui');
    VT.dot(ctx, x0 - 14, py, 5.5, C.pink); VT.text(ctx, 'f₂(t)', x0 - 26, py, C.pink, 'right', '700 12px system-ui');
    VT.caption(ctx, w, 'f : Z → ∏ Xᵢ is continuous  ⇔  every coordinate πᵢ ∘ f is continuous');
  }
});

// 26. 3.15 Universal Property of Quotients
registerProofAnim({
  lid: '3.5', bnum: '3.15', modNum: 3, tag: 'Theorem 3.15',
  title: 'Universal Property of Quotients: Commutative Triangle f = f̄ ∘ q',
  proofCue: 'Watch an open target $V \\subseteq Z$ pull back along $f$ to $f^{-1}(V) = q^{-1}(\\bar f^{-1}(V))$: openness in $X$ immediately certifies $\\bar f^{-1}(V)$ open in $X/{\\sim}$!',
  steps: [
    S('Constant on equivalence classes', 'If $x \\sim x\' \\implies f(x) = f(x\')$, then $f\\colon X \\to Z$ factors uniquely as $f = \\bar f \\circ q$.'),
    S('Pull back open V ⊆ Z', 'For open $V \\subseteq Z$, $q^{-1}(\\bar f^{-1}(V)) = (\\bar f \\circ q)^{-1}(V) = f^{-1}(V)$.'),
    S('Quotient criterion finishes', 'In the quotient topology, $U \\subseteq X/{\\sim}$ is open iff $q^{-1}(U)$ is open in $X$ — so $\\bar f$ is continuous iff $f$ is!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const Ax = w * 0.24, Ay = 78, Qx = w * 0.24, Qy = 222, Zx = w * 0.75, Zy = 150;
    VT.pill(ctx, Ax, Ay, 'Domain X', '#1e293b', C.sky, '#bae6fd');
    VT.pill(ctx, Qx, Qy, 'Quotient X / ~', '#1e293b', C.violet, '#ddd6fe');
    VT.pill(ctx, Zx, Zy, 'Target Z  (open V)', '#1e293b', C.green, C.mint);
    VT.arrow(ctx, Ax, Ay + 18, Qx, Qy - 18, C.sky, 2.4);
    VT.arrow(ctx, Ax + 46, Ay + 8, Zx - 68, Zy - 10, C.ink, 2.4);
    VT.arrow(ctx, Qx + 56, Qy - 8, Zx - 68, Zy + 10, C.amber, 2.6);
    const p = (u * 2) % 1;
    VT.dot(ctx, VT.lerp(Zx - 68, Ax + 46, p), VT.lerp(Zy - 10, Ay + 8, p), 5.5, C.green);
    VT.dot(ctx, VT.lerp(Zx - 68, Qx + 56, p), VT.lerp(Zy + 10, Qy - 8, p), 5.5, C.amber);
    VT.text(ctx, 'q', Ax - 16, (Ay + Qy) / 2, C.sky, 'right', '700 14px system-ui');
    VT.text(ctx, 'f = f̄ ∘ q', (Ax + Zx) / 2, 92, C.ink, 'center', '700 13px system-ui');
    VT.text(ctx, 'unique continuous f̄', (Qx + Zx) / 2, 210, C.gold, 'center', '700 13px system-ui');
    VT.caption(ctx, w, 'f̄⁻¹(V) open in X/~  ⇔  q⁻¹(f̄⁻¹(V)) = f⁻¹(V) open in X');
  }
});

// 27. 3.18 Quotient Maps & Saturated Sets
registerProofAnim({
  lid: '3.6', bnum: '3.18', modNum: 3, tag: 'Theorem 3.18',
  title: 'Saturated Open Sets: Why p(U) Needs p⁻¹(p(U)) Open',
  proofCue: 'Collapse $[1,2] \\subseteq \\R$ to a single point: an open interval $U$ only cutting partway into $[1,2]$ is NOT saturated, until its saturation $p^{-1}(p(U))$ swallows all of $[1,2]$ (and must spill open past $2$)!',
  steps: [
    S('Collapse A = [1, 2] to one point', 'Let $p\\colon \\R \\to \\R / [1,2]$ collapse the closed interval $[1,2]$ to a single point $*$.'),
    S('Unsaturated open set U', '$U = (0.4, 1.5)$ is open in $\\R$, but $p^{-1}(p(U)) = (0.4, 2]$ is half-closed at $2$ — NOT open in $\\R$!'),
    S('Saturated open set', 'Expanding $U$ to $(0.4, 2.5)$ makes $p^{-1}(p(U)) = U$ open in $\\R$, so $p(U)$ IS open in the quotient!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 64, rx = w - 64, y = h * 0.5, X = v => lx + v / 3 * (rx - lx);
    VT.line(ctx, lx, y, rx, y, '#475569', 3);
    VT.line(ctx, X(1), y, X(2), y, C.amber, 8, null, 12);
    VT.text(ctx, 'Collapsed fiber [1, 2]', X(1.5), y - 28, C.gold, 'center', '700 12.5px system-ui');
    const rEnd = VT.lerp(1.4, 2.55, VT.ease(u)), satEnd = Math.max(2, rEnd), ok = rEnd > 2.02;
    VT.line(ctx, X(0.4), y + 26, X(rEnd), y + 26, C.cyan, 6, null, 10);
    VT.openDot(ctx, X(0.4), y + 26, 5, C.cyan); VT.openDot(ctx, X(rEnd), y + 26, 5, C.cyan);
    VT.line(ctx, X(0.4), y + 54, X(satEnd), y + 54, ok ? C.green : C.red, 6, null, 10);
    VT.openDot(ctx, X(0.4), y + 54, 5, ok ? C.green : C.red);
    ok ? VT.openDot(ctx, X(satEnd), y + 54, 5, C.green) : VT.dot(ctx, X(2), y + 54, 5.5, C.red);
    VT.pill(ctx, w * 0.5, h - 20, ok ? 'p⁻¹(p(U)) = (0.4, ' + rEnd.toFixed(2) + ') is OPEN ⇒ p(U) open in quotient ✓' : 'p⁻¹(p(U)) = (0.4, 2] closed at 2 ⇒ p(U) NOT open!', 'rgba(15,23,42,0.9)', ok ? C.green : C.red, C.ink);
    VT.caption(ctx, w, 'V ⊆ Y is open in quotient  ⇔  its full fiber preimage p⁻¹(V) is open in X');
  }
});

// 28. 3.27 Homogeneity of Topological Groups
registerProofAnim({
  lid: '3.9', bnum: '3.27', modNum: 3, tag: 'Proposition 3.27',
  title: 'Homogeneity of Topological Groups: Left Translation L_g Slides Neighbourhoods',
  proofCue: 'On the circle group $S^1$, watch left multiplication $L_g(z) = gz$ rotate an open arc $U \\ni 1$ homeomorphically onto $gU \\ni g$ anywhere around the group!',
  steps: [
    S('Identity neighbourhood U ∋ e', 'Start with any open neighbourhood $U$ of the identity $e = 1$ in a topological group $G$ (here $S^1$).'),
    S('L_g is a homeomorphism', '$L_g(x) = gx$ is continuous with continuous inverse $L_{g^{-1}}$, hence a homeomorphism $G \\to G$!'),
    S('Local geometry is identical everywhere', 'Every point $g \\in G$ has neighbourhood system $g\\mathcal{N}_e$: topological groups look the same everywhere.')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.55, R = 88;
    VT.circle(ctx, cx, cy, R, 'rgba(148,163,184,0.45)', 2, null, null, 0);
    const drawArc = (ang, col, lbl) => {
      const pts = [];
      for (let i = -20; i <= 20; i++) { const a = ang + i / 20 * 0.36; pts.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); }
      VT.poly(ctx, pts, col, 7, 14);
      VT.dot(ctx, cx + R * Math.cos(ang), cy - R * Math.sin(ang), 6, '#fff', col);
      VT.text(ctx, lbl, cx + (R + 28) * Math.cos(ang), cy - (R + 28) * Math.sin(ang), col, 'center', '700 12.5px system-ui');
    };
    drawArc(0, C.cyan, 'e ∈ U');
    drawArc(0.6 + u * Math.PI * 1.6, C.amber, 'g ∈ gU = L_g(U)');
    VT.caption(ctx, w, 'L_g(x) = g·x  has continuous inverse L_{g⁻¹}, making every topological group homogeneous');
  }
});

// 29. 3.30 Countable Products of Metric Spaces
registerProofAnim({
  lid: '3.10', bnum: '3.30', modNum: 3, tag: 'Theorem 3.30',
  title: 'Metrizing Countable Products: D(x,y) = ∑ 2⁻ⁿ min(1, dₙ(xₙ, yₙ))',
  proofCue: 'Because $\\sum_{n &gt; N} 2^{-n} = 2^{-N} &lt; \\varepsilon/2$, watch how wild differences in coordinates $n &gt; N$ barely move the total weighted sum $D(x,y)$ — matching product-topology cylinders!',
  steps: [
    S('Geometric weights 2⁻ⁿ', 'Cap each metric $\\bar d_n = \\min(1, d_n)$ and weight coordinate $n$ by $2^{-n}$ so $\\sum_{n=1}^\\infty 2^{-n} = 1 &lt; \\infty$.'),
    S('Tail sum ≤ 2⁻ᴺ vanishes', 'Choose $N$ with $2^{-N} &lt; \\varepsilon/2$: regardless of coordinates $n &gt; N$, their total contribution is $&lt; \\varepsilon/2$!'),
    S('Matches product cylinders', 'Controlling just $n = 1, \\dots, N$ keeps $D(x,y) &lt; \\varepsilon$, proving $D$ induces the product topology!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const N = 8, lx = 80, bw = (w - 160) / N, base = h * 0.78, maxH = 155;
    let sum = 0;
    for (let n = 1; n <= N; n++) {
      const wt = Math.pow(2, -n), dbar = n <= 3 ? 0.12 * (1 - VT.ease(u) * 0.8) : (0.5 + 0.5 * Math.sin(u * 12 + n));
      const contrib = wt * dbar; sum += contrib;
      const x = lx + (n - 1) * bw + 6;
      ctx.save(); ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.strokeRect(x, base - wt * maxH * 2, bw - 12, wt * maxH * 2);
      ctx.fillStyle = n <= 3 ? C.green : C.pink; ctx.fillRect(x, base - contrib * maxH * 2, bw - 12, contrib * maxH * 2); ctx.restore();
      VT.text(ctx, `2⁻${n}`, x + (bw - 12) / 2, base + 16, C.slate, 'center', '600 11px system-ui');
    }
    VT.pill(ctx, w * 0.5, h - 18, `First 3 coords small, tail oscillating wildly  ⇒  Total D(x,y) = ${sum.toFixed(3)} (tiny!)`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Exponential weights 2⁻ⁿ make infinite tails invisible, matching finite-coordinate cylinders');
  }
});

// 30. 4.1 Cocountable Topology Sequences Fail
registerProofAnim({
  lid: '4.1', bnum: '4.1', modNum: 4, tag: 'Counterexample 4.1',
  title: 'Cocountable Topology: Every Sequence (xₙ) in (0,∞) Is Blocked from 0',
  proofCue: 'As terms $x_1, x_2, \\dots, x_n$ try to march toward $0$, watch the cocountable open set $U = \\R \\setminus \\{x_k : k \\in \\N\\}$ puncture out every single term while staying an open neighbourhood of $0$!',
  steps: [
    S('0 lies in the closure of (0,∞)', 'Every open $U \\ni 0$ has countable complement, so $U$ must meet uncountable $(0,\\infty)$. Thus $0 \\in \\overline{(0,\\infty)}$.'),
    S('Take ANY sequence (xₙ) ⊆ (0,∞)', 'The entire range $S = \\{x_n : n \\in \\N\\}$ is countable and $0 \\notin S$.'),
    S('U = ℝ \\ S blocks the sequence', '$U = \\R \\setminus S$ has countable complement, contains $0$, and contains NO $x_n$ — so $x_n \\not\\to 0$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const x0 = 120, rx = w - 70, y = h * 0.54;
    VT.line(ctx, 60, y, rx, y, C.green, 5, null, 10);
    VT.dot(ctx, x0, y, 7, C.amber, '#fff'); VT.text(ctx, '0 ∈ U', x0, y + 24, C.gold, 'center', '700 13px system-ui');
    const K = 2 + Math.floor(VT.ease(u) * 8);
    for (let k = 1; k <= K; k++) {
      const px = x0 + (rx - x0) * 0.82 / Math.pow(1.38, k - 1);
      VT.openDot(ctx, px, y, 6, C.red);
      VT.text(ctx, `x${k}`, px, y - 20, C.rose, 'center', '600 11px system-ui');
    }
    VT.pill(ctx, w * 0.52, h - 22, `Punctured out {x₁…x${K}…}:  U = ℝ \\ {xₙ} is open around 0 and misses ALL xₙ!`, 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    VT.caption(ctx, w, 'Sequences have countable range, so cocountable neighbourhoods defeat them');
  }
});

// 31. 4.2 First Uncountable Ordinal [0, omega_1]
registerProofAnim({
  lid: '4.1', bnum: '4.2', modNum: 4, tag: 'Counterexample 4.2',
  title: 'Ordinal Space [0, ω₁]: Countable Suprema Never Reach ω₁',
  proofCue: 'Watch a sequence of countable ordinals $\\alpha_1 &lt; \\alpha_2 &lt; \\cdots &lt; \\omega_1$ climb rightward: because a countable union of countable ordinals is STILL countable, $\\beta = \\sup \\alpha_n &lt; \\omega_1$ builds a wall $(\\beta, \\omega_1]$ blocking $\\alpha_n \\to \\omega_1$!',
  steps: [
    S('ω₁ ∈ [0, ω₁)⁻', 'Every open $(\\beta, \\omega_1]$ ($\\beta &lt; \\omega_1$) meets $[0, \\omega_1)$, so $\\omega_1$ lies in the closure of $[0, \\omega_1)$.'),
    S('Any sequence αₙ < ω₁ stays countable', 'Each $\\alpha_n$ has countably many predecessors, so $\\beta = \\sup_n \\alpha_n = \\bigcup_n \\alpha_n$ is STILL countable ($\\beta &lt; \\omega_1$)!'),
    S('Open interval (β, ω₁] blocks αₙ', 'The open neighbourhood $(\\beta, \\omega_1]$ of $\\omega_1$ contains NO $\\alpha_n$, so no sequence in $[0,\\omega_1)$ converges to $\\omega_1$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 64, rx = w - 80, y = h * 0.52;
    VT.line(ctx, lx, y, rx, y, '#475569', 3);
    VT.dot(ctx, rx, y, 7.5, C.amber, '#fff'); VT.text(ctx, 'ω₁ (uncountable)', rx, y - 26, C.gold, 'center', '800 13px system-ui');
    const K = 2 + Math.floor(VT.ease(u) * 7), supX = lx + (rx - lx) * 0.58;
    for (let k = 1; k <= K; k++) {
      const px = supX - 180 * Math.pow(0.68, k);
      VT.dot(ctx, px, y, 4.5, C.cyan);
    }
    VT.dot(ctx, supX, y, 6, C.pink, '#fff'); VT.text(ctx, 'β = sup αₙ < ω₁', supX, y - 24, C.pink, 'center', '700 12px system-ui');
    VT.line(ctx, supX + 4, y, rx, y, C.green, 7, null, 12);
    VT.pill(ctx, w * 0.5, h - 22, 'Countable union of countable ordinals is countable ⇒ (β, ω₁] misses all αₙ!', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'A net indexed by [0, ω₁) reaches ω₁ easily, while every sequence stalls at β < ω₁');
  }
});

// 32. 4.16 Compactness via Ultrafilters
registerProofAnim({
  lid: '4.6', bnum: '4.16', modNum: 4, tag: 'Theorem 4.16',
  title: 'Compactness ⇔ Every Ultrafilter Converges',
  proofCue: 'If an ultrafilter $\\mathcal{U}$ failed to converge to any $x \\in X$, each $x$ would have an open $U_x \\notin \\mathcal{U}$; extracting a finite subcover $X = U_1 \\cup \\cdots \\cup U_n$ forces ONE $U_k \\in \\mathcal{U}$ — contradiction!',
  steps: [
    S('Suppose 𝒰 misses every point', 'If $\\mathcal{U} \\not\\to x$, some open $U_x \\ni x$ satisfies $U_x \\notin \\mathcal{U}$ (so $X \\setminus U_x \\in \\mathcal{U}$).'),
    S('Extract finite subcover', 'Compactness gives $X = U_{x_1} \\cup \\cdots \\cup U_{x_n}$.'),
    S('Ultrafilter finite-union property', 'Since $X \\in \\mathcal{U}$, an ultrafilter MUST contain at least one $U_{x_k}$ (else $\\bigcap(X\\setminus U_{x_k}) = \\varnothing \\in \\mathcal{U}$), contradiction!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const xs = [w * 0.28, w * 0.5, w * 0.72], cy = h * 0.54;
    const win = Math.floor(u * 3) % 3;
    xs.forEach((cx, i) => {
      const on = i === win;
      VT.circle(ctx, cx, cy, 78, on ? C.amber : C.sky, on ? 3 : 1.6, on ? 'rgba(251,191,36,0.18)' : 'rgba(56,189,248,0.07)', null, on ? 14 : 0);
      VT.text(ctx, `U${i + 1}`, cx, cy, on ? C.gold : C.sky, 'center', '800 15px system-ui');
    });
    VT.pill(ctx, w * 0.5, h - 20, `X = U₁ ∪ U₂ ∪ U₃ ∈ 𝒰  ⇒  Ultrafilter 𝒰 MUST choose one piece (U${win + 1} ∈ 𝒰)!`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'Ultrafilter characterization of compactness powers the 3-line proof of Tychonoff’s Theorem');
  }
});

// 33. 4.18 Sequential & Frechet-Urysohn Hierarchy
registerProofAnim({
  lid: '4.7', bnum: '4.18', modNum: 4, tag: 'Proposition 4.18',
  title: 'Arens Space: Sequential in 2 Generations, Yet Not Fréchet–Urysohn!',
  proofCue: 'Watch rows $x_{n,m} \\to y_n$ (generation 1, cyan) and then $y_n \\to (0,0)$ (generation 2, gold): $(0,0)$ is in the closure of the grid $A = \\{x_{n,m}\\}$, yet NO single sequence in $A$ reaches $(0,0)$ directly!',
  steps: [
    S('1st Countable ⇒ FU ⇒ Sequential', 'Fréchet–Urysohn reaches $\\overline{A}$ in 1 sequential step; sequential spaces may need iterated limits!'),
    S('Generation 1: x_{n,m} → y_n', 'In the Arens space, row $n$ converges to $y_n = (1/n, 0)$, putting each $y_n \\in \\overline{A}$.'),
    S('Generation 2: y_n → (0,0)', 'Then $y_n \\to (0,0)$ puts $(0,0) \\in \\overline{A}$, even though any diagonal sequence in $A$ is blocked from $(0,0)$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const ox = 110, oy = h * 0.76;
    VT.dot(ctx, ox, oy, 7.5, C.amber, '#fff'); VT.text(ctx, '(0,0)', ox - 14, oy + 4, C.gold, 'right', '700 13px system-ui');
    for (let n = 1; n <= 5; n++) {
      const yx = ox + 360 / n;
      VT.dot(ctx, yx, oy, 5.5, C.pink);
      for (let m = 1; m <= 5; m++) {
        const py = oy - 135 / m;
        VT.dot(ctx, yx, py, 3.8, C.cyan, null);
        if (u < 0.55) VT.line(ctx, yx, py, yx, oy, 'rgba(34,211,238,0.2)', 1);
      }
      if (u >= 0.45) VT.arrow(ctx, yx - 6, oy, ox + 12, oy, C.amber, 1.8);
    }
    VT.pill(ctx, w * 0.54, h - 18, u < 0.5 ? 'Stage 1: columns x_{n,m} → y_n ∈ Ā' : 'Stage 2: y_n → (0,0) ∈ Ā (takes 2 sequential steps, not 1!)', 'rgba(15,23,42,0.9)', u < 0.5 ? C.cyan : C.amber, C.ink);
    VT.caption(ctx, w, 'First Countable  ⇒  Fréchet–Urysohn (1-step limits)  ⇒  Sequential (iterated limits)');
  }
});

// 34. 5.5 Second Countable Implies Separable & Lindelof
registerProofAnim({
  lid: '5.2', bnum: '5.5', modNum: 5, tag: 'Theorem 5.5',
  title: 'Second Countable ⇒ Separable & Lindelöf',
  proofCue: 'From a countable basis $\\{B_n\\}$, picking ONE gold dot $x_n \\in B_n$ builds a countable dense set, and picking ONE cover member $U_n \\supseteq B_n$ extracts a countable subcover!',
  steps: [
    S('Countable basis {B₁, B₂, …}', 'Let $\\mathcal{B} = \\{B_n : n \\in \\N\\}$ be a countable basis of nonempty open sets.'),
    S('Pick xₙ ∈ Bₙ ⇒ Separable', 'Every nonempty open $W$ contains some $B_n$, hence contains $x_n \\in D$: so $D = \\{x_n\\}$ is countable dense!'),
    S('Pick Uₙ ⊇ Bₙ ⇒ Lindelöf', 'For each $B_n$ lying inside some $U \\in \\mathcal{U}$, choose ONE $U_n \\supseteq B_n$: then $\\{U_n\\}$ countably covers $X$!')
  ],
  draw(ctx, w, h, u, b, st) {
    VT.clear(ctx, w, h);
    const bs = [[0.24,0.45,42],[0.38,0.58,46],[0.52,0.42,40],[0.64,0.56,48],[0.77,0.46,42]];
    const k = 1 + Math.floor(VT.ease(u) * bs.length);
    bs.forEach(([fx, fy, r], i) => {
      const x = w * fx, y = h * fy, on = i < k;
      if (st >= 2 && on) VT.circle(ctx, x + 6, y - 4, r + 20, C.violet, 1.8, 'rgba(167,139,250,0.08)', [5, 4], 8);
      VT.circle(ctx, x, y, r, on ? C.cyan : '#334155', 2.2, on ? 'rgba(34,211,238,0.12)' : null, null, on ? 10 : 0);
      VT.text(ctx, `B${i + 1}`, x - r + 10, y - r + 10, C.sky, 'left', '700 11px system-ui');
      if (st >= 1 && on) VT.dot(ctx, x, y, 5.5, C.amber, '#fff');
    });
    VT.pill(ctx, w * 0.5, h - 20, st < 2 ? 'Gold dots D = {xₙ ∈ Bₙ} hit every basic open set ⇒ Separable!' : 'Violet cover sets {Uₙ ⊇ Bₙ} cover X countably ⇒ Lindelöf!', 'rgba(15,23,42,0.9)', st < 2 ? C.amber : C.violet, C.ink);
    VT.caption(ctx, w, 'A countable basis simultaneously bounds dense sets and open covers');
  }
});

// 35. 5.12 Cardinal Functions: c(X) <= d(X) <= w(X)
registerProofAnim({
  lid: '5.4', bnum: '5.12', modNum: 5, tag: 'Theorem 5.12',
  title: 'Cellularity ≤ Density: Disjoint Open Sets Trap Distinct Dense Points',
  proofCue: 'Watch pairwise disjoint open intervals $U_1, U_2, \\dots$ appear along the line: each one MUST capture its own private point $p(U_i) \\in D$ from the dense set $D$, injecting $\\mathcal{U} \\hookrightarrow D$!',
  steps: [
    S('Dense set D (e.g. ℚ in ℝ)', 'Let $D \\subseteq X$ be dense with $|D| = d(X)$.'),
    S('Pairwise disjoint open family 𝒰', 'Because $D$ is dense, every nonempty $U \\in \\mathcal{U}$ contains at least one point $p(U) \\in U \\cap D$.'),
    S('Injective map p : 𝒰 ↪ D', 'Disjointness $U \\cap V = \\varnothing$ forces $p(U) \\ne p(V)$, so $|\\mathcal{U}| \\le |D|$, proving $c(X) \\le d(X) \\le w(X)$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 56, rx = w - 56, y = h * 0.54, K = 2 + Math.floor(VT.ease(u) * 5.99), segW = (rx - lx) / K;
    VT.line(ctx, lx, y, rx, y, '#475569', 2);
    for (let i = 0; i < K; i++) {
      const a = lx + i * segW + 8, b = lx + (i + 1) * segW - 8, mid = (a + b) / 2;
      const col = VT.hsl(185 + i * 24, 90, 62);
      VT.line(ctx, a, y, b, y, col, 7, null, 12);
      VT.openDot(ctx, a, y, 4.5, col); VT.openDot(ctx, b, y, 4.5, col);
      VT.dot(ctx, mid, y, 6, C.amber, '#fff');
      VT.text(ctx, `q${i + 1}∈D`, mid, y - 24, C.gold, 'center', '700 11px system-ui');
    }
    VT.pill(ctx, w * 0.5, h - 20, `${K} disjoint open sets  ⇒  ${K} distinct points trapped in D  (|𝒰| ≤ |D|)`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Separable spaces (like ℝ and ℝ^κ for κ ≤ 2^{ℵ₀}) always satisfy the countable chain condition');
  }
});
})();

// ============================================================================
// Studio Pack 3 — 18 Continuous Theorem & Concept Animations (Modules 6 to 8)
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// 36. 6.4 Limit Points in T1 Spaces
registerProofAnim({
  lid: '6.1', bnum: '6.4', modNum: 6, tag: 'Proposition 6.4',
  title: 'Limit Points in T₁ Spaces: Finite Hits Can Be Punctured Out!',
  proofCue: 'Watch why finitely many points $a_1, \\dots, a_k$ inside $U \\ni x$ CANNOT make $x$ a limit point in $T_1$: puncturing them out leaves $V = U \\setminus \\{a_1,\\dots,a_k\\}$ still open and completely empty of $A \\setminus \\{x\\}$!',
  steps: [
    S('Suppose U ∩ (A\\{x}) were finite', 'Assume $X$ is $T_1$ and $U \\ni x$ hit only finitely many points $F = \\{a_1, \\dots, a_k\\}$ of $A \\setminus \\{x\\}$.'),
    S('Finite sets are closed in T₁', 'By Proposition 6.2, $F$ is closed in $X$, so $V = U \\setminus F$ is STILL an open neighbourhood of $x$!'),
    S('Infinite hits required', 'Because $V \\cap (A \\setminus \\{x\\}) = \\varnothing$, $x$ could not be a limit point — proving every $U \\ni x$ hits $A$ infinitely often!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = w * 0.28, rx = w * 0.72, cy = h * 0.54;
    VT.circle(ctx, lx, cy, 74, C.rose, 2.2, 'rgba(244,114,182,0.10)', [5, 4], 10);
    VT.dot(ctx, lx, cy, 6.5, C.amber, '#fff');
    const fin = [[-36,-28],[40,-18],[24,38],[-28,36]];
    fin.forEach(([dx, dy], i) => {
      const gone = u > 0.25 + i * 0.14;
      gone ? VT.openDot(ctx, lx + dx, cy + dy, 6, C.red) : VT.dot(ctx, lx + dx, cy + dy, 5.5, C.cyan);
    });
    VT.text(ctx, 'Finite hits: U \\ {a₁..a₄} is empty!', lx, cy - 92, C.rose, 'center', '700 12px system-ui');
    VT.circle(ctx, rx, cy, 74, C.green, 2.2, 'rgba(52,211,153,0.10)', null, 10);
    VT.dot(ctx, rx, cy, 6.5, C.amber, '#fff');
    for (let n = 1; n <= 18; n++) { const r = 64 / Math.sqrt(n), a = n * 1.1; VT.dot(ctx, rx + r * Math.cos(a), cy + r * Math.sin(a), 3.6, C.green, null); }
    VT.text(ctx, 'Genuine T₁ limit point: ∞ hits!', rx, cy - 92, C.mint, 'center', '700 12px system-ui');
    VT.caption(ctx, w, 'In T₁ spaces, x ∈ A\'  ⇔  every open neighbourhood of x meets A in infinitely many points');
  }
});

// 37. 6.6 Hausdorff Equaliser & Agreement on Dense Set
registerProofAnim({
  lid: '6.2', bnum: '6.6', modNum: 6, tag: 'Corollary 6.6',
  title: 'Hausdorff Rigidity: Agreeing on Dense ℚ Forces f = g Everywhere!',
  proofCue: 'Watch continuous $g$ deform to match continuous $f$ at more and more dense points $d_k \\in D$: because $\\{f = g\\} = (f,g)^{-1}(\\Delta_Y)$ is CLOSED when $Y$ is Hausdorff, matching on $D$ locks $f = g$ across all of $X$!',
  steps: [
    S('Equaliser E = {x : f(x) = g(x)}', 'Pair $(f,g)\\colon X \\to Y \\times Y$: then $E = (f,g)^{-1}(\\Delta_Y)$ is closed because $Y$ is Hausdorff ($\\Delta_Y$ closed)!'),
    S('Pin f = g on dense D', 'If $f(d) = g(d)$ for all $d \\in D$, then $D \\subseteq E$.'),
    S('Closure forces E = X', 'Since $E$ is closed and $D \\subseteq E$, we get $X = \\overline{D} \\subseteq E$, so $f(x) = g(x)$ for EVERY $x \\in X$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(64, 40, w - 128, h - 92, 0, 1, -1.1, 1.1);
    VT.axes(ctx, B);
    const f = x => 0.75 * Math.sin(Math.PI * 1.6 * x + 0.3);
    const err = 1 - VT.ease(u);
    const g = x => f(x) + err * 0.55 * Math.sin(Math.PI * 4 * x);
    VT.plot(ctx, B, f, 0, 1, C.cyan, 3.2);
    VT.plot(ctx, B, g, 0, 1, C.pink, 2.6);
    const N = 4 + Math.floor(VT.ease(u) * 16);
    for (let i = 0; i <= N; i++) { const x = i / N; VT.dot(ctx, B.X(x), B.Y(f(x)), 4, C.amber, null); }
    VT.pill(ctx, w * 0.5, h - 18, err < 0.05 ? 'D ⊆ {f = g} closed  ⇒  X = D̄ ⊆ {f = g}  ⇒  f ≡ g everywhere!' : 'Pinning f = g at dense points forces the closed equaliser {f = g} to grow to X', 'rgba(15,23,42,0.9)', err < 0.05 ? C.green : C.amber, C.ink);
    VT.caption(ctx, w, 'Continuous functions into a Hausdorff space are completely determined by any dense subset');
  }
});

// 38. 6.9 Regularity Closed-Neighbourhood Form
registerProofAnim({
  lid: '6.3', bnum: '6.9', modNum: 6, tag: 'Proposition 6.9',
  title: 'Regularity: Closed-Neighbourhood Buffer x ∈ U ⊆ Ū ⊆ W',
  proofCue: 'Inside any open $W \\ni x$, watch regularity separate $x$ from the closed exterior $F = X \\setminus W$ using disjoint open $U \\ni x$ and $V \\supseteq F$: because $X \\setminus V$ is closed, $\\overline{U}$ is trapped safely inside $W$!',
  steps: [
    S('Given open W ∋ x', 'Put $F = X \\setminus W$, which is closed and does not contain $x$.'),
    S('Separate x from F', 'Regularity gives disjoint open sets $U \\ni x$ and $V \\supseteq F$.'),
    S('Closure buffer Ū ⊆ W', 'Since $U \\subseteq X \\setminus V$ and $X \\setminus V$ is closed, $\\overline{U} \\subseteq X \\setminus V \\subseteq X \\setminus F = W$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.54, p = VT.ease(u);
    VT.circle(ctx, cx, cy, 98, C.sky, 2.5, 'rgba(56,189,248,0.10)', [6, 4], 10);
    VT.text(ctx, 'Open W  (F = X \\ W outside)', cx, cy - 112, C.sky, 'center', '700 12.5px system-ui');
    const rU = VT.lerp(72, 46, p);
    VT.circle(ctx, cx, cy, rU + 6, C.amber, 2.4, 'rgba(251,191,36,0.14)', null, 12);
    VT.circle(ctx, cx, cy, rU, C.green, 2.2, 'rgba(52,211,153,0.2)', [4, 3], 10);
    VT.dot(ctx, cx, cy, 6, '#fff', C.green);
    VT.text(ctx, 'x ∈ U ⊆ Ū ⊆ W', cx, cy + rU + 22, C.gold, 'center', '700 12.5px system-ui');
    VT.caption(ctx, w, 'Regularity  ⇔  every open neighbourhood W of x contains a closed neighbourhood Ū of x');
  }
});

// 39. 6.13 Compact Hausdorff => Normal
registerProofAnim({
  lid: '6.4', bnum: '6.13', modNum: 6, tag: 'Theorem 6.13',
  title: 'Compact Hausdorff ⇒ Normal: Finite-Subcover Separation',
  proofCue: 'Watch pairwise Hausdorff bubbles $(U_i, V_i)$ form around finitely many points of $B$, then unite $U = \\bigcup_{i=1}^n U_i \\supseteq B$ while intersecting $V = \\bigcap_{i=1}^n V_i$ to stay open and disjoint!',
  steps: [
    S('Point vs compact set B', 'For $a \\notin B$ and each $y \\in B$, Hausdorffness gives disjoint open $U_y \\ni y$ and $V_y \\ni a$.'),
    S('Finite subcover + finite intersection', 'Compactness covers $B$ by $U = U_1 \\cup \\cdots \\cup U_n$, while $V = V_1 \\cap \\cdots \\cap V_n$ stays OPEN around $a$ and disjoint from $U$!'),
    S('Repeat for compact A vs B', 'Apply Step 2 to each $a \\in A$ against $B$, then take a finite subcover of compact $A$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const ax = w * 0.26, bx = w * 0.7, cy = h * 0.54, k = 1 + Math.floor(VT.ease(u) * 2.99);
    VT.circle(ctx, ax, cy, 42, C.amber, 2.5, 'rgba(251,191,36,0.18)'); VT.text(ctx, 'A', ax, cy, C.gold, 'center', '800 15px system-ui');
    VT.circle(ctx, bx, cy, 62, C.sky, 2.5, 'rgba(56,189,248,0.16)'); VT.text(ctx, 'B', bx, cy, C.sky, 'center', '800 15px system-ui');
    const pts = [[bx - 32, cy - 28], [bx + 28, cy - 22], [bx - 6, cy + 34]];
    for (let i = 0; i < k; i++) {
      VT.circle(ctx, pts[i][0], pts[i][1], 44, C.green, 1.8, 'rgba(52,211,153,0.10)', [4, 3]);
      VT.circle(ctx, ax, cy, 78 - i * 10, C.violet, 1.8, null, [4, 3]);
    }
    VT.pill(ctx, w * 0.5, h - 20, `V = V₁ ∩ … ∩ V_${k} (open!)  disjoint from  U = U₁ ∪ … ∪ U_${k} ⊇ B`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Compactness turns infinite Hausdorff separations into finite intersections that stay open');
  }
});

// 40. 6.19 Tychonoff Embedding Theorem
registerProofAnim({
  lid: '6.7', bnum: '6.19', modNum: 6, tag: 'Theorem 6.19',
  title: 'Tychonoff Embedding: X ↪ [0,1]^{C(X,[0,1])} Characterises T_{3½}',
  proofCue: 'Move $x$ away from the closed set $F$: because $X$ is Tychonoff, a continuous function $f_F \\in \\mathcal{F}$ fires $f_F(x) = 1$ while keeping $f_F(F) = 0$, opening a coordinate cylinder separating $e(x)$ from $e(F)$ in the cube!',
  steps: [
    S('Evaluation map e(x) = (f(x))_{f∈ℱ}', 'Map $X \\to [0,1]^{\\mathcal{F}}$ using $\\mathcal{F} = C(X, [0,1])$; every coordinate $\\pi_f \\circ e = f$ is continuous!'),
    S('Injectivity via T₁ + T_{3½}', 'For $x \\ne y$, $\\{y\\}$ is closed, so some $f \\in \\mathcal{F}$ has $f(x)=1, f(y)=0 \\implies e(x) \\ne e(y)$.'),
    S('Open onto image', 'Given open $U \\ni x$, pick $f \\in \\mathcal{F}$ with $f(x)=1$ and $f(X \\setminus U)=0$: then $e(U) = e(X) \\cap \\pi_f^{-1}((0,1])$ is open!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = w * 0.25, cy = h * 0.54;
    VT.circle(ctx, lx, cy, 68, C.sky, 2.2, 'rgba(56,189,248,0.10)');
    VT.circle(ctx, lx + 20, cy + 16, 28, C.rose, 2, 'rgba(244,114,182,0.22)');
    VT.text(ctx, 'F', lx + 20, cy + 16, '#fbcfe8', 'center', '700 13px system-ui');
    const px = lx - 26 + 10 * Math.cos(u * 6), py = cy - 22 + 10 * Math.sin(u * 6);
    VT.dot(ctx, px, py, 6, C.amber, '#fff'); VT.text(ctx, 'x∉F', px - 10, py - 12, C.gold, 'right', '700 12px system-ui');
    VT.arrow(ctx, lx + 82, cy, w * 0.5, cy, C.ink, 2.2);
    const s = 145, bx = w * 0.56, by = cy - s / 2;
    ctx.save(); ctx.strokeStyle = C.violet; ctx.lineWidth = 2; ctx.strokeRect(bx, by, s, s);
    ctx.fillStyle = 'rgba(52,211,153,0.16)'; ctx.fillRect(bx, by, s, s * 0.45); ctx.restore();
    VT.dot(ctx, bx + s * (0.4 + 0.25 * Math.sin(u * 5)), by + 16, 6.5, C.amber, '#fff');
    VT.line(ctx, bx + 18, by + s - 12, bx + s - 18, by + s - 12, C.rose, 6);
    VT.text(ctx, 'e(x): f_F(x)=1', bx + s + 10, by + 18, C.gold, 'left', '700 11.5px system-ui');
    VT.text(ctx, 'e(F): f_F(F)=0', bx + s + 10, by + s - 12, C.rose, 'left', '700 11.5px system-ui');
    VT.caption(ctx, w, 'Tychonoff spaces are precisely the subspaces of compact Hausdorff cubes [0,1]^J');
  }
});

// 41. 6.23 Metric Spaces Are Perfectly Normal (T6)
registerProofAnim({
  lid: '6.8', bnum: '6.23', modNum: 6, tag: 'Theorem 6.23',
  title: 'Metric Perfect Normality: Explicit Formula f(x) = d(x,A) / (d(x,A) + d(x,B))',
  proofCue: 'Watch the level curves $f(x) = c$ sweep smoothly from $c = 0$ (exact zero-set $A$) to $c = 1$ (exact one-set $B$) with no dyadic recursion needed!',
  steps: [
    S('Disjoint closed sets A and B', 'In $(X,d)$, $d(x,A) = 0 \\iff x \\in A$ and $d(x,B) = 0 \\iff x \\in B$.'),
    S('Non-vanishing denominator', 'Since $A \\cap B = \\varnothing$, $d(x,A) + d(x,B) &gt; 0$ everywhere on $X$!'),
    S('Exact zero- and one-sets', '$f(x) = \\frac{d(x,A)}{d(x,A)+d(x,B)}$ is continuous with $f^{-1}(0) = A$ and $f^{-1}(1) = B$ ($T_6$)!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const ax = w * 0.28, bx = w * 0.72, cy = h * 0.54, R = 36;
    const c = VT.ease(u);
    for (let k = 1; k <= 7; k++) {
      const lv = k / 8, xMid = VT.lerp(ax, bx, lv);
      VT.line(ctx, xMid, 52, xMid, h - 52, VT.hsl(190 + lv * 140, 85, 60, 0.25), 1.5);
    }
    const curX = VT.lerp(ax, bx, c);
    VT.line(ctx, curX, 46, curX, h - 46, C.amber, 3.2, null, 14);
    VT.circle(ctx, ax, cy, R, C.cyan, 3, 'rgba(34,211,238,0.28)', null, 12); VT.text(ctx, 'A (f=0)', ax, cy, '#04111f', 'center', '800 12px system-ui');
    VT.circle(ctx, bx, cy, R, C.pink, 3, 'rgba(244,114,182,0.28)', null, 12); VT.text(ctx, 'B (f=1)', bx, cy, '#04111f', 'center', '800 12px system-ui');
    VT.pill(ctx, w * 0.5, h - 18, `Level set f(x) = ${c.toFixed(2)}:  f⁻¹(0) = A  and  f⁻¹(1) = B  exactly`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'Every closed set F in a metric space is a G_δ zero-set F = {x : d(x,F) = 0}');
  }
});

// 42. 6.27 Jones' Lemma
registerProofAnim({
  lid: '6.9', bnum: '6.27', modNum: 6, tag: 'Lemma 6.27',
  title: "Jones' Lemma: Normal + Separable Bounds Closed Discrete Sets (2^{|F|} ≤ 2^{|D|})",
  proofCue: 'Cycle through subsets $S \\subseteq F$ of a closed discrete set $F$: normality separates $S$ from $F \\setminus S$ by disjoint open $U_S, V_S$, forcing distinct traces $U_S \\cap D \\subseteq D$ inside the dense set $D$!',
  steps: [
    S('Every S ⊆ F is closed', 'Because $F$ is closed and discrete, BOTH $S$ and $F \\setminus S$ are disjoint closed sets in $X$!'),
    S('Normal separation (U_S, V_S)', 'Normality gives disjoint open sets $U_S \\supseteq S$ and $V_S \\supseteq F \\setminus S$.'),
    S('Inject 𝒫(F) ↪ 𝒫(D)', 'If $S \\ne T$ (say $x \\in S \\setminus T$), then $U_S \\cap V_T$ is nonempty open (contains $x$), so hits dense $D$ in $(U_S \\cap D) \\setminus (U_T \\cap D) \\ne \\varnothing$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const mask = 1 + (Math.floor(u * 14) % 14), yF = h * 0.68, lx = w * 0.2, dx = (w * 0.6) / 3;
    for (let i = 0; i < 40; i++) VT.dot(ctx, 60 + ((i * 67) % 97) / 97 * (w - 120), 50 + ((i * 41) % 53) / 53 * 110, 2.2, C.mint, null);
    for (let k = 0; k < 4; k++) {
      const x = lx + k * dx, inS = (mask >> k) & 1, col = inS ? C.amber : C.sky;
      VT.circle(ctx, x, yF - 24, 42, col, 2, inS ? 'rgba(251,191,36,0.16)' : 'rgba(56,189,248,0.10)', [4, 3]);
      VT.dot(ctx, x, yF, 7, col, '#fff');
      VT.text(ctx, inS ? '∈S' : '∈F\\S', x, yF + 22, col, 'center', '700 11.5px system-ui');
    }
    VT.pill(ctx, w * 0.5, h - 18, `Subset S #${mask} ⊆ F  ↦  unique trace U_S ∩ D ⊆ D  ⇒  2^{|F|} ≤ 2^{|D|}`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
    VT.caption(ctx, w, 'Immediate payoff: separable spaces with |F| = 𝔠 (ℝ_ℓ² and Niemytzki plane) CANNOT be normal!');
  }
});

// 43. 7.5 Compactness via Finite Intersection Property
registerProofAnim({
  lid: '7.2', bnum: '7.5', modNum: 7, tag: 'Theorem 7.5',
  title: 'Compactness ⇔ Finite Intersection Property of Closed Sets',
  proofCue: 'Watch De Morgan flip closed sets $C_i$ (left) into open complements $U_i = X \\setminus C_i$ (right): $C_1 \\cap \\cdots \\cap C_n \\ne \\varnothing$ says $U_1 \\cup \\cdots \\cup U_n \\ne X$!',
  steps: [
    S('Closed family {Cᵢ} with FIP', 'Every finite subfamily $C_{i_1} \\cap \\cdots \\cap C_{i_k}$ has nonempty overlap.'),
    S('Take open complements Uᵢ = X \\ Cᵢ', 'By De Morgan, $C_1 \\cap \\cdots \\cap C_k \\ne \\varnothing \\iff U_1 \\cup \\cdots \\cup U_k \\ne X$ (no finite subcover!).'),
    S('Contrapositive of compactness', 'Compactness forces $\\{U_i\\}$ NOT to cover $X$, meaning $\\bigcap C_i = X \\setminus \\bigcup U_i \\ne \\varnothing$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = w * 0.28, rx = w * 0.72, cy = h * 0.54, k = 1 + Math.floor(VT.ease(u) * 3.99);
    VT.circle(ctx, lx, cy, 82, '#475569', 2); VT.circle(ctx, rx, cy, 82, '#475569', 2);
    for (let i = 0; i < k; i++) {
      const a = i * 1.6, ox = 22 * Math.cos(a), oy = 22 * Math.sin(a);
      VT.circle(ctx, lx + ox, cy + oy, 48, C.amber, 2, 'rgba(251,191,36,0.12)');
      VT.circle(ctx, rx - ox * 1.4, cy - oy * 1.4, 42, C.cyan, 2, 'rgba(34,211,238,0.12)', [4, 3]);
    }
    VT.dot(ctx, lx, cy, 6, C.green, '#fff');
    VT.text(ctx, 'Closed Cᵢ: ⋂ Cᵢ ≠ ∅', lx, cy - 98, C.gold, 'center', '700 12.5px system-ui');
    VT.text(ctx, 'Open X\\Cᵢ: ⋃(X\\Cᵢ) ≠ X', rx, cy - 98, C.cyan, 'center', '700 12.5px system-ui');
    VT.pill(ctx, w * 0.5, h - 18, '⋂ Cᵢ = ∅  ⇔  {X \\ Cᵢ} covers X  (De Morgan duality)', 'rgba(6,78,59,0.9)', C.green, C.mint);
  }
});

// 44. 7.12 Heine-Borel Fails in Infinite Dimensions
registerProofAnim({
  lid: '7.4', bnum: '7.12', modNum: 7, tag: 'Counterexample 7.12',
  title: 'Infinite Dimensions Break Heine–Borel: Unit Vectors eₙ Stay √2 Apart!',
  proofCue: 'In the closed unit ball $\\overline{B}(0,1) \\subseteq \\ell^2$, watch basis vectors $e_1, e_2, e_3, \\dots$ light up around the sphere: every pair has $\\|e_n - e_m\\|_2 = \\sqrt{2}$, so NO convergent subsequence can exist!',
  steps: [
    S('Closed & bounded in ℓ²', 'The unit ball $B = \\{x \\in \\ell^2 : \\|x\\|_2 \\le 1\\}$ is closed and bounded.'),
    S('Orthonormal sequence eₙ ∈ B', 'Consider $e_n = (0, \\dots, 0, 1, 0, \\dots)$: for $n \\ne m$, $\\|e_n - e_m\\|_2 = \\sqrt{1^2 + 1^2} = \\sqrt{2}$!'),
    S('Not totally bounded, not compact', 'Open balls $B(e_n, \\tfrac12)$ are pairwise disjoint, so $(e_n)$ has NO Cauchy subsequence!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.54, R = 86, K = 3 + Math.floor(VT.ease(u) * 9);
    VT.circle(ctx, cx, cy, R, 'rgba(148,163,184,0.35)', 1.5);
    const pts = [];
    for (let i = 0; i < K; i++) { const a = i / K * Math.PI * 2 - Math.PI / 2; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
    for (let i = 0; i < K; i++) for (let j = i + 1; j < K; j++) VT.line(ctx, pts[i][0], pts[i][1], pts[j][0], pts[j][1], 'rgba(244,114,182,0.22)', 1);
    pts.forEach(([x, y], i) => {
      VT.circle(ctx, x, y, 16, C.cyan, 1.5, 'rgba(34,211,238,0.12)');
      VT.dot(ctx, x, y, 5, C.amber);
      VT.text(ctx, `e${i + 1}`, x + (x - cx) * 0.28, y + (y - cy) * 0.28, C.gold, 'center', '700 11px system-ui');
    });
    VT.pill(ctx, cx, h - 18, `${K} orthogonal axes shown:  ‖eₙ − eₘ‖₂ = √2 ≈ 1.414  for ALL n ≠ m!`, 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    VT.caption(ctx, w, 'Closed + bounded ⇒ compact holds in ℝⁿ, and FAILS in every infinite-dimensional normed space');
  }
});

// 45. 7.19 Uniform Continuity Theorem (Heine-Cantor)
registerProofAnim({
  lid: '7.6', bnum: '7.19', modNum: 7, tag: 'Theorem 7.19',
  title: 'Heine–Cantor Theorem: Compactness Upgrades Continuity to Uniform Continuity',
  proofCue: 'Slide a single fixed width $\\delta$ (the Lebesgue number of $\\{f^{-1}(B(y, \\varepsilon/2))\\}$) across the entire compact domain $[a,b]$: even over the steepest slope, $|f(x)-f(x\')|$ stays strictly inside $\\varepsilon$!',
  steps: [
    S('Cover X by preimages of ε/2-balls', 'Fix $\\varepsilon &gt; 0$; $\\mathcal{U} = \\{f^{-1}(B(y, \\varepsilon/2)) : y \\in Y\\}$ is an open cover of compact $X$.'),
    S('Extract Lebesgue number δ > 0', 'By Lemma 7.15, $\\mathcal{U}$ has a single positive Lebesgue number $\\delta &gt; 0$.'),
    S('One δ works everywhere', 'Whenever $d(x, x\') &lt; \\delta$, $\\{x, x\'\\} \\subseteq f^{-1}(B(y, \\varepsilon/2))$ for some $y$, forcing $\\rho(f(x), f(x\')) &lt; \\varepsilon$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(64, 38, w - 128, h - 92, 0, 1, -0.1, 1.15);
    VT.axes(ctx, B);
    const f = x => 0.5 + 0.45 * Math.sin(5 * x) * x;
    VT.plot(ctx, B, f, 0, 1, C.cyan, 3.2);
    const xc = 0.08 + 0.84 * VT.ease(u), del = 0.075, eps = 0.24;
    const yMid = f(xc);
    ctx.save();
    ctx.fillStyle = 'rgba(52,211,153,0.18)'; ctx.strokeStyle = C.green; ctx.lineWidth = 2;
    ctx.fillRect(B.X(xc - del), B.Y(yMid + eps), B.X(xc + del) - B.X(xc - del), B.Y(yMid - eps) - B.Y(yMid + eps));
    ctx.strokeRect(B.X(xc - del), B.Y(yMid + eps), B.X(xc + del) - B.X(xc - del), B.Y(yMid - eps) - B.Y(yMid + eps));
    ctx.restore();
    VT.dot(ctx, B.X(xc), B.Y(yMid), 6, C.amber, '#fff');
    VT.pill(ctx, w * 0.5, h - 18, 'Fixed box of width 2δ × 2ε contains the graph everywhere on compact [a, b] ✓', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Continuous map from ANY compact metric space is automatically uniformly continuous');
  }
});

// 46. 7.20 Distance to a Compact Set Is Attained
registerProofAnim({
  lid: '7.6', bnum: '7.20', modNum: 7, tag: 'Corollary 7.20',
  title: 'Distance to a Compact Set K Is Always Attained at Some y₀ ∈ K',
  proofCue: 'Watch $y$ sweep around the compact kidney shape $K$: because $y \\mapsto d(x,y)$ is continuous and $K$ is compact, EVT guarantees a point $y_0 \\in K$ attaining the exact minimum $d(x, y_0) = d(x, K)$!',
  steps: [
    S('Continuous function φ(y) = d(x, y)', 'Fix $x \\in X$; by the reverse triangle inequality, $\\varphi(y) = d(x,y)$ is continuous on $X$.'),
    S('Restrict φ to nonempty compact K', 'By the Extreme Value Theorem (Theorem 7.18), $\\varphi|_K$ attains its minimum at some $y_0 \\in K$.'),
    S('Positive separation when x ∉ K', 'Thus $d(x, K) = d(x, y_0)$, and if $x \\notin K$ (or disjoint compact $K_1, K_2$), this minimum is strictly $&gt; 0$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const px = w * 0.24, py = h * 0.54, kx = w * 0.66, ky = h * 0.54;
    const Kpt = a => [kx + (78 + 18 * Math.cos(2 * a)) * Math.cos(a), ky + (62 + 12 * Math.sin(3 * a)) * Math.sin(a)];
    const boundary = []; let bestA = 0, bestD = 1e9;
    for (let i = 0; i <= 160; i++) {
      const a = i / 160 * Math.PI * 2, p = Kpt(a); boundary.push(p);
      const d = Math.hypot(p[0] - px, p[1] - py); if (d < bestD) { bestD = d; bestA = a; }
    }
    VT.poly(ctx, boundary, C.sky, 2.6, 12, true, 'rgba(56,189,248,0.14)');
    VT.text(ctx, 'K (compact)', kx + 12, ky, C.sky, 'center', '700 14px system-ui');
    const curP = Kpt(u * Math.PI * 2), optP = Kpt(bestA);
    VT.line(ctx, px, py, curP[0], curP[1], 'rgba(244,114,182,0.55)', 1.6, [4, 3]);
    VT.line(ctx, px, py, optP[0], optP[1], C.green, 3, null, 12);
    VT.circle(ctx, px, py, bestD, 'rgba(52,211,153,0.45)', 1.5, null, [5, 4], 0);
    VT.dot(ctx, px, py, 6.5, C.amber, '#fff'); VT.text(ctx, 'x', px - 14, py, C.gold);
    VT.dot(ctx, curP[0], curP[1], 5, C.pink);
    VT.dot(ctx, optP[0], optP[1], 7, C.green, '#fff'); VT.text(ctx, 'y₀ ∈ K', optP[0] + 12, optP[1] - 12, C.mint, 'left', '700 12px system-ui');
    VT.pill(ctx, w * 0.5, h - 18, 'Minimum d(x, y₀) = d(x, K) > 0 attained on compact K!', 'rgba(6,78,59,0.9)', C.green, C.mint);
  }
});

// 47. 7.32 One-Point Compactification X* = X U {inf}
registerProofAnim({
  lid: '7.10', bnum: '7.32', modNum: 7, tag: 'Theorem 7.32',
  title: 'Alexandroff One-Point Compactification: ℝ* = ℝ ∪ {∞} ≅ S¹',
  proofCue: 'Watch stereographic projection from the north pole $\\infty$ wrap the entire real line $\\R$ onto $S^1 \\setminus \\{\\infty\\}$: outside any compact $[-M, M]$ (cyan), the tails $(-\\infty,-M) \\cup (M,\\infty) \\cup \\{\\infty\\}$ form a clean open arc around $\\infty$!',
  steps: [
    S('Embed ℝ ↪ S¹ \\ {∞}', 'Project each $x \\in \\R$ toward the north pole $N = \\infty$ onto the circle $S^1$.'),
    S('Neighbourhoods of ∞', 'Open sets containing $\\infty$ have the form $X^* \\setminus K$ where $K = [-M, M] \\subseteq \\R$ is compact!'),
    S('Compact Hausdorff iff LCH', '$X^*$ is always compact, and $X^*$ is Hausdorff iff $X$ is locally compact Hausdorff!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, ny = 56, R = 74, cy = ny + R, ly = ny + 2 * R;
    VT.line(ctx, 50, ly, w - 50, ly, '#475569', 2.5);
    VT.circle(ctx, cx, cy, R, C.sky, 2.2, 'rgba(56,189,248,0.08)');
    const M = VT.lerp(60, 190, 0.5 - 0.45 * Math.cos(u * Math.PI * 2));
    VT.line(ctx, cx - M, ly, cx + M, ly, C.cyan, 6, null, 10);
    VT.line(ctx, 50, ly, cx - M, ly, C.amber, 6, null, 10);
    VT.line(ctx, cx + M, ly, w - 50, ly, C.amber, 6, null, 10);
    const proj = x => { const dx = x - cx, dy = 2 * R, t = (4 * R * R) / (dx * dx + dy * dy); return [cx + t * dx, ny + t * dy]; };
    const pL = proj(cx - M), pR = proj(cx + M);
    VT.line(ctx, cx, ny, cx - M, ly, 'rgba(251,191,36,0.4)', 1.4, [4, 3]);
    VT.line(ctx, cx, ny, cx + M, ly, 'rgba(251,191,36,0.4)', 1.4, [4, 3]);
    VT.dot(ctx, pL[0], pL[1], 5, C.amber); VT.dot(ctx, pR[0], pR[1], 5, C.amber);
    VT.dot(ctx, cx, ny, 7.5, C.pink, '#fff'); VT.text(ctx, '∞', cx, ny - 16, '#fbcfe8', 'center', '800 15px system-ui');
    VT.pill(ctx, cx, h - 18, 'Gold tails ℝ \\ [−M, M] ∪ {∞} project to an open arc around ∞ ∈ S¹!', 'rgba(15,23,42,0.9)', C.amber, C.gold);
  }
});

// 48. 7.40 Partition of Unity
registerProofAnim({
  lid: '7.13', bnum: '7.40', modNum: 7, tag: 'Definition 7.40',
  title: 'Partitions of Unity: Smooth Bumps Summing Identically to ∑ ψᵢ(x) ≡ 1',
  proofCue: 'Slide $x$ across the domain: at every point only finitely many subordinate bumps $\\psi_i(x)$ are nonzero, and their heights ALWAYS add up to the flat green ceiling $\\sum \\psi_i(x) = 1$!',
  steps: [
    S('Subordinate to open cover {Uᵢ}', 'Each continuous $\\psi_i\\colon X \\to [0,1]$ has $\\operatorname{supp}(\\psi_i) \\subseteq U_i$.'),
    S('Locally finite family', 'Around any $x$, only finitely many $\\psi_i$ are nonzero, so $\\sum_i \\psi_i(x)$ is a well-defined finite sum!'),
    S('Blends local objects globally', 'Because $\\sum_i \\psi_i(x) \\equiv 1$, $\\sum \\psi_i g_i$ glues local metrics, vector fields, or embeddings seamlessly!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(64, 44, w - 128, h - 96, 0, 1, 0, 1.18);
    VT.axes(ctx, B);
    const bumps = [
      x => x < 0.4 ? Math.pow(Math.cos(x / 0.4 * Math.PI / 2), 2) : 0,
      x => (x > 0.0 && x < 0.8) ? (x <= 0.4 ? Math.pow(Math.sin(x / 0.4 * Math.PI / 2), 2) : Math.pow(Math.cos((x - 0.4) / 0.4 * Math.PI / 2), 2)) : 0,
      x => x > 0.4 ? (x <= 0.8 ? Math.pow(Math.sin((x - 0.4) / 0.4 * Math.PI / 2), 2) : 1) : 0
    ];
    const cols = [C.cyan, C.pink, C.amber];
    bumps.forEach((fn, i) => VT.plot(ctx, B, fn, 0, 1, cols[i], 2.6));
    VT.line(ctx, B.X(0), B.Y(1), B.X(1), B.Y(1), C.green, 3.2, null, 12);
    const xv = VT.ease(u), v0 = bumps[0](xv), v1 = bumps[1](xv), v2 = bumps[2](xv);
    VT.line(ctx, B.X(xv), B.Y(0), B.X(xv), B.Y(1), 'rgba(255,255,255,0.45)', 1.5, [4, 3]);
    bumps.forEach((fn, i) => VT.dot(ctx, B.X(xv), B.Y(fn(xv)), 5.5, cols[i], '#fff'));
    VT.pill(ctx, w * 0.5, h - 18, `x = ${xv.toFixed(2)}:  ψ₁ + ψ₂ + ψ₃ = ${v0.toFixed(2)} + ${v1.toFixed(2)} + ${v2.toFixed(2)} = 1.00`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Paracompact Hausdorff spaces always admit partitions of unity subordinate to any open cover');
  }
});

// 49. 8.2 Four Equivalent Definitions of Connectedness
registerProofAnim({
  lid: '8.1', bnum: '8.2', modNum: 8, tag: 'Theorem 8.2',
  title: 'Connectedness ⇔ No Continuous Surjection X → {0, 1}',
  proofCue: 'On a disconnected two-island space (left), sending one clopen piece to $0$ and the other to $1$ is continuous; on a connected space (right), trying to jump to $\\{0,1\\}$ tears continuity at the boundary!',
  steps: [
    S('Separation X = U ⊔ V', 'Disjoint nonempty open sets $U, V$ covering $X$ make $U = X \\setminus V$ simultaneously open and closed (clopen).'),
    S('Indicator map 1_U : X → {0, 1}', 'Mapping $U \\mapsto 1$ and $V \\mapsto 0$ gives a continuous surjection onto discrete $\\{0,1\\}$!'),
    S('Connected = only constant maps to {0,1}', 'Conversely, any continuous $f\\colon X \\to \\{0,1\\}$ pulls $\\{1\\}$ back to a clopen set, so connected $X$ forces $f$ constant!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = w * 0.27, rx = w * 0.73, yLo = 205, yHi = 95, lift = VT.ease(u) * (yLo - yHi);
    // Disconnected on left
    VT.line(ctx, lx - 85, yLo, lx - 12, yLo, C.cyan, 7, null, 10);
    VT.line(ctx, lx + 12, yLo - lift, lx + 85, yLo - lift, C.amber, 7, null, 10);
    VT.text(ctx, 'Disconnected: maps to {0, 1} ✓', lx, 52, C.gold, 'center', '700 12px system-ui');
    // Connected on right
    VT.line(ctx, rx - 85, yLo, rx, yLo, C.cyan, 7, null, 10);
    VT.line(ctx, rx, yLo - lift, rx + 85, yLo - lift, C.rose, 7, null, 10);
    if (lift > 8) VT.line(ctx, rx, yLo, rx, yLo - lift, C.red, 2, [4, 3]);
    VT.text(ctx, 'Connected: jump tears continuity ✗', rx, 52, C.rose, 'center', '700 12px system-ui');
    VT.pill(ctx, w * 0.5, h - 18, 'X connected  ⇔  only clopen sets are ∅, X  ⇔  every cont. X → {0,1} is constant', 'rgba(15,23,42,0.9)', C.cyan, '#a5f3fc');
  }
});

// 50. 8.8 Intermediate Value Theorem
registerProofAnim({
  lid: '8.2', bnum: '8.8', modNum: 8, tag: 'Corollary 8.8',
  title: 'Intermediate Value Theorem: Connected Image f(X) Hits Every Height r',
  proofCue: 'Sweep the horizontal target line $y = r$ continuously between $f(a)$ and $f(b)$: because $f(X) \\subseteq \\R$ is connected (Theorem 8.7), it is an unbroken interval (Theorem 8.6), guaranteeing an intersection $f(c) = r$!',
  steps: [
    S('Connected domain X', 'Let $X$ be connected (such as $[a,b]$) and $f\\colon X \\to \\R$ continuous.'),
    S('f(X) is an interval in ℝ', 'By Theorem 8.7, $f(X)$ is connected; by Theorem 8.6, $f(X)$ is an interval!'),
    S('Every intermediate r is hit', 'For any $r$ between $f(a)$ and $f(b)$, $r \\in [f(a), f(b)] \\subseteq f(X)$, so $f(c) = r$ for some $c \\in X$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(64, 40, w - 150, h - 92, 0, 1, 0, 1);
    VT.axes(ctx, B);
    const f = x => 0.14 + 0.72 * x + 0.2 * Math.sin(2 * Math.PI * x);
    VT.plot(ctx, B, f, 0, 1, C.sky, 3.4);
    const yx = B.x + B.w + 42;
    VT.line(ctx, yx, B.Y(f(0)), yx, B.Y(f(1)), C.green, 8, null, 14);
    const r = VT.lerp(f(0) + 0.04, f(1) - 0.04, VT.ease(u));
    let cx = 0; for (let i = 0; i <= 400; i++) { const x = i / 400; if (Math.abs(f(x) - r) < Math.abs(f(cx) - r)) cx = x; }
    VT.line(ctx, B.x, B.Y(r), yx, B.Y(r), C.amber, 1.8, [5, 4]);
    VT.dot(ctx, yx, B.Y(r), 6, C.amber);
    VT.dot(ctx, B.X(cx), B.Y(r), 7, C.amber, '#fff');
    VT.pill(ctx, w * 0.5, h - 18, `Target r = ${r.toFixed(2)} ∈ f(X)  ⇒  hit at c = ${cx.toFixed(2)}  (f(c) = r)`, 'rgba(6,78,59,0.9)', C.green, C.mint);
  }
});

// 51. 8.16 Open Connected Sets in R^n Are Path-Connected
registerProofAnim({
  lid: '8.4', bnum: '8.16', modNum: 8, tag: 'Proposition 8.16',
  title: 'Open + Connected in ℝⁿ ⇒ Path-Connected via Overlapping Open Balls',
  proofCue: 'Inside a winding open corridor $U \\subseteq \\R^2$, watch convex open balls link centre-to-centre by straight segments: this makes the path-component of $x_0$ clopen in $U$, hence equal to all of $U$!',
  steps: [
    S('Fix basepoint x₀ ∈ U', 'Let $P = \\{x \\in U : \\text{joinable to } x_0 \\text{ by a path in } U\\}$.'),
    S('Balls are straight-line convex', 'If $x \\in P$ and $B(x,r) \\subseteq U$, straight segments put $B(x,r) \\subseteq P$ ($P$ open!). Likewise $B(z,s) \\subseteq U \\setminus P$ ($U \\setminus P$ open!).'),
    S('Clopen in connected U ⇒ P = U', 'Since $x_0 \\in P$ and $U$ is connected, $P = U$: every point is joined to $x_0$ by a polygonal path!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const wps = [[110,195],[200,95],[330,185],[460,90],[590,175]];
    const K = 1 + Math.floor(VT.ease(u) * (wps.length - 0.01));
    wps.forEach(([x, y]) => VT.circle(ctx, x, y, 56, 'rgba(56,189,248,0.3)', 1.5, 'rgba(56,189,248,0.10)'));
    for (let i = 1; i < wps.length; i++) VT.circle(ctx, (wps[i-1][0]+wps[i][0])/2, (wps[i-1][1]+wps[i][1])/2, 46, 'rgba(56,189,248,0.2)', 1, 'rgba(56,189,248,0.08)');
    VT.poly(ctx, wps.slice(0, K), C.amber, 4, 14);
    wps.slice(0, K).forEach(([x, y], i) => VT.dot(ctx, x, y, 6, i === 0 ? C.green : C.amber, '#fff'));
    VT.text(ctx, 'x₀', wps[0][0] - 14, wps[0][1] + 14, C.mint, 'right', '700 13px system-ui');
    VT.pill(ctx, w * 0.5, h - 18, 'Overlapping open balls chain straight segments into a global polygonal path!', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Openness supplies local path-connectedness, upgrading connectedness to path-connectedness');
  }
});

// 52. 8.27 Cut Points Distinguish Spaces
registerProofAnim({
  lid: '8.8', bnum: '8.27', modNum: 8, tag: 'Theorem 8.27',
  title: 'Cut-Point Invariant: Why [0,1], (0,1), S¹, and Letter T Are All Non-Homeomorphic',
  proofCue: 'Watch a puncture $x$ remove a point from each space and count remaining connected components: $S^1$ has $0$ cut points, $[0,1]$ has $2$ non-cut endpoints, $(0,1)$ has ALL cut points, and `T` has a $3$-component junction!',
  steps: [
    S('Homeomorphisms preserve X \\ {x}', 'If $f\\colon X \\to Y$ is a homeomorphism, $X \\setminus \\{x\\} \\cong Y \\setminus \\{f(x)\\}$ have the same number of components!'),
    S('Compare component counts', 'Removing a point leaves: $1$ piece in $S^1$; $1$ (at $0,1$) or $2$ pieces in $[0,1]$; ALWAYS $2$ pieces in $(0,1)$.'),
    S('Junction degree distinguishes trees', 'Removing the centre of `T` leaves $3$ components — impossible in $[0,1]$, $(0,1)$, or $S^1$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cols = [w * 0.16, w * 0.39, w * 0.62, w * 0.84], cy = h * 0.5;
    const sel = Math.floor(u * 4) % 4;
    // S^1
    VT.circle(ctx, cols[0], cy, 38, sel === 0 ? C.amber : C.sky, 4);
    VT.openDot(ctx, cols[0], cy - 38, 5.5, C.red);
    VT.text(ctx, 'S¹: 0 cut pts', cols[0], cy + 62, C.ink, 'center', '700 11.5px system-ui');
    // [0,1]
    VT.line(ctx, cols[1] - 42, cy, cols[1] + 42, cy, sel === 1 ? C.amber : C.sky, 5);
    VT.openDot(ctx, cols[1] - 42, cy, 5.5, C.green); VT.dot(ctx, cols[1] + 42, cy, 5.5, C.green);
    VT.text(ctx, '[0,1]: 2 non-cut', cols[1], cy + 62, C.ink, 'center', '700 11.5px system-ui');
    // (0,1)
    VT.line(ctx, cols[2] - 42, cy, cols[2] + 42, cy, sel === 2 ? C.amber : C.sky, 5);
    VT.openDot(ctx, cols[2], cy, 5.5, C.red);
    VT.text(ctx, '(0,1): ALL cut', cols[2], cy + 62, C.ink, 'center', '700 11.5px system-ui');
    // T
    VT.line(ctx, cols[3] - 38, cy - 26, cols[3] + 38, cy - 26, sel === 3 ? C.amber : C.sky, 5);
    VT.line(ctx, cols[3], cy - 26, cols[3], cy + 38, sel === 3 ? C.amber : C.sky, 5);
    VT.openDot(ctx, cols[3], cy - 26, 6, C.red);
    VT.text(ctx, 'T: 3-piece cut!', cols[3], cy + 62, C.ink, 'center', '700 11.5px system-ui');
    const msgs = ['S¹ \\ {p} has 1 component for EVERY p', '[0,1] has exactly two points (0 and 1) whose removal leaves 1 component', '(0,1) \\ {p} splits into 2 components for EVERY p', 'Removing the junction of T leaves 3 connected components!'];
    VT.pill(ctx, w * 0.5, h - 18, msgs[sel], 'rgba(15,23,42,0.9)', C.amber, C.gold);
  }
});

// 53. 8.32 Nested Continua
registerProofAnim({
  lid: '8.9', bnum: '8.32', modNum: 8, tag: 'Theorem 8.32',
  title: 'Nested Continua: Decreasing Compact Connected Sets Intersect in a Continuum',
  proofCue: 'Watch nested compact connected thick arcs $K_1 \\supseteq K_2 \\supseteq \\cdots$ squeeze onto the green arc $K = \\bigcap K_n$: if $K$ ever split into $A \\sqcup B$, open normal sleeves $U, V$ would trap some $K_N \\subseteq U \\cup V$, splitting $K_N$!',
  steps: [
    S('Nonempty & compact by FIP', 'For compact Hausdorff connected $K_1 \\supseteq K_2 \\supseteq \\cdots$, Corollary 7.6 ensures $K = \\bigcap K_n$ is nonempty compact.'),
    S('Suppose K = A ⊔ B disconnected', 'Normality of $K_1$ surrounds disjoint closed $A, B$ by disjoint open $U, V$.'),
    S('Compactness traps K_N ⊆ U ∪ V', '$K_n \\setminus (U \\cup V)$ are compact decreasing to $\\varnothing$, so some $K_N \\subseteq U \\cup V$ — separating connected $K_N$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.62, R = 95, K = 1 + Math.floor(VT.ease(u) * 4.99);
    for (let n = 1; n <= K; n++) {
      const th = 36 / n;
      ctx.save(); ctx.strokeStyle = VT.hsl(195 + n * 24, 90, 62, 0.55); ctx.lineWidth = th; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.strokeStyle = C.green; ctx.lineWidth = 4; ctx.shadowColor = C.green; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.restore();
    VT.pill(ctx, cx, h - 20, `Stage K_${K}: compact + Hausdorff + connected preserved in K = ⋂ Kₙ!`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Without compactness this fails: ⋂_{n≥1} ([n, ∞) in ℝ) = ∅');
  }
});
})();

// ============================================================================
// Studio Pack 4 — 19 Continuous Theorem & Concept Animations (Modules 8 to 12)
// ============================================================================
(function () {
const C = VT.C, S = VT.S;

// 54. 8.34 Lakes of Wada
registerProofAnim({
  lid: '8.10', bnum: '8.34', modNum: 8, tag: 'Theorem 8.34',
  title: 'Lakes of Wada: Three Disjoint Open Regions Sharing ONE Common Boundary!',
  proofCue: 'Watch the cyan, pink, and gold canals take turns extending within distance $1/n$ of every remaining dry point: in the limit, the remaining land is a single continuum forming the boundary of ALL THREE lakes at once!',
  steps: [
    S('Three lakes on an island', 'Start with three disjoint open lakes $L_1, L_2, L_3$ on a compact island.'),
    S('Dig alternating 1/n-canals', 'At day $3k+i$, extend a narrow blind canal from lake $L_i$ to come within $1/k$ of every dry point without touching other lakes.'),
    S('Common boundary ∂L₁ = ∂L₂ = ∂L₃', 'Every dry point $x \\in X \\setminus (L_1 \\cup L_2 \\cup L_3)$ has all three lakes arbitrarily close, so $\\partial L_1 = \\partial L_2 = \\partial L_3$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.53, cols = [C.cyan, C.pink, C.amber];
    const turns = 1 + Math.floor(VT.ease(u) * 8);
    for (let k = 0; k < turns; k++) {
      const col = cols[k % 3], r = 24 + k * 10.5;
      const pts = [];
      for (let i = 0; i <= 90; i++) { const a = k * 0.8 + i / 90 * Math.PI * 1.82; pts.push([cx + r * 1.25 * Math.cos(a), cy + r * 0.82 * Math.sin(a)]); }
      VT.poly(ctx, pts, col, 6.5, 10);
    }
    VT.pill(ctx, cx, h - 18, `Canal stage ${turns}: cyan, pink, and gold all come within 1/n of the dry continuum!`, 'rgba(15,23,42,0.9)', C.violet, '#ddd6fe');
    VT.caption(ctx, w, 'Yoneyama (1917): three or more disjoint connected open sets in ℝ² can share the exact same boundary');
  }
});

// 55. 8.37 Jordan Curve Theorem
registerProofAnim({
  lid: '8.12', bnum: '8.37', modNum: 8, tag: 'Theorem 8.37',
  title: 'Jordan Curve Theorem: Simple Closed Curve Splits ℝ² into Inside & Outside',
  proofCue: 'Shoot a ray rightward from the moving test point $p$: crossing the curve $J$ an ODD number of times puts $p$ in the bounded interior, while an EVEN number of crossings puts $p$ in the unbounded exterior!',
  steps: [
    S('Simple closed curve J ≅ S¹', 'Let $J \\subseteq \\R^2$ be a homeomorphic image of $S^1$.'),
    S('Two components ℝ² \\ J = Int ⊔ Ext', '$\\R^2 \\setminus J$ has one bounded connected component (Interior) and one unbounded component (Exterior), both with boundary $J$.'),
    S('Parity ray test', 'Crossing $J$ flips inside $\\leftrightarrow$ outside, so generic ray-crossing parity detects $\\mathrm{Int}(J)$ vs $\\mathrm{Ext}(J)$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.48, cy = h * 0.54;
    const J = a => [cx + (95 + 26 * Math.cos(3 * a)) * Math.cos(a), cy + (72 + 18 * Math.sin(2 * a)) * Math.sin(a)];
    const pts = []; for (let i = 0; i <= 180; i++) pts.push(J(i / 180 * Math.PI * 2));
    VT.poly(ctx, pts, C.cyan, 3.2, 14, true, 'rgba(34,211,238,0.12)');
    const px = VT.lerp(cx - 145, cx + 40, VT.ease(u)), py = cy - 10;
    VT.line(ctx, px, py, w - 36, py, C.amber, 2, [5, 4]);
    // Count crossings of horizontal ray (x >= px, y = py)
    let hits = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      if ((y1 > py) !== (y2 > py)) {
        const xHit = x1 + (py - y1) / (y2 - y1) * (x2 - x1);
        if (xHit > px) { hits++; VT.dot(ctx, xHit, py, 5, C.pink, '#fff'); }
      }
    }
    const inside = (hits % 2) === 1;
    VT.dot(ctx, px, py, 7, inside ? C.green : C.violet, '#fff');
    VT.pill(ctx, w * 0.5, h - 18, `Ray crossings = ${hits} (${inside ? 'ODD ⇒ Bounded Interior' : 'EVEN ⇒ Unbounded Exterior'})`, 'rgba(15,23,42,0.9)', inside ? C.green : C.violet, C.ink);
    VT.caption(ctx, w, 'Every simple closed curve in ℝ² separates the plane into two components with ∂Int = ∂Ext = J');
  }
});

// 56. 9.2 Hilbert Cube Universality for Separable Metric Spaces
registerProofAnim({
  lid: '9.1', bnum: '9.2', modNum: 9, tag: 'Theorem 9.2',
  title: 'The Hilbert Cube [0,1]^ℕ Is Universal for Separable Metric Spaces',
  proofCue: 'Move $x$ inside a separable metric space $(X,d)$ with countable dense set $\\{d_1, d_2, \\dots\\}$: its distances $(\\bar d(x, d_1), \\bar d(x, d_2), \\dots)$ act as GPS trilateration coordinates embedding $X \\hookrightarrow [0,1]^\\N$!',
  steps: [
    S('Cap metric d̄ ≤ 1 & pick dense {dₙ}', 'Replace $d$ by $\\bar d = \\min(1, d)$ and fix a countable dense set $D = \\{d_1, d_2, \\dots\\}$.'),
    S('Distance-radar map F(x) = (d̄(x, dₙ))', 'Each coordinate $x \\mapsto \\bar d(x, d_n) \\in [0,1]$ is continuous, so $F\\colon X \\to [0,1]^\\N$ is continuous!'),
    S('Dense beacons separate x from closed C', 'If $\\bar d(x, C) = r &gt; 0$, pick $d_k \\in B(x, r/3)$: then $\\bar d(x, d_k) &lt; r/3$ while $\\bar d(C, d_k) \\ge 2r/3$, proving $F$ is an embedding!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = w * 0.25, cy = h * 0.54, beacons = [[lx-42,cy-36],[lx+44,cy-28],[lx-30,cy+40],[lx+36,cy+34]];
    VT.circle(ctx, lx, cy, 74, C.sky, 2, 'rgba(56,189,248,0.08)');
    const px = lx + 26 * Math.cos(u * 6), py = cy + 22 * Math.sin(u * 6);
    beacons.forEach(([bx, by], i) => {
      VT.line(ctx, px, py, bx, by, VT.hsl(180 + i * 35, 90, 62, 0.7), 1.6, [4, 3]);
      VT.dot(ctx, bx, by, 5, VT.hsl(180 + i * 35, 90, 62));
    });
    VT.dot(ctx, px, py, 6.5, C.amber, '#fff');
    VT.arrow(ctx, lx + 86, cy, w * 0.5, cy, C.ink, 2.2);
    const rx = w * 0.56, rw = w * 0.34;
    beacons.forEach(([bx, by], i) => {
      const y = 76 + i * 48, v = Math.min(1, Math.hypot(px - bx, py - by) / 110);
      VT.line(ctx, rx, y, rx + rw, y, '#475569', 3);
      VT.dot(ctx, rx + v * rw, y, 6, VT.hsl(180 + i * 35, 90, 62), '#fff');
      VT.text(ctx, `d̄(x, d${i + 1})`, rx - 10, y, C.slate, 'right', '700 11.5px system-ui');
    });
    VT.caption(ctx, w, 'Countable dense GPS beacons embed every separable metric space into [0,1]^ℕ');
  }
});

// 57. 9.8 Smirnov Metrization Theorem
registerProofAnim({
  lid: '9.4', bnum: '9.8', modNum: 9, tag: 'Theorem 9.8',
  title: 'Smirnov Metrization: Paracompact Hausdorff Glues Local Metrics Globally',
  proofCue: 'Watch local metric charts $(U_i, d_i)$ blend smoothly across their overlaps via a locally finite partition of unity $\\psi_i$, turning local metrizability into one global metric!',
  steps: [
    S('Locally metrizable open cover {Uᵢ}', 'Each point has a metrizable open neighbourhood $(U_i, d_i)$.'),
    S('Paracompactness refines locally finitely', 'Refine $\\{U_i\\}$ to a locally finite cover and build $\\sigma$-locally finite basis / partition of unity $\\{\\psi_i\\}$.'),
    S('Nagata–Smirnov finishes', 'Local finiteness keeps sums finite near every point, yielding a global metric on $X$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const xs = [w * 0.28, w * 0.5, w * 0.72], cy = h * 0.54, blend = VT.ease(u);
    xs.forEach((cx, i) => {
      VT.circle(ctx, cx, cy, 78, VT.hsl(190 + i * 45, 90, 62), 2.4, `hsla(${190 + i * 45},90%,60%,${0.08 + 0.1 * blend})`);
      for (let r = 22; r <= 66; r += 22) VT.circle(ctx, cx, cy, r, `hsla(${190 + i * 45},90%,65%,0.3)`, 1, null, [3, 3], 0);
      VT.text(ctx, `(U${i + 1}, d${i + 1})`, cx, cy - 92, VT.hsl(190 + i * 45, 90, 68), 'center', '700 12px system-ui');
    });
    VT.pill(ctx, w * 0.5, h - 18, 'Locally Metrizable + Paracompact + Hausdorff  ⇔  Globally Metrizable!', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Without paracompactness (long line) or Hausdorffness (line with two origins), gluing fails');
  }
});

// 58. 9.12 Alexandrov's Theorem (G_delta Completely Metrizable)
registerProofAnim({
  lid: '9.5', bnum: '9.12', modNum: 9, tag: 'Theorem 9.12',
  title: "Alexandrov's Theorem: Pushing Missing Boundary Points to ∞ Makes G_δ Complete",
  proofCue: 'Watch $\\R \\setminus \\{0\\}$ bend upward along $y = 1/x$ into a closed hyperbola inside complete $\\R^2$: a Cauchy sequence $1/n \\to 0$ now shoots off to $\\infty$ along $y = n$, so it is NO LONGER Cauchy in the new complete metric!',
  steps: [
    S('Incomplete metric on ℝ \\ {0}', 'With $|x - y|$, $x_n = 1/n$ is Cauchy in $\\R \\setminus \\{0\\}$ trying to converge to the missing hole $0$.'),
    S('Blow up the hole via 1/d(x, X\\U)', 'Embed $U = \\R \\setminus \\{0\\} \\hookrightarrow \\R^2$ via $x \\mapsto (x, 1/x)$ — its image $\\{xy = 1\\}$ is CLOSED in complete $\\R^2$!'),
    S('General G_δ = ⋂ Uₙ', 'Embedding $G = \\bigcap U_n \\hookrightarrow X \\times \\R^\\N$ via $x \\mapsto (x, 1/d(x, X\\setminus U_n))_n$ makes $G$ closed in a complete space!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(70, 36, w - 140, h - 88, -2, 2, -3.5, 3.5);
    VT.axes(ctx, B);
    const m = VT.ease(u);
    VT.plot(ctx, B, x => m / x, 0.28, 2, C.cyan, 3.2);
    VT.plot(ctx, B, x => m / x, -2, -0.28, C.cyan, 3.2);
    VT.openDot(ctx, B.X(0), B.Y(0), 6, C.red);
    for (let n = 1; n <= 3; n++) { const x = 1 / n; VT.dot(ctx, B.X(x), B.Y(m * n), 5.5, C.amber, '#fff'); }
    VT.pill(ctx, w * 0.5, h - 18, m < 0.15 ? 'Flat ℝ \\ {0}: 1/n is Cauchy aiming at the hole 0' : 'Closed graph y = 1/x in ℝ²: points near 0 are pushed to ∞ ⇒ COMPLETE!', 'rgba(15,23,42,0.9)', m < 0.15 ? C.red : C.green, C.ink);
    VT.caption(ctx, w, 'A subspace of a complete metric space is completely metrizable  ⇔  it is a G_δ set');
  }
});

// 59. 9.18 Topological Manifolds & Coordinate Charts
registerProofAnim({
  lid: '9.7', bnum: '9.18', modNum: 9, tag: 'Definition 9.18',
  title: 'Topological Manifolds: Overlapping Charts & Transition Homeomorphisms',
  proofCue: 'Watch a point $p \\in U_1 \\cap U_2$ on the manifold map down via chart $\\varphi_1$ and across via $\\varphi_2 \\circ \\varphi_1^{-1}$ to chart $\\varphi_2$: Hausdorff + 2nd countable + charts guarantees metrizability!',
  steps: [
    S('Locally Euclidean charts (Uᵢ, φᵢ)', 'Every point has an open neighbourhood $U_i$ homeomorphic via $\\varphi_i$ to an open ball in $\\R^n$.'),
    S('Transition map φ₂ ∘ φ₁⁻¹', 'On overlaps $U_1 \\cap U_2$, $\\varphi_2 \\circ \\varphi_1^{-1}\\colon \\varphi_1(U_1 \\cap U_2) \\to \\varphi_2(U_1 \\cap U_2)$ is a homeomorphism in $\\R^n$!'),
    S('Hausdorff + 2nd Countable ⇒ Metrizable', 'Both global hypotheses are required (excluding the line with two origins and the long line) and give Urysohn metrizability!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const mx = w * 0.5, my = 86, lx = w * 0.24, rx = w * 0.76, cy = 222;
    VT.circle(ctx, mx - 28, my, 48, C.cyan, 2.2, 'rgba(34,211,238,0.14)');
    VT.circle(ctx, mx + 28, my, 48, C.pink, 2.2, 'rgba(244,114,182,0.14)');
    const px = mx + 10 * Math.cos(u * 6), py = my + 16 * Math.sin(u * 6);
    VT.dot(ctx, px, py, 6, C.amber, '#fff');
    VT.circle(ctx, lx, cy, 44, C.cyan, 2.2, 'rgba(34,211,238,0.12)'); VT.text(ctx, 'φ₁(U₁) ⊆ ℝⁿ', lx, cy + 58, C.cyan, 'center', '700 11.5px system-ui');
    VT.circle(ctx, rx, cy, 44, C.pink, 2.2, 'rgba(244,114,182,0.12)'); VT.text(ctx, 'φ₂(U₂) ⊆ ℝⁿ', rx, cy + 58, C.pink, 'center', '700 11.5px system-ui');
    VT.arrow(ctx, mx - 46, my + 36, lx + 20, cy - 38, C.cyan, 2);
    VT.arrow(ctx, mx + 46, my + 36, rx - 20, cy - 38, C.pink, 2);
    VT.arrow(ctx, lx + 52, cy, rx - 52, cy, C.amber, 2.4);
    VT.dot(ctx, lx + (px - mx) * 1.1, cy + (py - my) * 0.8, 5.5, C.amber);
    VT.dot(ctx, rx + (px - mx) * 1.1, cy - (py - my) * 0.8, 5.5, C.amber);
    VT.text(ctx, 'φ₂ ∘ φ₁⁻¹ (transition homeomorphism)', mx, cy - 16, C.gold, 'center', '700 12px system-ui');
    VT.caption(ctx, w, 'Manifold M = Hausdorff + Second Countable + Locally Euclidean');
  }
});

// 60. 10.3 Pointwise Limits Break Continuity
registerProofAnim({
  lid: '10.1', bnum: '10.3', modNum: 10, tag: 'Counterexample 10.3',
  title: 'Pointwise Convergence Breaks Continuity: fₙ(x) = xⁿ on [0, 1]',
  proofCue: 'Watch $f_n(x) = x^n$ flatten toward $0$ on $[0, 1)$ while remaining pinned at $f_n(1) = 1$: the sup-distance $\\sup |f_n(x) - f(x)| = 1$ NEVER shrinks, tearing a jump discontinuity at $x = 1$!',
  steps: [
    S('Smooth functions fₙ(x) = xⁿ', 'Every $f_n(x) = x^n$ is continuous (even polynomial!) on compact $[0,1]$.'),
    S('Pointwise limit jumps at x = 1', 'For $0 \\le x &lt; 1$, $x^n \\to 0$, whereas $1^n = 1$: the pointwise limit $f$ is discontinuous at $1$!'),
    S('Why uniform convergence fails', '$\\sup_{x \\in [0,1]} |x^n - f(x)| = \\sup_{x &lt; 1} x^n = 1 \\not\\to 0$, confirming Theorem 10.2 needs UNIFORM convergence!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(68, 40, w - 136, h - 94, 0, 1.03, -0.08, 1.12);
    VT.axes(ctx, B);
    const n = 1 + Math.floor(VT.ease(u) * 29);
    for (let k = 1; k <= Math.min(n, 6); k++) VT.plot(ctx, B, x => Math.pow(x, k * 3), 0, 1, 'rgba(56,189,248,0.25)', 1.4);
    VT.plot(ctx, B, x => Math.pow(x, n), 0, 1, C.cyan, 3.2);
    VT.line(ctx, B.X(0), B.Y(0), B.X(1), B.Y(0), C.rose, 2.5, [5, 4]);
    VT.openDot(ctx, B.X(1), B.Y(0), 5.5, C.rose);
    VT.dot(ctx, B.X(1), B.Y(1), 7, C.amber, '#fff');
    VT.pill(ctx, w * 0.5, h - 18, `n = ${n}:  x^${n} → 0 on [0,1)  but  1^${n} = 1   (sup error = 1 ≠ 0!)`, 'rgba(127,29,29,0.9)', C.red, '#fecaca');
    VT.caption(ctx, w, 'Pointwise convergence allows curves to steepen unboundedly and snap');
  }
});

// 61. 10.9 Compact-Open Topology V(K, U)
registerProofAnim({
  lid: '10.3', bnum: '10.9', modNum: 10, tag: 'Theorem 10.9',
  title: 'Compact-Open Gate V(K, U) = Uniform Convergence on Compact Sets',
  proofCue: 'Over the compact interval $K \\subseteq X$, watch the green open window $U \\subseteq Y$ trap $f(K)$ with positive clearance $\\varepsilon = d(f(K), Y \\setminus U) &gt; 0$: any $g$ within $\\varepsilon$ of $f$ on $K$ passes cleanly through the gate $V(K,U)$!',
  steps: [
    S('Subbasic gate V(K, U)', '$V(K, U) = \\{g \\in C(X,Y) : g(K) \\subseteq U\\}$ requires $g$ to thread compact $K$ through open $U$.'),
    S('Positive clearance ε > 0', 'Since $f(K)$ is compact inside open $U$, $\\varepsilon = d(f(K), Y \\setminus U) &gt; 0$ (Corollary 7.20).'),
    S('Matches compact-uniform ball', 'Thus $B_K(f, \\varepsilon) = \\{g : \\sup_{x \\in K} d(g(x), f(x)) &lt; \\varepsilon\\} \\subseteq V(K,U)$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(64, 38, w - 128, h - 92, 0, 1, 0, 1);
    VT.axes(ctx, B);
    ctx.save(); ctx.fillStyle = 'rgba(52,211,153,0.16)'; ctx.strokeStyle = C.green; ctx.lineWidth = 2;
    ctx.fillRect(B.X(0.28), B.Y(0.82), B.X(0.72) - B.X(0.28), B.Y(0.22) - B.Y(0.82));
    ctx.strokeRect(B.X(0.28), B.Y(0.82), B.X(0.72) - B.X(0.28), B.Y(0.22) - B.Y(0.82)); ctx.restore();
    VT.line(ctx, B.X(0.28), B.Y(0), B.X(0.72), B.Y(0), C.amber, 6);
    VT.text(ctx, 'Compact K', B.X(0.5), B.Y(0) + 18, C.gold, 'center', '700 12px system-ui');
    VT.text(ctx, 'Gate K × U', B.X(0.5), B.Y(0.82) - 12, C.mint, 'center', '700 12px system-ui');
    const f = x => 0.48 + 0.16 * Math.sin(5 * x);
    const g = x => f(x) + 0.11 * Math.sin(9 * x + u * 8);
    VT.plot(ctx, B, f, 0, 1, C.cyan, 3);
    VT.plot(ctx, B, g, 0, 1, C.pink, 2.4);
    VT.pill(ctx, w * 0.5, h - 18, 'sup_{x∈K} |g(x) − f(x)| < ε  ⇒  g(K) ⊆ U  ⇒  g ∈ V(K, U) ✓', 'rgba(6,78,59,0.9)', C.green, C.mint);
  }
});

// 62. 10.14 Peano Existence Theorem (Euler Polygons)
registerProofAnim({
  lid: '10.4', bnum: '10.14', modNum: 10, tag: 'Corollary 10.14',
  title: 'Peano Existence Theorem: Equicontinuous Euler Polygons Solve y\' = f(t, y)',
  proofCue: 'Without ANY Lipschitz assumption on continuous $f(t,y)$, watch the piecewise-linear Euler polygons $y_n$ (all sharing slope bound $|f| \\le M$) refine and extract a uniformly convergent subsequence by Arzelà–Ascoli!',
  steps: [
    S('Piecewise-linear Euler polygons yₙ', 'Step across mesh $h/n$ following the direction field slope $f(t_k, y_n(t_k))$.'),
    S('Uniformly bounded & Lipschitz M', 'Since $|f| \\le M$ on compact $R$, every $y_n$ satisfies $|y_n(t) - y_n(s)| \\le M|t - s|$ (equicontinuous!).'),
    S('Arzelà–Ascoli extracts a solution', 'A uniformly convergent subsequence $y_{n_j} \\to y$ passes under the integral sign to solve $y\' = f(t,y)$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const B = VT.box(64, 38, w - 128, h - 92, 0, 1.5, -0.2, 2.2);
    VT.axes(ctx, B);
    const F = (t, y) => Math.cos(t * 2) + 0.35 * y;
    for (let gx = 0.1; gx <= 1.45; gx += 0.22) for (let gy = 0.1; gy <= 2.0; gy += 0.35) {
      const sl = F(gx, gy), dx = 0.055, dy = sl * dx;
      VT.line(ctx, B.X(gx - dx), B.Y(gy - dy), B.X(gx + dx), B.Y(gy + dy), 'rgba(148,163,184,0.32)', 1.2);
    }
    const steps = 2 + Math.floor(VT.ease(u) * 22);
    const euler = N => {
      const pts = [[B.X(0), B.Y(0.3)]]; let t = 0, y = 0.3, dt = 1.45 / N;
      for (let i = 0; i < N; i++) { y += dt * F(t, y); t += dt; pts.push([B.X(t), B.Y(y)]); }
      return pts;
    };
    VT.poly(ctx, euler(120), 'rgba(52,211,153,0.75)', 4, 14);
    VT.poly(ctx, euler(steps), C.amber, 2.6, 10);
    VT.pill(ctx, w * 0.5, h - 18, `Euler mesh N = ${steps}:  all polygons share Lipschitz constant M ⇒ Arzelà–Ascoli applies!`, 'rgba(15,23,42,0.9)', C.amber, C.gold);
  }
});

// 63. 11.1 Uniformities & Entourages
registerProofAnim({
  lid: '11.1', bnum: '11.1', modNum: 11, tag: 'Definition 11.1',
  title: 'Uniform Spaces: Entourage Ribbons V_ε Around the Diagonal & W ∘ W ⊆ V',
  proofCue: 'In $X \\times X$, watch the half-width entourage $W = V_{\\varepsilon/2}$ (gold) sit inside $V = V_\\varepsilon$ (cyan) around the diagonal $\\Delta$: composing $(x,y) \\in W$ and $(y,z) \\in W$ lands $(x,z) \\in W \\circ W \\subseteq V$, generalizing the triangle inequality!',
  steps: [
    S('Entourages V ⊇ Δ in X × X', 'Uniform closeness is encoded by neighbourhoods $V$ of the diagonal $\\Delta = \\{(x,x)\\}$.'),
    S('Square-root axiom W ∘ W ⊆ V', 'Every entourage $V$ contains a smaller entourage $W$ with $W \\circ W = \\{(x,z) : \\exists y,\\ (x,y),(y,z) \\in W\\} \\subseteq V$.'),
    S('Uniform continuity & Cauchyness', 'Without needing a numerical metric, entourages define uniform continuity $(f\\times f)(U) \\subseteq V$ and Cauchy filters!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const s = Math.min(h - 86, 185), x0 = w * 0.5 - s / 2, y0 = 38;
    ctx.save(); ctx.strokeStyle = '#475569'; ctx.strokeRect(x0, y0, s, s);
    ctx.beginPath(); ctx.rect(x0, y0, s, s); ctx.clip();
    const e = VT.lerp(46, 26, 0.5 - 0.5 * Math.cos(u * Math.PI * 2));
    VT.line(ctx, x0, y0 + s, x0 + s, y0, 'rgba(34,211,238,0.22)', e * 2);
    VT.line(ctx, x0, y0 + s, x0 + s, y0, 'rgba(251,191,36,0.28)', e);
    VT.line(ctx, x0, y0 + s, x0 + s, y0, C.pink, 2.5);
    ctx.restore();
    VT.text(ctx, 'V (outer cyan) ⊇ W ∘ W   ·   W (inner gold) ⊇ Δ', w * 0.5, y0 + s + 22, C.gold, 'center', '700 12.5px system-ui');
    VT.caption(ctx, w, 'A space is uniformizable  ⇔  it is completely regular (Theorem 11.3)');
  }
});

// 64. 11.12 Banach-Alaoglu Theorem
registerProofAnim({
  lid: '11.4', bnum: '11.12', modNum: 11, tag: 'Theorem 11.12',
  title: 'Banach–Alaoglu Theorem: Dual Unit Ball B* Closed Inside ∏_{|z| ≤ ‖v‖}',
  proofCue: 'Even though the norm unit ball fails compactness in $\\infty$-D (Counterexample 7.12), watch $B^*$ embed into the Tychonoff product of compact discs $D_v = \\{|\\lambda| \\le \\|v\\|\\}$ as a closed linearity slice — making $B^*$ weak*-compact!',
  steps: [
    S('Evaluate φ ∈ B* at each vector v', 'Since $|\\phi(v)| \\le \\|\\phi\\|\\,\\|v\\| \\le \\|v\\|$, each coordinate $\\phi(v)$ lies in the compact disc $D_v = [-\\|v\\|, \\|v\\|]$.'),
    S('Tychonoff product P = ∏_{v∈V} D_v', 'By Tychonoff’s Theorem, $P$ is compact, and the product topology induces the weak* topology on $B^*$!'),
    S('Linearity equations are closed', 'Constraints $\\phi(\\alpha u + \\beta v) = \\alpha\\phi(u) + \\beta\\phi(v)$ test only $3$ coordinates at once, cutting out a CLOSED (hence compact!) subset $B^* \\subseteq P$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const xs = [w * 0.22, w * 0.42, w * 0.62, w * 0.82], cy = h * 0.52, rs = [38, 52, 32, 46];
    xs.forEach((cx, i) => {
      VT.circle(ctx, cx, cy, rs[i], C.sky, 2, 'rgba(56,189,248,0.10)');
      const a = u * 5 + i * 1.3;
      VT.dot(ctx, cx + rs[i] * 0.65 * Math.cos(a), cy + rs[i] * 0.65 * Math.sin(a), 5.5, C.amber, '#fff');
      VT.text(ctx, `D_{v${i + 1}}`, cx, cy + rs[i] + 18, C.sky, 'center', '700 11.5px system-ui');
    });
    VT.line(ctx, xs[0], cy, xs[3], cy, 'rgba(52,211,153,0.45)', 3, [6, 4]);
    VT.pill(ctx, w * 0.5, h - 18, 'Closed linear subspace slice inside Tychonoff compact ∏ D_v  ⇒  B* is weak*-compact!', 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Coarsening the norm topology to weak* restores compactness of the dual unit ball');
  }
});

// 65. 11.15 Birkhoff-Kakutani Metrization of Topological Groups
registerProofAnim({
  lid: '11.5', bnum: '11.15', modNum: 11, tag: 'Theorem 11.15',
  title: 'Birkhoff–Kakutani: First-Countable T₀ Topological Groups Are Metrizable!',
  proofCue: 'Watch nested symmetric neighbourhoods $V_{n+1} \\cdot V_{n+1} \\subseteq V_n$ shrink around the identity $e \\in G$: just $1$st countability at $e$ + group translation builds a left-invariant metric $d(gx, gy) = d(x,y)$ on ALL of $G$!',
  steps: [
    S('Countable local base at e alone', 'In a $T_0$ (hence Hausdorff & Tychonoff!) group $G$, shrink a local base at $e$ so $V_n = V_n^{-1}$ and $V_{n+1}^3 \\subseteq V_n$.'),
    S('Dyadic Urysohn gauge around e', 'Interpolate $U_r$ for dyadic $r = k/2^n$ using $U_{k/2^n} \\cdot V_{n+1} \\subseteq U_{(k+1)/2^n}$ to measure distance from $e$.'),
    S('Left-invariant metric', 'Setting $d(x,y) = \\sup_z |f(x^{-1}z) - f(y^{-1}z)|$ gives a left-invariant metric inducing the group topology!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const ex = w * 0.34, gx = w * 0.68, cy = h * 0.54, K = 2 + Math.floor(VT.ease(u) * 3.99);
    for (let n = 1; n <= K; n++) {
      const r = 82 / Math.pow(1.55, n - 1), col = VT.hsl(185 + n * 28, 90, 62);
      VT.circle(ctx, ex, cy, r, col, 2.2, 'rgba(34,211,238,0.06)');
      VT.circle(ctx, gx, cy, r, col, 2.2, 'rgba(251,191,36,0.06)');
    }
    VT.dot(ctx, ex, cy, 5.5, C.cyan, '#fff'); VT.text(ctx, 'e: Vₙ₊₁² ⊆ Vₙ', ex, cy + 98, C.cyan, 'center', '700 12px system-ui');
    VT.dot(ctx, gx, cy, 5.5, C.amber, '#fff'); VT.text(ctx, 'g: g·Vₙ (translated!)', gx, cy + 98, C.gold, 'center', '700 12px system-ui');
    VT.arrow(ctx, ex + 90, cy, gx - 90, cy, C.green, 2.4);
    VT.text(ctx, 'L_g is an isometry!', (ex + gx) / 2, cy - 16, C.mint, 'center', '700 12px system-ui');
    VT.caption(ctx, w, 'Group structure upgrades T₀ + first-countable directly to metrizable');
  }
});

// 66. 11.18 Lebesgue Covering Dimension
registerProofAnim({
  lid: '11.6', bnum: '11.18', modNum: 11, tag: 'Theorem 11.18',
  title: 'Lebesgue Covering Dimension dim([0,1]²) = 2: Staggered Brick Covers',
  proofCue: 'Morph an aligned grid cover (where $4$ squares meet at corners: order $3$) into a staggered brick wall: now at most $3 = 2 + 1$ open bricks ever overlap at any point, witnessing $\\dim([0,1]^2) = 2$!',
  steps: [
    S('Aligned grid has overlap 4', 'Four open squares meeting at a "+" corner have multiplicity $4$ (order $4 - 1 = 3$).'),
    S('Stagger alternate rows like bricks', 'Shifting odd rows by half a brick splits every $4$-corner into two $3$-junctions ("T"-joints)!'),
    S('Order n = 2 is minimal', 'Every open cover of $[0,1]^n$ refines to multiplicity $\\le n+1$ (and no smaller, by Sperner/Brouwer), so $\\dim([0,1]^n) = n$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const shift = VT.ease(u) * 44, bw = 88, bh = 46, x0 = w * 0.5 - 176, y0 = 56;
    for (let r = 0; r < 4; r++) {
      const off = (r % 2 === 1) ? shift : 0;
      for (let c = 0; c < 4; c++) {
        const x = x0 + c * bw + off * 0.5 - shift * 0.25, y = y0 + r * bh;
        ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.12)'; ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
        ctx.fillRect(x - 3, y - 3, bw + 6, bh + 6); ctx.strokeRect(x - 3, y - 3, bw + 6, bh + 6); ctx.restore();
      }
    }
    const maxMeet = shift > 14 ? 3 : 4;
    VT.pill(ctx, w * 0.5, h - 18, maxMeet === 4 ? 'Aligned grid: 4 sets meet at corners (multiplicity 4)' : 'Staggered bricks: at most 3 = dim + 1 sets meet anywhere! ⇒ dim([0,1]²) = 2', 'rgba(15,23,42,0.9)', maxMeet === 3 ? C.green : C.amber, C.ink);
    VT.caption(ctx, w, 'Lebesgue covering dimension counts the minimum overlap (minus 1) of arbitrarily fine open covers');
  }
});

// 67. 11.21 Hausdorff Dimension (Koch Curve)
registerProofAnim({
  lid: '11.7', bnum: '11.21', modNum: 11, tag: 'Definition 11.21',
  title: 'Fractal Hausdorff Dimension: Koch Curve dim_H = ln 4 / ln 3 ≈ 1.2619',
  proofCue: 'Watch each segment split into $N = 4$ self-similar copies scaled by $r = 1/3$: topological covering dimension stays $1$, while length $(4/3)^k \\to \\infty$ and $N r^s = 1 \\implies s = \\ln 4 / \\ln 3$!',
  steps: [
    S('Replace middle third by 2 sides', 'Each step replaces $1$ segment by $4$ segments of scale $1/3$, multiplying length by $4/3$.'),
    S('Topological dim = 1, length = ∞', 'As an arc homeomorphic to $[0,1]$, $\\dim_{\\mathrm{top}} = 1$, yet arc-length $(4/3)^k \\to \\infty$!'),
    S('Self-similarity law 4 · (1/3)^s = 1', 'Covering at scale $\\varepsilon = 3^{-k}$ takes $4^k$ balls: $4^k (3^{-k})^s = 1 \\iff s = \\frac{\\ln 4}{\\ln 3} \\approx 1.2619$!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lvl = Math.min(4, Math.floor(VT.ease(u) * 4.99));
    let pts = [[70, h * 0.68], [w - 70, h * 0.68]];
    for (let l = 0; l < lvl; l++) {
      const nxt = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], dx = (x2 - x1) / 3, dy = (y2 - y1) / 3;
        const ax = x1 + dx, ay = y1 + dy, bx = x1 + 2 * dx, by = y1 + 2 * dy;
        const px = ax + dx * 0.5 + dy * 0.866, py = ay + dy * 0.5 - dx * 0.866;
        nxt.push([ax, ay], [px, py], [bx, by], [x2, y2]);
      }
      pts = nxt;
    }
    VT.poly(ctx, pts, C.cyan, 2.4, 12);
    VT.pill(ctx, w * 0.5, h - 18, `Stage ${lvl}: ${Math.pow(4, lvl)} pieces of scale 3⁻${lvl}  ·  length (4/3)^${lvl} = ${Math.pow(4 / 3, lvl).toFixed(2)}  ·  dim_H = ln 4 / ln 3 ≈ 1.262`, 'rgba(15,23,42,0.9)', C.cyan, '#a5f3fc');
    VT.caption(ctx, w, 'Topological dimension is a homeomorphism invariant (dim = 1); Hausdorff dimension is metric');
  }
});

// 68. 11.23 Finite Spaces Are Preorders
registerProofAnim({
  lid: '11.8', bnum: '11.23', modNum: 11, tag: 'Theorem 11.23',
  title: 'Alexandroff Duality: Minimal Open Upper Cones U_x = ↑x in Finite Spaces',
  proofCue: 'Cycle the active base point $x$ through the poset: in any finite space, intersecting all open sets containing $x$ produces a minimal open neighbourhood $U_x = \\uparrow x$, turning topology into order theory!',
  steps: [
    S('Minimal open neighbourhood U_x', 'Finiteness makes $U_x = \\bigcap\\{U \\text{ open} : x \\in U\\}$ a FINITE intersection, hence open!'),
    S('Preorder x ≤ y ⇔ y ∈ U_x', 'Open sets are precisely the upward-closed sets ($x \\in U, x \\le y \\implies y \\in U_x \\subseteq U$).'),
    S('T₀ ⇔ Partial Order, T₁ ⇔ Discrete', 'Antisymmetry holds iff $X$ is $T_0$; and $T_1$ forces $U_x = \\{x\\}$, making every finite $T_1$ space discrete!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const ns = [{n:'a',x:w*0.5,y:210,up:[0,1,2,3]},{n:'b',x:w*0.34,y:135,up:[1,3]},{n:'c',x:w*0.66,y:135,up:[2,3]},{n:'d',x:w*0.5,y:62,up:[3]}];
    const sel = Math.floor(u * 4) % 4, up = ns[sel].up;
    [[0,1],[0,2],[1,3],[2,3]].forEach(([i, j]) => VT.arrow(ctx, ns[i].x, ns[i].y - 14, ns[j].x, ns[j].y + 14, up.includes(i) && up.includes(j) ? C.amber : '#475569', 2.2));
    ns.forEach((nd, i) => {
      const on = up.includes(i);
      VT.dot(ctx, nd.x, nd.y, 14, i === sel ? C.amber : (on ? C.green : '#334155'), '#fff');
      VT.text(ctx, nd.n, nd.x, nd.y, '#04111f', 'center', '800 13px system-ui');
    });
    VT.pill(ctx, w * 0.5, h - 18, `Selected x = ${ns[sel].n}:  minimal open set U_${ns[sel].n} = ↑${ns[sel].n} = {${up.map(i => ns[i].n).join(', ')}}`, 'rgba(6,78,59,0.9)', C.green, C.mint);
    VT.caption(ctx, w, 'Continuous maps between finite spaces are literally the monotone maps of their preorders');
  }
});

// 69. 11.26 Scott Continuity & Directed Suprema
registerProofAnim({
  lid: '11.9', bnum: '11.26', modNum: 11, tag: 'Theorem 11.26',
  title: 'Scott Topology on a dcpo: Directed Chains Enter Open U at a Finite Stage!',
  proofCue: 'Watch increasing partial approximations $d_1 \\le d_2 \\le \\cdots$ climb toward $\\bigvee D \\in U$: Scott-openness of $U$ forces some finite stage $d_N$ into $U$, making continuity equivalent to $f(\\bigvee D) = \\bigvee f(D)$!',
  steps: [
    S('Scott-open = up-set + inaccessible by sups', '$U$ is Scott-open if $U = \\uparrow U$ and $\\bigvee D \\in U \\implies D \\cap U \\ne \\varnothing$ for every directed $D$.'),
    S('Finite-stage entry', 'Once $d_N \\in U$, upward-closure keeps all $d_n \\ge d_N$ inside $U$!'),
    S('Scott-continuous ⇔ preserves ⋁ D', 'Thus $f\\colon P \\to Q$ is continuous iff $f$ is monotone and $f(\\bigvee D) = \\bigvee f(D)$ (computational continuity in domain theory!).')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = 90, rx = w - 90, y = h * 0.54, supX = lx + (rx - lx) * 0.78, gateX = lx + (rx - lx) * 0.56;
    ctx.save(); ctx.fillStyle = 'rgba(52,211,153,0.16)'; ctx.strokeStyle = C.green; ctx.lineWidth = 2;
    ctx.fillRect(gateX, y - 48, rx - gateX + 20, 96); ctx.strokeRect(gateX, y - 48, rx - gateX + 20, 96); ctx.restore();
    VT.text(ctx, 'Scott-open up-set U', (gateX + rx) / 2, y - 62, C.mint, 'center', '700 12.5px system-ui');
    VT.line(ctx, lx, y, supX, y, '#475569', 3);
    const K = 2 + Math.floor(VT.ease(u) * 7);
    let entered = false;
    for (let k = 1; k <= K; k++) {
      const px = supX - (supX - lx) * Math.pow(0.7, k - 1);
      if (px >= gateX) entered = true;
      VT.dot(ctx, px, y, 5.5, px >= gateX ? C.green : C.cyan, '#fff');
    }
    VT.dot(ctx, supX, y, 7.5, C.amber, '#fff'); VT.text(ctx, '⋁ D', supX, y + 24, C.gold, 'center', '800 13px system-ui');
    VT.pill(ctx, w * 0.5, h - 18, entered ? 'Directed chain entered U at finite stage d_N ⇒ f(⋁ D) = ⋁ f(D)!' : 'Approximations d₁ ≤ d₂ ≤ … climbing toward ⋁ D ∈ U', 'rgba(15,23,42,0.9)', entered ? C.green : C.cyan, C.ink);
  }
});

// 70. 11.34 Nerve Theorem & Persistent Homology
registerProofAnim({
  lid: '11.14', bnum: '11.34', modNum: 11, tag: 'Theorem 11.34',
  title: 'Nerve Theorem & Persistent Homology: Growing Balls Birth & Fill an H₁ Loop',
  proofCue: 'Grow ball radius $r$ around $6$ points on a ring: by the Nerve Theorem (convex intersections are contractible!), the union of balls has the EXACT homotopy type of the simplicial nerve — birthing an $H_1$ loop and filling it at large $r$!',
  steps: [
    S('Grow convex open balls B(pᵢ, r)', 'Every finite intersection of Euclidean balls is convex (contractible), satisfying the Nerve Theorem!'),
    S('Birth of 1-cycle (β₁ = 1)', 'At medium radius $r$, adjacent balls overlap in edges forming a hollow hexagonal loop ($\\simeq S^1$).'),
    S('Death by 2-simplices (β₁ = 0)', 'At large radius $r$, triple intersections fill in triangles until the nerve becomes contractible!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const cx = w * 0.36, cy = h * 0.54, R = 68, r = VT.lerp(14, 76, VT.ease(u));
    const pts = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
    pts.forEach(([x, y]) => VT.circle(ctx, x, y, r, 'rgba(56,189,248,0.4)', 1.5, 'rgba(56,189,248,0.10)'));
    // Fill 2-simplices when pairwise distances < 2r
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) {
      if (Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]) < 2*r && Math.hypot(pts[j][0]-pts[k][0],pts[j][1]-pts[k][1]) < 2*r && Math.hypot(pts[i][0]-pts[k][0],pts[i][1]-pts[k][1]) < 2*r) {
        VT.poly(ctx, [pts[i], pts[j], pts[k]], 'rgba(167,139,250,0.4)', 1, 0, true, 'rgba(167,139,250,0.22)');
      }
    }
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
      if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < 2 * r) VT.line(ctx, pts[i][0], pts[i][1], pts[j][0], pts[j][1], C.amber, 2.4, null, 8);
    }
    pts.forEach(([x, y]) => VT.dot(ctx, x, y, 4.5, C.amber, '#fff'));
    // Right: H1 barcode
    const bx = w * 0.62, bw = w * 0.3;
    VT.text(ctx, 'Persistence Barcode', bx + bw / 2, 76, C.ink, 'center', '700 13px system-ui');
    VT.line(ctx, bx, 118, bx + bw, 118, C.cyan, 6); VT.text(ctx, 'H₀', bx - 16, 118, C.cyan, 'right', '700 12px system-ui');
    VT.line(ctx, bx + bw * 0.32, 166, bx + bw * 0.78, 166, C.green, 7, null, 12); VT.text(ctx, 'H₁', bx - 16, 166, C.mint, 'right', '700 12px system-ui');
    const curX = bx + VT.ease(u) * bw;
    VT.line(ctx, curX, 95, curX, 195, C.pink, 2, [4, 3]);
    const loopAlive = r >= 34 && r < 68;
    VT.pill(ctx, w * 0.5, h - 18, loopAlive ? 'Nerve ≃ S¹:  H₁ loop ALIVE (β₁ = 1)!' : (r < 34 ? 'Disconnected components (β₁ = 0)' : 'Filled by 2-simplices: contractible (β₁ = 0)'), 'rgba(15,23,42,0.9)', loopAlive ? C.green : C.violet, C.ink);
  }
});

// 71. 12.1 Homotopy of Paths & Obstacle Obstruction
registerProofAnim({
  lid: '12.3', bnum: '12.1', modNum: 12, tag: 'Definition 12.1',
  title: 'Path Homotopy H(s, t) vs Punctured-Plane Obstruction',
  proofCue: 'On the left ($\\R^2$), watch $H(s,t)$ smoothly deform $\\gamma_0$ into $\\gamma_1$ with fixed endpoints $p, q$; on the right ($\\R^2 \\setminus \\{0\\}$), the missing puncture $0$ physically blocks the deformation, splitting homotopy classes!',
  steps: [
    S('Path homotopy H : I × I → X', 'A continuous family $s \\mapsto \\gamma_t(s) = H(s,t)$ deforming $\\gamma_0$ to $\\gamma_1$ while holding $H(0,t)=p$ and $H(1,t)=q$ fixed.'),
    S('Simply connected ℝ²', 'Linear interpolation $H(s,t) = (1-t)\\gamma_0(s) + t\\gamma_1(s)$ works in convex $\\R^2$.'),
    S('Topology detected by punctures', 'In $\\R^2 \\setminus \\{0\\}$, paths passing above vs below $0$ have different winding numbers and CANNOT be homotoped across the hole!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const drawSide = (cx, hasHole, lbl) => {
      const p = [cx - 95, h * 0.54], q = [cx + 95, h * 0.54];
      const arc = (bend, col, lw) => {
        const pts = [];
        for (let i = 0; i <= 60; i++) { const s = i / 60; pts.push([VT.lerp(p[0], q[0], s), p[1] - bend * Math.sin(s * Math.PI)]); }
        VT.poly(ctx, pts, col, lw, 8);
      };
      arc(68, 'rgba(34,211,238,0.45)', 2); arc(-68, 'rgba(244,114,182,0.45)', 2);
      const t = VT.ease(u), bend = hasHole ? VT.lerp(68, 14, t) : VT.lerp(68, -68, t);
      arc(bend, hasHole && t > 0.7 ? C.red : C.amber, 3.4);
      if (hasHole) { VT.openDot(ctx, cx, h * 0.54, 8, C.red); VT.text(ctx, 'hole 0', cx, h * 0.54 + 20, C.rose, 'center', '700 11px system-ui'); }
      VT.dot(ctx, p[0], p[1], 5.5, C.green); VT.dot(ctx, q[0], q[1], 5.5, C.green);
      VT.text(ctx, lbl, cx, 46, C.ink, 'center', '700 12.5px system-ui');
    };
    drawSide(w * 0.27, false, 'ℝ²: γ₀ ≃ γ₁ smoothly ✓');
    drawSide(w * 0.73, true, 'ℝ² \\ {0}: blocked by hole ✗');
    VT.caption(ctx, w, 'Fundamental group π₁(X, x₀) records loops up to basepoint-preserving homotopy');
  }
});

// 72. 12.4 Fundamental Theorem of Algebra & Brouwer Payoffs
registerProofAnim({
  lid: '12.3', bnum: '12.4', modNum: 12, tag: 'Corollary 12.4',
  title: 'Fundamental Theorem of Algebra via Winding Number of p(R e^{iθ}) / |p(R e^{iθ})|',
  proofCue: 'Shrink circle radius $R$ from large $R \\gg 1$ down to $R = 0$ for $p(z) = z^3 + c$: if $p(z)$ had NO root inside $|z| \\le R$, the normalized image loop in $S^1$ would deform from winding number $3$ to winding number $0$ — impossible in $\\pi_1(S^1) \\cong \\Z$!',
  steps: [
    S('Large radius R: winding number n', 'For $p(z) = z^n + a_{n-1}z^{n-1} + \\cdots + a_0$ and huge $R$, $z^n$ dominates, so $\\gamma_R(\\theta) = p(Re^{i\\theta})/|p(Re^{i\\theta})|$ winds $n$ times around $0$!'),
    S('Shrink R → 0: homotopy if no root!', 'If $p(z) \\ne 0$ everywhere, varying $R$ from $\\infty$ down to $0$ gives a continuous homotopy in $S^1$ from $\\gamma_R$ (degree $n$) to constant $\\gamma_0$ (degree $0$)!'),
    S('Contradiction ⇒ root must exist', 'Since $n \\ne 0$ in $\\pi_1(S^1) \\cong \\Z$, $p(z)$ MUST hit $0$ at some radius $R_0$, proving every nonconstant complex polynomial has a root!')
  ],
  draw(ctx, w, h, u) {
    VT.clear(ctx, w, h);
    const lx = w * 0.27, rx = w * 0.73, cy = h * 0.54, R = VT.lerp(1.5, 0.15, VT.ease(u));
    // Left: input circle |z| = R with 3 roots of z^3 - 0.6 = 0
    VT.circle(ctx, lx, cy, R * 52, C.cyan, 2.5, 'rgba(34,211,238,0.10)');
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, rr = Math.pow(0.6, 1 / 3) * 52; VT.dot(ctx, lx + rr * Math.cos(a), cy + rr * Math.sin(a), 5.5, C.pink, '#fff'); }
    VT.text(ctx, `Input |z| = R = ${R.toFixed(2)}`, lx, 44, C.cyan, 'center', '700 12.5px system-ui');
    // Right: image curve p(Re^{i theta}) = R^3 e^{3 i theta} - 0.6
    const pts = [];
    for (let i = 0; i <= 180; i++) {
      const th = i / 180 * Math.PI * 2;
      const re = Math.pow(R, 3) * Math.cos(3 * th) - 0.6, im = Math.pow(R, 3) * Math.sin(3 * th);
      pts.push([rx + re * 26, cy - im * 26]);
    }
    VT.poly(ctx, pts, C.amber, 2.6, 12);
    VT.dot(ctx, rx, cy, 6, C.red, '#fff'); VT.text(ctx, '0 ∈ ℂ', rx, cy + 18, C.rose, 'center', '700 12px system-ui');
    const wind = Math.pow(R, 3) > 0.6 ? 3 : 0;
    VT.text(ctx, `Output p(|z|=R): winding = ${wind}`, rx, 44, C.gold, 'center', '700 12.5px system-ui');
    VT.pill(ctx, w * 0.5, h - 18, wind === 3 ? 'Large R: winds 3 times around 0' : 'Crossed roots z³ = 0.6! Without a root, winding 3 could NEVER drop to 0!', 'rgba(15,23,42,0.9)', wind === 3 ? C.amber : C.green, C.ink);
  }
});
})();
