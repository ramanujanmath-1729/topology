(() => {
  const PLAYLIST_URL = 'https://youtube.com/watch?v=HyH_B4hlZgM&list=PLC86c8M4gBWo';
  const EXTRA_PROOFS = window.EXTRA_PROOFS || {};
  const LUCID_PROOFS = window.LUCID_PROOFS || {};
  const PRACTICE_SOLUTIONS = window.PRACTICE_SOLUTIONS || {};
  const VISUAL_META = window.VISUAL_META || {};

  const QUIZ_BANK = [
    [0,'Preimages preserve arbitrary intersections.','Forward images always preserve intersections.','Membership of f(x) tests both preimages simultaneously; a constant map breaks forward intersections.'],
    [0,'Every finite set is countable.','A countable set must be infinite.','By convention, countable means finite or countably infinite.'],
    [0,'No set maps surjectively onto its power set.','Every set has a bijection with its power set.','Cantor’s diagonal subset D = {x : x ∉ f(x)} defeats any proposed surjection.'],
    [1,'Every Cauchy sequence in a complete metric space converges.','Every Cauchy sequence in ℚ converges in ℚ.','Rational approximations to √2 witness incompleteness of ℚ.'],
    [1,'A contraction on a nonempty complete metric space has a fixed point.','Every contraction on (0, 1) has a fixed point.','x ↦ x/2 on (0, 1) is a contraction whose fixed point 0 lies outside (0, 1).'],
    [1,'Reverse triangle inequality: |d(x,z)−d(y,z)| ≤ d(x,y).','For 0 < p < 1, d_p satisfies the triangle inequality.','Test (0,0), (1,0), (1,1): 2^(1/p) > 2 for 0 < p < 1.'],
    [2,'Arbitrary unions of open sets are open.','Arbitrary intersections of open sets are open.','⋂(−1/n, 1/n) = {0} is not open in ℝ.'],
    [2,'Continuous maps pull open sets back to open sets.','Continuous maps always send open sets to open sets.','A constant map sends ℝ to a non-open singleton.'],
    [2,'The closure of A is the smallest closed set containing A.','Every subset of ℝ equals its closure.','cl((0, 1)) = [0, 1] strictly contains (0, 1).'],
    [3,'The product topology is the coarsest making all projections continuous.','Box and product topologies coincide on ℝ^ℕ.','∏(−1/(2k), 1/(2k)) is box-open but not product-open.'],
    [3,'A map into a product is continuous iff every coordinate map is continuous.','Every continuous surjection is a quotient map.','The identity from discrete {0,1} to indiscrete {0,1} is not quotient.'],
    [4,'Nets characterize closure in every topological space.','Sequences characterize closure in every topological space.','In uncountable products, sequences cannot reach certain closure points.'],
    [4,'A Hausdorff space has unique net limits.','Every topological space has unique net limits.','In an indiscrete pair, a constant net converges to both points.'],
    [5,'Second countable implies separable and Lindelöf.','Every separable space is second countable.','The Sorgenfrey line ℝ_ℓ is separable but not second countable.'],
    [5,'Every metric space is first countable.','Every metric space is second countable.','An uncountable discrete metric space is not second countable.'],
    [6,'Hausdorff (T₂) implies T₁.','T₁ implies Hausdorff (T₂).','An infinite cofinite space is T₁ but not Hausdorff.'],
    [6,'Normality separates disjoint closed sets by disjoint open sets.','The Sorgenfrey plane ℝ_ℓ² is normal.','Jones’ Lemma with ℚ² and the anti-diagonal shows ℝ_ℓ² is not normal.'],
    [7,'A continuous bijection from compact to Hausdorff is a homeomorphism.','Every continuous bijection is a homeomorphism.','Discrete {0,1} → indiscrete {0,1} is a continuous bijection but not a homeomorphism.'],
    [7,'Compact subsets of Hausdorff spaces are closed.','Every open subset of a compact space is compact.','(0, 1) is open in compact [0, 1] but not compact.'],
    [8,'Path connectedness implies connectedness.','Connectedness implies path connectedness.','The Topologist’s Sine Curve S̄ is connected and compact, yet not path-connected.'],
    [8,'A space is connected iff its only clopen sets are ∅ and X.','Every subset of ℝ is connected.','{0, 1} is disconnected in ℝ.'],
    [9,'A regular T₁ second-countable space is metrizable.','Second countability alone implies metrizability.','Urysohn’s Metrization Theorem requires separation; indiscrete {0,1} fails it.'],
    [9,'Closed subspaces of Polish spaces are Polish.','Every subspace of a Polish space is Polish.','ℚ fails the Baire Category Theorem, so it is not Polish.'],
    [10,'Uniform limits of continuous functions are continuous.','Pointwise limits of continuous functions are continuous.','xⁿ on [0, 1] converges pointwise to a discontinuous step function.'],
    [10,'Polynomials are uniformly dense in C([0, 1]).','Bounded subsets of C([0, 1]) are always compact.','Arzelà–Ascoli requires equicontinuity; {xⁿ} is bounded but not equicontinuous.'],
    [11,'Every Scott-open set is upward closed.','Every upward-closed set is Scott-open.','In [0, 1], {1} is upward closed but misses the directed set [0, 1).'],
    [12,'π₁(S¹) ≅ ℤ.','The closed disk D² retracts continuously onto S¹.','A retraction would factor id_ℤ through π₁(D²) = 0, contradiction.']
  ];

  const REFERENCES = [
    ['J. R. Munkres, Topology, 2nd ed., Prentice Hall, 2000.', 'Core Textbook'],
    ['S. Willard, General Topology, Addison-Wesley, 1970 (Dover, 2004).', 'Core Textbook'],
    ['J. L. Kelley, General Topology, Van Nostrand, 1955 (Springer GTM 27).', 'Classic Source'],
    ['R. Engelking, General Topology, rev. ed., Heldermann, 1989.', 'Reference'],
    ['J. Dugundji, Topology, Allyn and Bacon, 1966.', 'Reference'],
    ['G. F. Simmons, Introduction to Topology and Modern Analysis, McGraw-Hill, 1963.', 'Recommended'],
    ['L. A. Steen & J. A. Seebach, Counterexamples in Topology, 2nd ed., Springer, 1978.', 'Counterexamples'],
    ['A. S. Kechris, Classical Descriptive Set Theory, Springer GTM 156, 1995.', 'Advanced'],
    ['S. B. Nadler, Continuum Theory: An Introduction, Marcel Dekker, 1992.', 'Advanced'],
    ['A. Hatcher, Algebraic Topology, Cambridge University Press, 2002.', 'Recommended'],
    ['P. T. Johnstone, Stone Spaces, Cambridge University Press, 1982.', 'Advanced'],
    ['P. Urysohn, Über die Mächtigkeit der zusammenhängenden Mengen, Math. Ann. 94 (1925), 262–295.', 'Original Paper']
  ];

  // Progress State
  const DONE_KEY = 'tim_extra_done';
  let doneSet = new Set();
  try { doneSet = new Set(JSON.parse(localStorage.getItem(DONE_KEY) || '[]')); } catch {}
  const saveDone = () => { try { localStorage.setItem(DONE_KEY, JSON.stringify([...doneSet])); } catch {} };

  const ALL_LESSONS = [];
  const ALL_INDEX = [];
  CURRICULUM.forEach(mod => {
    mod.lessons.forEach(les => {
      ALL_LESSONS.push({ ...les, m: mod.m, modTitle: mod.title, color: mod.color });
      les.blocks.forEach(b => {
        if (b.num && b.title) ALL_INDEX.push({ num: b.num, kind: b.k, title: b.title, lessonId: les.id, m: mod.m });
      });
    });
  });

  // Visitor Counter
  try {
    let n = typeof window.__VISITOR_COUNT__ === 'number'
      ? window.__VISITOR_COUNT__
      : parseInt(localStorage.getItem('tim_extra_visits') || '0', 10);
    if (typeof window.__VISITOR_COUNT__ !== 'number' && !sessionStorage.getItem('tim_extra_s')) {
      n++;
      localStorage.setItem('tim_extra_visits', String(n));
      sessionStorage.setItem('tim_extra_s', '1');
    }
    const label = n === 1 ? '1 visit' : `${n} visits`;
    document.getElementById('visitorCount').textContent = label;
    document.getElementById('visitorNum').textContent = String(n);
  } catch {}

  function typesetMath(el) {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      window.MathJax.typesetClear && window.MathJax.typesetClear([el]);
      window.MathJax.typesetPromise([el]).catch(() => {});
    }
  }

  // Theme & Font Scaling
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeBtn');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    themeBtn.textContent = t === 'dark' ? '☀ Light' : '☾ Dark';
    try { localStorage.setItem('tim_extra_theme', t); } catch {}
  }
  try { const saved = localStorage.getItem('tim_extra_theme'); if (saved) setTheme(saved); } catch {}
  themeBtn.onclick = () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');

  let fs = 17.5;
  document.getElementById('fontDown').onclick = () => { fs = Math.max(14, fs - 1); root.style.setProperty('--fs', fs + 'px'); };
  document.getElementById('fontUp').onclick = () => { fs = Math.min(22, fs + 1); root.style.setProperty('--fs', fs + 'px'); };

  document.getElementById('menuBtn').onclick = () => {
    if (window.innerWidth <= 780) document.body.classList.toggle('sb-mobile-open');
    else document.body.classList.toggle('sb-collapsed');
  };

  // Sidebar Modules
  const sbMod = document.getElementById('sbModules');
  function buildSidebar() {
    sbMod.innerHTML = CURRICULUM.map(mod =>
      `<div class="mod-group" data-m="${mod.m}" style="--mc:${mod.color}">
        <button class="mod-btn" type="button"><span class="mod-num">${mod.m}</span><span>${mod.title}</span><span class="mod-caret">+</span></button>
        <div class="mod-lessons">
          ${mod.lessons.map(l => `<a class="les-link ${doneSet.has(l.id) ? 'done' : ''}" href="#lesson/${l.id}" data-lid="${l.id}"><span class="les-id">${l.id}</span><span>${l.title}</span></a>`).join('')}
        </div>
      </div>`
    ).join('');
    sbMod.querySelectorAll('.mod-btn').forEach(btn => {
      btn.onclick = () => {
        const g = btn.parentElement;
        const open = g.classList.toggle('open');
        btn.querySelector('.mod-caret').textContent = open ? '−' : '+';
      };
    });
    updateProgress();
  }

  function updateProgress() {
    const pct = Math.round((doneSet.size / Math.max(1, ALL_LESSONS.length)) * 100);
    document.getElementById('progPct').textContent = pct + '%';
    document.getElementById('progFill').style.width = pct + '%';
    sbMod.querySelectorAll('.les-link').forEach(a => a.classList.toggle('done', doneSet.has(a.dataset.lid)));
  }

  // Global Search (includes all 165 Visual Theorem Animations!)
  const gs = document.getElementById('globalSearch');
  const sd = document.getElementById('searchDrop');
  document.addEventListener('keydown', e => {
    if ((e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) && document.activeElement !== gs) {
      e.preventDefault(); gs.focus();
    }
    if (e.key === 'Escape') { sd.classList.remove('open'); gs.blur(); }
  });
  gs.addEventListener('input', () => {
    const q = gs.value.trim().toLowerCase();
    if (!q) { sd.classList.remove('open'); return; }
    const hits = [];
    for (const l of ALL_LESSONS) {
      if ((l.id + ' ' + l.title).toLowerCase().includes(q)) hits.push({ label: l.id + ' · ' + l.title, tag: 'Lesson', href: '#lesson/' + l.id });
      if (hits.length >= 8) break;
    }
    for (const vt of ALL_VISUAL_THEOREMS) {
      if (hits.length >= 16) break;
      if ((vt.tag + ' ' + vt.title).toLowerCase().includes(q)) hits.push({ label: vt.tag + ' · ' + vt.title, tag: 'Visual Proof', href: '#lesson/' + vt.lid });
    }
    for (const ix of ALL_INDEX) {
      if (hits.length >= 24) break;
      if ((ix.num + ' ' + ix.title).toLowerCase().includes(q)) hits.push({ label: ix.num + ' · ' + ix.title, tag: ix.kind, href: '#lesson/' + ix.lessonId });
    }
    sd.innerHTML = hits.length
      ? hits.map(h => `<a class="sr-item" href="${h.href}"><span>${h.label}</span><span class="sr-tag">${h.tag}</span></a>`).join('')
      : `<div class="sr-item"><span>No matches found</span></div>`;
    sd.classList.add('open');
  });
  sd.onclick = () => { sd.classList.remove('open'); gs.value = ''; };

  // Brand-New 3D Hero: Morphing Villarceau Hopf-Torus <-> Trefoil Tube Manifold
  let heroRaf = null;
  function startHeroManifold(canvas) {
    if (heroRaf) cancelAnimationFrame(heroRaf);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = 380 * dpr; canvas.height = 380 * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let rx = 0.58, ry = 0, t = 0, drag = false, lx = 0, ly = 0;
    canvas.onpointerdown = e => { drag = true; lx = e.clientX; ly = e.clientY; };
    window.onpointerup = () => drag = false;
    window.onpointermove = e => { if (!drag) return; ry += (e.clientX - lx) * 0.01; rx += (e.clientY - ly) * 0.01; lx = e.clientX; ly = e.clientY; };
    function frame() {
      if (!canvas.isConnected) return;
      t += 0.012;
      if (!drag) ry += 0.009;
      ctx.clearRect(0, 0, 380, 380);
      const morph = 0.5 + 0.5 * Math.sin(t * 0.7);
      // Draw 18 glowing Villarceau / Hopf fibers weaving around the manifold
      for (let f = 0; f < 18; f++) {
        const phi = (f / 18) * Math.PI * 2;
        ctx.beginPath();
        let zAvg = 0;
        for (let s = 0; s <= 72; s++) {
          const u = (s / 72) * Math.PI * 2;
          const v = u + phi;
          // Torus point
          const tx = (96 + 38 * Math.cos(v)) * Math.cos(u);
          const ty = (96 + 38 * Math.cos(v)) * Math.sin(u);
          const tz = 38 * Math.sin(v);
          // Trefoil knot tube point
          const kx = (72 + 28 * Math.cos(3 * u)) * Math.cos(2 * u) + 18 * Math.cos(v);
          const ky = (72 + 28 * Math.cos(3 * u)) * Math.sin(2 * u) + 18 * Math.sin(v);
          const kz = 42 * Math.sin(3 * u) + 14 * Math.sin(v);
          const x = (1 - morph * 0.55) * tx + (morph * 0.55) * kx;
          const y = (1 - morph * 0.55) * ty + (morph * 0.55) * ky;
          const z = (1 - morph * 0.55) * tz + (morph * 0.55) * kz;
          const [px, py, pz] = VT.p3(x, y, z, rx, ry, 190, 190, 1.02);
          zAvg += pz;
          s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        zAvg /= 73;
        const alpha = Math.max(0.18, Math.min(0.92, 0.5 + zAvg / 220));
        ctx.strokeStyle = f % 3 === 0 ? `rgba(251,191,36,${alpha})` : f % 3 === 1 ? `rgba(94,234,212,${alpha})` : `rgba(56,189,248,${alpha * 0.85})`;
        ctx.lineWidth = f % 3 === 0 ? 2.1 : 1.35;
        ctx.stroke();
      }
      heroRaf = requestAnimationFrame(frame);
    }
    heroRaf = requestAnimationFrame(frame);
  }

  // Submodule Quick Quiz Generator
  function buildSubmoduleQuiz(les) {
    const qBox = document.createElement('section');
    qBox.className = 'sub-quiz';
    const items = [];
    const defs = les.blocks.filter(b => b.k === 'definition');
    const thms = les.blocks.filter(b => b.k === 'theorem' || b.k === 'proposition' || b.k === 'lemma' || b.k === 'corollary');
    const cexs = les.blocks.filter(b => b.k === 'counterexample');
    const modPool = QUIZ_BANK.filter(q => q[0] === les.m);

    if (defs.length) items.push({ q: `In Lesson ${les.id}, which concept is formally defined?`, opts: [defs[0].title || 'Core definition', 'None of the standard axioms', 'Only finite discrete cases', 'Only Euclidean metric balls'], ans: 0, exp: `Lesson ${les.id} introduces Definition ${defs[0].num || ''}: ${defs[0].title || les.title}.` });
    if (thms.length) items.push({ q: `Which result is proved or stated in Lesson ${les.id}?`, opts: ['Unconditional converse always holds', thms[0].title || 'Main theorem', 'Every space is compact', 'All maps are open'], ans: 1, exp: `Result ${thms[0].num || ''} (${thms[0].title || 'core theorem'}) is a key takeaway of Lesson ${les.id}.` });
    if (cexs.length) items.push({ q: `Why does Lesson ${les.id} include a counterexample?`, opts: ['To show every hypothesis is redundant', 'To show the result fails when a hypothesis is dropped', 'To replace the proof', 'For historical decoration'], ans: 1, exp: `Counterexample "${cexs[0].title || ''}" demonstrates the necessity of the hypotheses.` });
    if (modPool.length) {
      const mp = modPool[les.id.length % modPool.length];
      items.push({ q: `Module ${les.m} Concept Check — which statement is TRUE?`, opts: [mp[1], mp[2]], ans: 0, exp: mp[3] });
    }
    if (!items.length) items.push({ q: `True or False: Understanding Lesson ${les.id} (${les.title}) relies on checking definitions and hypotheses carefully.`, opts: ['True — hypotheses control when theorems apply', 'False — theorems always hold unconditionally'], ans: 0, exp: 'In point-set topology, dropping a single hypothesis almost always produces a classic counterexample.' });

    let score = 0, answered = 0;
    qBox.innerHTML = `<h3>Submodule ${les.id} Quick Quiz</h3><div class="sq-meta" id="sqm-${les.id.replace('.','_')}">${items.length} questions · Instant feedback · Score: 0 / ${items.length}</div>`;
    items.forEach((it, qi) => {
      const qEl = document.createElement('div'); qEl.className = 'sq-q';
      qEl.innerHTML = `<div><strong>Q${qi + 1}.</strong> ${it.q}</div><div class="sq-opts"></div><div class="sq-fb" hidden></div>`;
      const optsDiv = qEl.querySelector('.sq-opts'), fb = qEl.querySelector('.sq-fb');
      let done = false;
      it.opts.forEach((txt, oi) => {
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sq-opt'; btn.innerHTML = txt;
        btn.onclick = () => {
          if (done) return; done = true; answered++;
          if (oi === it.ans) { btn.classList.add('ok'); score++; }
          else { btn.classList.add('no'); optsDiv.children[it.ans].classList.add('ok'); }
          fb.hidden = false; fb.innerHTML = it.exp;
          typesetMath(fb);
          const meta = qBox.querySelector('#sqm-' + les.id.replace('.', '_'));
          if (meta) meta.textContent = `${items.length} questions · Answered ${answered}/${items.length} · Score: ${score} / ${items.length}`;
        };
        optsDiv.appendChild(btn);
      });
      qBox.appendChild(qEl);
    });
    return qBox;
  }

  // Routes
  const app = document.getElementById('app');

  function renderHome() {
    app.innerHTML =
      `<section class="hero">
        <div>
          <span class="hero-kicker">Interactive Visual Theorem Monograph</span>
          <h1>Point-Set<br/>Topology</h1>
          <p>Every major theorem, lemma, proposition, and counterexample across 13 modules explained step-by-step through ${ALL_VISUAL_THEOREMS.length} custom interactive visual proof animations.</p>
          <div class="hero-actions">
            <a class="btn-primary" href="#lesson/0.1">Start Lesson 0.1 →</a>
            <a class="btn-ghost" href="#labs">Explore ${ALL_VISUAL_THEOREMS.length} Visual Proofs</a>
          </div>
        </div>
        <div class="hero-visual">
          <canvas id="torusHero" width="380" height="380"></canvas>
          <div class="hero-hint">Drag to rotate Hopf-fibered manifold</div>
        </div>
      </section>
      <div class="yt-banner">For detailed video lectures, explore the complete Point-Set Topology course on YouTube through this <a href="${PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">link</a>.</div>
      <div class="credit">Created by an <a href="https://www.iiserpune.ac.in/" target="_blank" rel="noopener noreferrer">IISER Pune</a> alumnus (2*1*3*1*).</div>
      <div class="dual-live">
        <a class="live-tile" href="#lesson/12.3" style="text-decoration:none;"><canvas id="homeHelix"></canvas><div class="live-tile-foot"><span>Theorem 12.3 · π₁(S¹) ≅ ℤ (Loop Lifting)</span><span id="homeHelixLbl">deg γ = 2</span></div></a>
        <a class="live-tile" href="#lesson/10.6" style="text-decoration:none;"><canvas id="homeRips"></canvas><div class="live-tile-foot"><span>Theorem 10.19 · Peano Space-Filling Curve</span><span id="homeRipsLbl">[0,1] ↠ [0,1]²</span></div></a>
      </div>
      <div class="stats-row">
        <div class="stat-card"><b>13</b><span>Complete Modules</span></div>
        <div class="stat-card"><b>${ALL_LESSONS.length}</b><span>Self-Contained Lessons</span></div>
        <div class="stat-card"><b>${ALL_VISUAL_THEOREMS.length}</b><span>Visual Theorem Proofs</span></div>
        <div class="stat-card"><b>${ALL_INDEX.length}</b><span>Indexed Statements</span></div>
      </div>
      <div class="section-head"><h2>Curriculum Modules</h2><a href="#labs" style="color:var(--accent);font-weight:600;">Browse all ${ALL_VISUAL_THEOREMS.length} visual proofs →</a></div>
      <div class="mod-grid">
        ${CURRICULUM.map(mod => {
          const vCount = ALL_VISUAL_THEOREMS.filter(v => v.modNum === mod.m).length;
          return `<a class="mod-card" href="#lesson/${mod.lessons[0].id}" style="--mc:${mod.color}">
            <div class="mod-card-top"><small>Module ${mod.m}</small><small>${mod.lessons.length} lessons · ${vCount} visual proofs</small></div>
            <h3>${mod.title}</h3>
            <p>${mod.epigraph || mod.why.slice(0, 140) + '…'}</p>
            <div class="mod-card-foot"><span>Begin Module ${mod.m}</span><span>→</span></div>
          </a>`;
        }).join('')}
      </div>`;

    startHeroManifold(document.getElementById('torusHero'));

    // Dual homepage live proof animations (synced with labels above)
    const c1 = document.getElementById('homeHelix'), l1 = document.getElementById('homeHelixLbl');
    const c2 = document.getElementById('homeRips'),  l2 = document.getElementById('homeRipsLbl');
    const vtHelix = ALL_VISUAL_THEOREMS.find(v => v.bnum === '12.3');
    const vtPeano = ALL_VISUAL_THEOREMS.find(v => v.bnum === '10.19');
    let f = 0;
    function homeLoop() {
      if (!c1.isConnected) return;
      f += 0.0045;
      const u1 = 0.5 + 0.48 * Math.sin(f * 1.4);
      const u2 = 0.5 + 0.48 * Math.sin(f * 0.9 + 1.2);
      if (vtHelix) { const p = VT.prep(c1); vtHelix.draw(p.ctx, p.w, p.h, u1, l1, Math.min(2, Math.floor(u1 * 3))); }
      if (vtPeano) { const p = VT.prep(c2); vtPeano.draw(p.ctx, p.w, p.h, u2, l2, Math.min(2, Math.floor(u2 * 3))); }
      requestAnimationFrame(homeLoop);
    }
    requestAnimationFrame(homeLoop);
  }

  function renderLesson(id) {
    const idx = ALL_LESSONS.findIndex(l => l.id === id);
    const les = ALL_LESSONS[idx >= 0 ? idx : 0];
    const prev = ALL_LESSONS[idx - 1], next = ALL_LESSONS[idx + 1];
    app.innerHTML =
      `<div style="--mc:${les.color}">
        <div class="les-eyebrow">Module ${les.m} · ${les.modTitle} · Lesson ${les.id}</div>
        <div class="les-header">
          <h1>${les.title}</h1>
          <button class="mark-btn ${doneSet.has(les.id) ? 'done' : ''}" id="markDone">${doneSet.has(les.id) ? '✓ Completed' : 'Mark Complete'}</button>
        </div>
        <div id="lessonBlocks"></div>
        <div class="les-pager">
          ${prev ? `<a class="pager-btn" href="#lesson/${prev.id}"><small>← Previous</small><strong>${prev.id} · ${prev.title}</strong></a>` : `<a class="pager-btn" href="#home"><small>← Back</small><strong>Home</strong></a>`}
          ${next ? `<a class="pager-btn" href="#lesson/${next.id}"><small>Next →</small><strong>${next.id} · ${next.title}</strong></a>` : `<a class="pager-btn" href="#quizzes"><small>Finish →</small><strong>Quiz Arena</strong></a>`}
        </div>
      </div>`;

    const host = document.getElementById('lessonBlocks');
    let pendingVTs = [];
    let lastNum = null;

    function formatProofBody(num, raw) {
      if (num && LUCID_PROOFS[num]) {
        return LUCID_PROOFS[num] + `<div class="lp-orig"><strong>Concise Notes Proof:</strong> ${raw}</div>`;
      }
      // Split long multi-part proofs cleanly into step paragraphs
      const formatted = String(raw || '')
        .replace(/\s+(?=\((?:[a-d]|i{1,3}|iv|v|\$\\[LR]eftarrow\$|\$\\Rightarrow\$)\)\s)/g, '</p><p style="margin-top:8px;">')
        .replace(/\s+(?=<em>[^<]{2,45}<\/em>)/g, '</p><p style="margin-top:8px;">');
      return `<p>${formatted}</p>`;
    }

    function animCueHtml(vts) {
      if (!vts || !vts.length) return '';
      return vts.map(vt => {
        const targetId = 'anim-' + (vt.bnum || vt.lid).replace(/[^a-zA-Z0-9_-]/g, '_');
        return `<div class="anim-cue-box"><strong>Visual Proof Connection:</strong> ${vt.proofCue || ''}<div><a class="anim-jump-btn" onclick="event.preventDefault(); const el=document.getElementById('${targetId}'); if(el){el.scrollIntoView({behavior:'smooth',block:'center'});}">Jump to Proof Animation ↓</a></div></div>`;
      }).join('');
    }

    les.blocks.forEach((b, bi) => {
      if (b.k === 'prose') {
        if (pendingVTs.length) {
          pendingVTs.forEach(vt => host.appendChild(buildVTCard(vt, false)));
          pendingVTs = [];
        }
        const div = document.createElement('div');
        div.className = 'prose-block';
        div.innerHTML = '<p>' + b.body + '</p>';
        host.appendChild(div);
      } else if (b.k === 'proof' || b.k === 'solution') {
        const cue = (b.k === 'proof' && pendingVTs.length) ? animCueHtml(pendingVTs) : '';
        const det = document.createElement('details');
        det.className = 'proof-box';
        const inner = b.k === 'proof' ? formatProofBody(lastNum, b.body) : `<p>${b.body}</p>`;
        det.innerHTML = `<summary>${b.k === 'proof' ? 'Detailed Step-by-Step Proof' : 'Worked Solution'}</summary><div class="proof-body">${inner}${cue}<div class="qed">∎</div></div>`;
        host.appendChild(det);
        if (b.k === 'proof' && pendingVTs.length) {
          pendingVTs.forEach(vt => host.appendChild(buildVTCard(vt, false)));
          pendingVTs = [];
        }
      } else if (b.k === 'pitfalls' || b.k === 'recap' || b.k === 'practice') {
        if (pendingVTs.length) {
          pendingVTs.forEach(vt => host.appendChild(buildVTCard(vt, false)));
          pendingVTs = [];
        }
        const card = document.createElement('div');
        card.className = 'card ' + b.k;
        const lbl = b.k === 'pitfalls' ? 'Common Pitfalls' : b.k === 'recap' ? 'Key Recap' : 'Practice Problems';
        const tag = b.k === 'practice' ? 'ol' : 'ul';
        card.innerHTML = `<span class="card-tag">${lbl}</span><${tag}>${b.items.map(it => `<li>${it}</li>`).join('')}</${tag}>`;
        if (b.k === 'practice') {
          const sols = PRACTICE_SOLUTIONS[les.id];
          if (sols && sols.length) {
            const det = document.createElement('details');
            det.className = 'proof-box';
            det.style.margin = '14px 0 0';
            det.innerHTML = `<summary>Complete Step-by-Step Solutions (${sols.length} problems)</summary><div class="proof-body">${sols.map(s => `<div class="sol-item">${s}</div>`).join('')}<div class="qed">∎</div></div>`;
            card.appendChild(det);
          }
        }
        host.appendChild(card);
      } else {
        if (pendingVTs.length) {
          pendingVTs.forEach(vt => host.appendChild(buildVTCard(vt, false)));
          pendingVTs = [];
        }
        const card = document.createElement('div');
        card.className = 'card ' + b.k;
        const cap = b.k[0].toUpperCase() + b.k.slice(1);
        card.innerHTML = `<span class="card-tag">${b.num ? cap + ' ' + b.num : cap}</span>${b.title ? `<h3>${b.title}</h3>` : ''}<p>${b.body}</p>`;
        host.appendChild(card);

        if (b.num) lastNum = b.num;
        const nextB = les.blocks[bi + 1];
        const hasProof = nextB && nextB.k === 'proof';
        const matchedVTs = (b.num && VT_BY_BNUM[b.num]) ? VT_BY_BNUM[b.num] : [];
        if (!hasProof && b.num && EXTRA_PROOFS[b.num]) {
          const cue = animCueHtml(matchedVTs);
          const det = document.createElement('details');
          det.className = 'proof-box';
          det.innerHTML = `<summary>Detailed Step-by-Step Proof</summary><div class="proof-body">${formatProofBody(b.num, EXTRA_PROOFS[b.num])}${cue}<div class="qed">∎</div></div>`;
          host.appendChild(det);
        }

        if (matchedVTs.length) {
          if (hasProof || (b.num && EXTRA_PROOFS[b.num])) {
            pendingVTs.push(...matchedVTs);
          } else {
            // Even for Counterexamples/Definitions without a separate proof block, attach directly below
            matchedVTs.forEach(vt => host.appendChild(buildVTCard(vt, false)));
          }
        }
      }
    });

    if (pendingVTs.length) {
      pendingVTs.forEach(vt => host.appendChild(buildVTCard(vt, false)));
      pendingVTs = [];
    }
    // Append any lesson-level concept visual explainers below the blocks (above quiz)
    if (VT_BY_LID_CONCEPT[les.id]) {
      VT_BY_LID_CONCEPT[les.id].forEach(vt => host.appendChild(buildVTCard(vt, false)));
    }

    host.appendChild(buildSubmoduleQuiz(les));

    document.getElementById('markDone').onclick = function() {
      if (doneSet.has(les.id)) doneSet.delete(les.id); else doneSet.add(les.id);
      saveDone(); updateProgress();
      this.classList.toggle('done', doneSet.has(les.id));
      this.textContent = doneSet.has(les.id) ? '✓ Completed' : 'Mark Complete';
    };

    sbMod.querySelectorAll('.mod-group').forEach(g => {
      if (Number(g.dataset.m) === les.m) { g.classList.add('open'); g.querySelector('.mod-caret').textContent = '−'; }
    });
    sbMod.querySelectorAll('.les-link').forEach(a => a.classList.toggle('active', a.dataset.lid === les.id));
  }

  function renderLabs() {
    app.innerHTML =
      `<div class="les-eyebrow">Visual Theorem &amp; Proof Atlas</div>
      <h1 style="margin:0 0 8px;">${ALL_VISUAL_THEOREMS.length} Proof-Linked Interactive Animations</h1>
      <p style="color:var(--ink-muted);margin:0 0 14px;">Every animation is built from scratch to walk step-by-step through a specific proof or counterexample from the course notes — synced directly with the proof steps inside each lesson.</p>
      <div class="idx-filters"><input id="vtSearch" type="search" placeholder="Filter ${ALL_VISUAL_THEOREMS.length} proof animations by theorem name, number, or topic…" /></div>
      <div class="chips" id="labChips">
        <button class="chip active" data-m="all">All (${ALL_VISUAL_THEOREMS.length})</button>
        ${CURRICULUM.map(m => {
          const cnt = ALL_VISUAL_THEOREMS.filter(v => v.modNum === m.m).length;
          return `<button class="chip" data-m="${m.m}">Mod ${m.m} (${cnt})</button>`;
        }).join('')}
      </div>
      <div id="vtCount" style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:8px;"></div>
      <div id="labList"></div>`;

    const list = document.getElementById('labList');
    const qIn = document.getElementById('vtSearch');
    const cntEl = document.getElementById('vtCount');
    let curMod = 'all';

    function drawList() {
      const q = qIn.value.trim().toLowerCase();
      list.innerHTML = '';
      const matches = ALL_VISUAL_THEOREMS.filter(d =>
        (curMod === 'all' || String(d.modNum) === curMod) &&
        (!q || (d.lid + ' ' + d.tag + ' ' + d.title + ' ' + (d.steps || []).map(s => s.label + ' ' + s.math).join(' ')).toLowerCase().includes(q))
      );
      cntEl.textContent = `Showing ${matches.length} proof-linked animation${matches.length === 1 ? '' : 's'}`;
      matches.forEach(d => list.appendChild(buildVTCard(d, true)));
      if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([list]).catch(()=>{});
    }
    drawList();
    qIn.oninput = drawList;
    app.querySelectorAll('#labChips .chip').forEach(ch => ch.onclick = () => {
      app.querySelectorAll('#labChips .chip').forEach(x => x.classList.remove('active'));
      ch.classList.add('active');
      curMod = ch.dataset.m;
      drawList();
    });
  }

  function renderQuizzes() {
    app.innerHTML = `<div class="les-eyebrow">Assessment</div><h1 style="margin:0 0 8px;">Quiz Arena</h1><p style="color:var(--ink-muted);margin:0 0 18px;">Choose the true statement in each pair. Includes a 10-minute timer, Randomized Mix, instant scoring, and detailed explanations.</p><div class="chips"><button class="chip active" id="qAll">All Modules Mix (10 Qs)</button><button class="chip" id="qRand">Fresh Random Set</button></div><div class="quiz-box" id="qHost"></div>`;
    let tId = null;
    function runSet() {
      if (tId) clearInterval(tId);
      const qs = [...QUIZ_BANK].sort(() => Math.random() - 0.5).slice(0, 10);
      let rem = 600;
      const host = document.getElementById('qHost');
      host.innerHTML = `<div class="quiz-bar"><span id="qStat">10 questions · 50 marks</span><span id="qTimer" style="color:var(--accent);">⏱ 10:00</span></div>` +
        qs.map(([,a,b],i) => `<div class="q-item" data-i="${i}"><div style="font-weight:600;margin-bottom:8px;">Question ${i+1} · 5 marks</div>` +
          (Math.random() < 0.5 ? [0,1] : [1,0]).map(v => `<label class="q-opt"><input type="radio" name="qq${i}" value="${v}"/><span>${v===0?a:b}</span></label>`).join('') +
          `<div class="q-exp" hidden></div></div>`).join('') +
        `<button class="btn-primary" id="qSub" style="margin-top:16px;">Submit &amp; Score</button>`;
      tId = setInterval(() => {
        if (!host.isConnected) { clearInterval(tId); return; }
        rem = Math.max(0, rem - 1);
        document.getElementById('qTimer').textContent = `⏱ ${String(Math.floor(rem/60)).padStart(2,'0')}:${String(rem%60).padStart(2,'0')}`;
        if (rem === 0) { clearInterval(tId); document.getElementById('qSub').click(); }
      }, 1000);
      document.getElementById('qSub').onclick = () => {
        clearInterval(tId); let ok = 0;
        host.querySelectorAll('.q-item').forEach((el, i) => {
          const ch = el.querySelector(':checked');
          const right = ch && ch.value === '0'; if (right) ok++;
          el.querySelector('[value="0"]').parentElement.classList.add('right');
          if (ch && !right) ch.parentElement.classList.add('wrong');
          const exp = el.querySelector('.q-exp'); exp.hidden = false;
          exp.innerHTML = `<strong>${!ch ? 'Unanswered (0/5).' : right ? 'Correct (5/5).' : 'Incorrect (0/5).'}</strong> ${qs[i][3]}`;
        });
        document.getElementById('qStat').textContent = `Score: ${ok*5} / 50 (${ok*10}%)`;
        document.getElementById('qSub').textContent = 'Start New Set';
        document.getElementById('qSub').onclick = runSet;
      };
    }
    runSet();
    document.getElementById('qAll').onclick = runSet;
    document.getElementById('qRand').onclick = runSet;
  }

  function renderIndex() {
    app.innerHTML = `<div class="les-eyebrow">Encyclopedia</div><h1 style="margin:0 0 8px;">Definitions, Theorems &amp; Counterexamples</h1><div class="idx-filters"><input id="ixQ" type="search" placeholder="Filter by title or number…"/><select id="ixK"><option value="">All types</option><option value="definition">Definition</option><option value="theorem">Theorem</option><option value="lemma">Lemma</option><option value="proposition">Proposition</option><option value="corollary">Corollary</option><option value="example">Example</option><option value="counterexample">Counterexample</option></select></div><div id="ixCount" style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:10px;"></div><div id="ixList" class="card" style="padding:8px 18px;"></div>`;
    const list = document.getElementById('ixList'), qEl = document.getElementById('ixQ'), kEl = document.getElementById('ixK'), cEl = document.getElementById('ixCount');
    function paint() {
      const q = qEl.value.trim().toLowerCase(), k = kEl.value;
      const rows = ALL_INDEX.filter(r => (!k || r.kind === k) && (!q || (r.num + ' ' + r.title).toLowerCase().includes(q)));
      cEl.textContent = `${rows.length} entries`;
      list.innerHTML = rows.map(r => `<a class="idx-row" href="#lesson/${r.lessonId}"><span class="idx-num">${r.num}</span><span>${r.title}</span><span class="idx-kind">${r.kind}</span></a>`).join('');
      typesetMath(list);
    }
    qEl.oninput = paint; kEl.onchange = paint; paint();
  }

  function renderVideos() {
    app.innerHTML = `<div class="les-eyebrow">Think Again Math</div><h1 style="margin:0 0 10px;">Video Lectures</h1><div class="yt-banner">For detailed video lectures, explore the complete Point-Set Topology course on YouTube through this <a href="${PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">link</a>.</div><div class="mod-grid" style="margin-top:22px;">
      <a class="mod-card" href="${PLAYLIST_URL}" target="_blank" rel="noopener noreferrer" style="--mc:#f43f5e"><small>Complete Series</small><h3>Point-Set Topology Full Playlist</h3><p>Verified HTTPS YouTube playlist beginning with Foundations &amp; Lesson 0.1.</p><div class="mod-card-foot"><span>Watch on YouTube</span><span>→</span></div></a>
    </div>`;
  }

  function renderRefs() {
    app.innerHTML = `<div class="les-eyebrow">Bibliography</div><h1 style="margin:0 0 16px;">Scholarly References</h1>` +
      REFERENCES.map(([c, t]) => `<div class="card history" style="margin:12px 0;padding:16px 20px;"><span class="card-tag">${t}</span><p style="margin:0;">${c}</p></div>`).join('');
  }

  function route() {
    document.body.classList.remove('sb-mobile-open');
    const h = (location.hash || '#home').slice(1);
    document.querySelectorAll('.qlink').forEach(a => a.classList.toggle('active', a.dataset.route === h));
    if (h.startsWith('lesson/')) renderLesson(h.slice(7));
    else if (h === 'labs') renderLabs();
    else if (h === 'quizzes') renderQuizzes();
    else if (h === 'index') renderIndex();
    else if (h === 'videos') renderVideos();
    else if (h === 'refs') renderRefs();
    else renderHome();
    typesetMath(app);
    typesetMath(sbMod);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  buildSidebar();
  window.addEventListener('hashchange', route);
  route();
  const mjCheck = setInterval(() => {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      clearInterval(mjCheck);
      typesetMath(app);
      typesetMath(sbMod);
    }
  }, 150);

})();
