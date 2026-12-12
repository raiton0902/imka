(function () {
  'use strict';

  const TL = window.TL;
  const PAGE = document.body.dataset.page;
  const DEFAULT_PRODUCT = 'linen-shirt';
  const MEASURE = { chest: 96, waist: 80, hip: 98, length: null };
  /* One id per TAB, not per browser: two windows on one laptop must be two clients.
     An explicit ?cid= wins, so a fixed rig can pin its identity. */
  const CID = (function () {
    const fromUrl = new URLSearchParams(location.search).get('cid');
    if (fromUrl) return fromUrl;
    try {
      let id = sessionStorage.getItem('sm-cid');
      if (!id) {
        id = 'c' + Math.random().toString(36).slice(2, 10);
        sessionStorage.setItem('sm-cid', id);
      }
      return id;
    } catch {
      return 'c' + Math.random().toString(36).slice(2, 10);
    }
  })();

  const CATALOG = [
    {
      id: 'linen-shirt', name: 'Linen Shirt', gender: 'Men', cat: 'Shirts', price: '$39.90',
      art: 'shirt', rec: 'M',
      desc: 'Breathable linen, straight cut through the body. Wears slightly loose at the waist.',
      rows: [{ key: 'chest', label: 'Chest' }, { key: 'waist', label: 'Waist' }, { key: 'length', label: 'Length' }],
      chart: { S: { chest: 96, waist: 92, length: 72 }, M: { chest: 100, waist: 96, length: 74 }, L: { chest: 104, waist: 100, length: 76 } }
    },
    {
      id: 'crew-tee', name: 'Crew Neck Tee', gender: 'Men', cat: 'Tops', price: '$14.90',
      art: 'tee', rec: 'M',
      desc: 'Mid-weight cotton with a clean surface. True to size at the chest.',
      rows: [{ key: 'chest', label: 'Chest' }, { key: 'waist', label: 'Waist' }, { key: 'length', label: 'Length' }],
      chart: { S: { chest: 92, waist: 88, length: 66 }, M: { chest: 96, waist: 92, length: 68 }, L: { chest: 100, waist: 96, length: 70 } }
    },
    {
      id: 'utility-jacket', name: 'Utility Jacket', gender: 'Men', cat: 'Outerwear', price: '$59.90',
      art: 'jacket', rec: 'M',
      desc: 'Unlined overshirt jacket. Room to layer a tee underneath.',
      rows: [{ key: 'chest', label: 'Chest' }, { key: 'waist', label: 'Waist' }, { key: 'length', label: 'Length' }],
      chart: { S: { chest: 100, waist: 96, length: 68 }, M: { chest: 104, waist: 100, length: 70 }, L: { chest: 108, waist: 104, length: 72 } }
    },
    {
      id: 'relaxed-trousers', name: 'Relaxed Trousers', gender: 'Men', cat: 'Bottoms', price: '$34.90',
      art: 'trousers', rec: 'M',
      desc: 'Pleated front, tapered leg. Sits at the natural waist.',
      rows: [{ key: 'hip', label: 'Hip' }, { key: 'waist', label: 'Waist' }, { key: 'length', label: 'Inseam' }],
      chart: { S: { hip: 94, waist: 74, length: 100 }, M: { hip: 98, waist: 78, length: 102 }, L: { hip: 102, waist: 82, length: 104 } }
    },
    {
      id: 'ribbed-tee', name: 'Ribbed Tee', gender: 'Women', cat: 'Tops', price: '$19.90',
      art: 'tee', rec: 'S',
      desc: 'Stretch rib knit that follows the body. Size down for a closer fit.',
      rows: [{ key: 'chest', label: 'Chest' }, { key: 'waist', label: 'Waist' }, { key: 'length', label: 'Length' }],
      chart: { S: { chest: 88, waist: 70, length: 60 }, M: { chest: 92, waist: 74, length: 62 }, L: { chest: 96, waist: 78, length: 64 } }
    },
    {
      id: 'poplin-shirt', name: 'Poplin Shirt', gender: 'Women', cat: 'Shirts', price: '$29.90',
      art: 'shirt', rec: 'S',
      desc: 'Crisp cotton poplin with a dropped shoulder. Straight through the body.',
      rows: [{ key: 'chest', label: 'Chest' }, { key: 'waist', label: 'Waist' }, { key: 'length', label: 'Length' }],
      chart: { S: { chest: 92, waist: 88, length: 68 }, M: { chest: 96, waist: 92, length: 70 }, L: { chest: 100, waist: 96, length: 72 } }
    },
    {
      id: 'midi-skirt', name: 'Midi Skirt', gender: 'Women', cat: 'Bottoms', price: '$39.90',
      art: 'skirt', rec: 'M',
      desc: 'A-line midi with a hidden side zip. Falls below the knee.',
      rows: [{ key: 'hip', label: 'Hip' }, { key: 'waist', label: 'Waist' }, { key: 'length', label: 'Length' }],
      chart: { S: { hip: 92, waist: 68, length: 78 }, M: { hip: 96, waist: 72, length: 80 }, L: { hip: 100, waist: 76, length: 82 } }
    },
    {
      id: 'trench-coat', name: 'Trench Coat', gender: 'Women', cat: 'Outerwear', price: '$89.90',
      art: 'coat', rec: 'M',
      desc: 'Double-breasted trench with a belted waist. Cut for a coat layer.',
      rows: [{ key: 'chest', label: 'Chest' }, { key: 'waist', label: 'Waist' }, { key: 'length', label: 'Length' }],
      chart: { S: { chest: 104, waist: 100, length: 112 }, M: { chest: 108, waist: 104, length: 114 }, L: { chest: 112, waist: 108, length: 116 } }
    }
  ];

  const BY_ID = {};
  for (const p of CATALOG) BY_ID[p.id] = p;

  const ART = {
    tee: '<path d="M42 30 L54 26 Q60 34 66 26 L78 30 L100 54 L88 64 L82 58 L82 120 L38 120 L38 58 L32 64 L20 54 Z"/>',
    shirt: '<path d="M40 28 L52 24 L60 34 L68 24 L80 28 L100 52 L88 62 L82 56 L82 124 L38 124 L38 56 L32 62 L20 52 Z"/>' +
      '<path d="M52 24 L60 34 L68 24"/><path d="M60 34 L60 124"/>' +
      '<circle cx="60" cy="56" r="1.8"/><circle cx="60" cy="80" r="1.8"/><circle cx="60" cy="104" r="1.8"/>',
    jacket: '<path d="M38 28 L52 24 L60 30 L68 24 L82 28 L102 54 L90 64 L84 58 L84 122 L36 122 L36 58 L30 64 L18 54 Z"/>' +
      '<path d="M60 30 L60 122"/><path d="M52 24 L60 30 L68 24"/>' +
      '<path d="M42 88 L54 88"/><path d="M66 88 L78 88"/>',
    trousers: '<path d="M40 26 L80 26 L84 128 L63 128 L60 78 L57 128 L36 128 Z"/>' +
      '<path d="M40 36 L80 36"/>',
    skirt: '<path d="M42 28 L78 28 L90 124 L30 124 Z"/>' +
      '<path d="M42 28 L78 28"/><path d="M60 28 L60 124"/>',
    coat: '<path d="M36 26 L52 22 L60 30 L68 22 L84 26 L104 52 L92 62 L86 56 L86 136 L34 136 L34 56 L28 62 L16 52 Z"/>' +
      '<path d="M52 22 L60 32 L68 22"/><path d="M60 32 L60 136"/><path d="M34 88 L86 88"/>'
  };

  const CUES = {
    down: '<path d="M60 18 L60 98"/><path d="M32 72 L60 100 L88 72"/>',
    up: '<path d="M60 102 L60 22"/><path d="M32 48 L60 20 L88 48"/>',
    right: '<path d="M18 60 L98 60"/><path d="M70 32 L98 60 L70 88"/>',
    none: ''
  };

  const BEAT_LABEL = {
    attract: 'Standby',
    positioning: 'Positioning',
    ready: 'Hold still',
    countdown: 'Capturing',
    measuring: 'Scanning',
    browse: 'Catalog',
    result: 'Fit Result',
    thanks: 'Complete'
  };

  const STEPS = [
    { id: 1, label: 'Stand & Position' },
    { id: 2, label: 'Scan' },
    { id: 3, label: 'Browse' },
    { id: 4, label: 'Fit Result' }
  ];

  const BEAT_STEP = {
    attract: 1,
    positioning: 1,
    ready: 2,
    countdown: 2,
    measuring: 2,
    browse: 3,
    result: 4,
    thanks: 4
  };

  let filter = 'All';
  /* true when there is no server: the beat comes from the wall clock */
  let CLOCK = false;
  /* in clock mode a tap cannot move the demo clock, so a chosen garment is shown
     locally, over the beat, until the visitor goes back */
  let localPick = null;
  let lastBeatSeen = null;
  let current = null;
  /* server-clock correction: added to Date.now() so elapsed is measured on the
     server's clock, not each laptop's (skewed) wall clock */
  let clockOffset = 0;
  let pendingFlipRect = null;
  let pendingBackFlip = null;
  let lastRenderedKey = null;
  let lastFooterKey = null;
  let lastCountShown = null;
  function nowMs() { return Date.now() + clockOffset; }

  const SPRING = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const REDUCED_MOTION = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animatePop(el) {
    if (!el || REDUCED_MOTION() || !el.animate) return;
    el.animate(
      [
        { opacity: 0.3, transform: 'translateY(12px) scale(0.94)' },
        { opacity: 1, transform: 'none' }
      ],
      { duration: 340, easing: SPRING }
    );
  }

  function animateStagger(selector) {
    if (REDUCED_MOTION()) return;
    const nodes = document.querySelectorAll(selector);
    nodes.forEach((el, i) => {
      if (!el.animate) return;
      el.animate(
        [
          { opacity: 0, transform: 'translateY(14px) scale(0.985)' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 420, delay: Math.min(i * 45, 240), easing: SPRING, fill: 'both' }
      );
    });
  }

  function runFlipMorph(selector, fromRect) {
    if (!fromRect || REDUCED_MOTION()) return;
    const target = document.querySelector(selector);
    if (!target || !target.animate) return;
    const to = target.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const dx = fromRect.left - to.left;
    const dy = fromRect.top - to.top;
    const sx = fromRect.width / to.width;
    const sy = fromRect.height / to.height;
    target.animate(
      [
        { transformOrigin: 'top left', transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + sx + ', ' + sy + ')' },
        { transformOrigin: 'top left', transform: 'none' }
      ],
      { duration: 480, easing: SPRING }
    );
  }

  function applyResultEffects(animateStaggerCards) {
    if (pendingFlipRect) {
      const rect = pendingFlipRect;
      pendingFlipRect = null;
      runFlipMorph('.result-garment .detail-art', rect);
    }
    if (animateStaggerCards) animateStagger('.result-side > *');
    animatePop(document.getElementById('result-size'));
  }

  function garment(kind) {
    const art = ART[kind] || ART.tee;
    return '<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + art + '</svg>';
  }

  function cue(name) {
    const path = CUES[name] || '';
    if (!path) return '';
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' + path + '</svg>';
  }

  function money(p) {
    return '<span class="card-price">' + p.price + '</span>';
  }

  function recommendSize(p, m) {
    let best = p.rec || 'M';
    let bestScore = Infinity;
    for (const sz of ['S', 'M', 'L']) {
      const c = p.chart[sz];
      if (!c) continue;
      let score = 0;
      for (const r of p.rows) {
        const body = m[r.key];
        const gar = c[r.key];
        if (body == null || gar == null) continue;
        const diff = gar - body;
        /* Penalize negative ease (too tight); prefer 2–4 cm ease */
        score += diff < 0 ? Math.abs(diff) * 10 + 20 : Math.abs(diff - 3);
      }
      if (score < bestScore) {
        bestScore = score;
        best = sz;
      }
    }
    return best;
  }

  function fitBadge(p) {
    return '<span class="card-fit">Fit: ' + recommendSize(p, MEASURE) + '</span>';
  }

  function card(p) {
    const rec = recommendSize(p, MEASURE);
    return '<button class="card" data-pick="' + p.id + '" aria-label="' + p.name + ', ' + p.price + ', Recommended size ' + rec + '">' +
      '<span class="card-art">' + fitBadge(p) + garment(p.art) + '</span>' +
      '<span class="card-meta">' +
      '<span class="card-title-group"><span class="card-name">' + p.name + '</span>' + money(p) + '</span>' +
      '<span class="btn-icon" aria-hidden="true">&nearr;</span>' +
      '</span>' +
      '</button>';
  }

  function attractView() {
    return '<section class="view attract-bento">' +
      '<div class="bento-dark attract-main">' +
      '<div>' +
      '<p class="eyebrow">Store A &mdash; Smart Mirror</p>' +
      '<h1>Precision fit in twelve seconds.</h1>' +
      '<p class="lede">Step onto the floor mark for a contactless 3D body scan, then browse tailored size recommendations across the collection.</p>' +
      '</div>' +
      '<div class="attract-cta-row">' +
      '<button class="btn btn-accent btn-hero" data-advance>Start Body Scan &rarr;</button>' +
      '</div>' +
      '</div>' +
      '<div class="attract-side">' +
      '<div class="attract-stat">' +
      '<div><p class="eyebrow">Scan Duration</p><p class="lede">Contactless optical</p></div>' +
      '<div class="attract-numeral">12<span>s</span></div>' +
      '</div>' +
      '<ol class="attract-steps">' +
      '<li><span class="step-num">01</span><div><strong>Stand &amp; Scan</strong><span>Align on the floor mark</span></div></li>' +
      '<li><span class="step-num">02</span><div><strong>Instant Fit</strong><span>Chest, waist &amp; hip matched</span></div></li>' +
      '<li><span class="step-num">03</span><div><strong>Browse Catalog</strong><span>Recommended size on every piece</span></div></li>' +
      '</ol>' +
      '</div>' +
      '</section>';
  }

  function positionChipSlider() {
    const wrap = document.querySelector('.chips');
    const active = wrap && wrap.querySelector('.chip.is-active');
    const slider = wrap && wrap.querySelector('.chip-slider');
    if (!wrap || !active || !slider) return;
    const wr = wrap.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    slider.style.width = ar.width + 'px';
    slider.style.transform = 'translateX(' + (ar.left - wr.left - 5) + 'px)';
  }

  function browseView() {
    const cats = ['All', 'Tops', 'Shirts', 'Outerwear', 'Bottoms'];
    const list = CATALOG.filter(p => filter === 'All' || p.cat === filter);
    return '<section class="view browse">' +
      '<div class="bento-dark profile-bar">' +
      '<div>' +
      '<p class="eyebrow">Your Body Profile</p>' +
      '<div class="profile-metrics">' +
      '<div class="metric-item"><span class="metric-val">' + MEASURE.chest + '</span><span class="metric-unit">cm Chest</span></div>' +
      '<div class="metric-item"><span class="metric-val">' + MEASURE.waist + '</span><span class="metric-unit">cm Waist</span></div>' +
      '<div class="metric-item"><span class="metric-val">' + MEASURE.hip + '</span><span class="metric-unit">cm Hip</span></div>' +
      '</div>' +
      '</div>' +
      '<button class="btn btn-rescan" data-rescan>&#x21BA; Rescan</button>' +
      '</div>' +
      '<div class="browse-head">' +
      '<div><h1>Recommended for you</h1></div>' +
      '<div class="chips"><span class="chip-slider" aria-hidden="true"></span>' + cats.map(c =>
        '<button class="chip' + (c === filter ? ' is-active' : '') + '" data-chip="' + c + '">' + c + '</button>'
      ).join('') + '</div>' +
      '</div>' +
      '<div class="grid" id="catalog-grid">' +
      (list.length
        ? list.map(card).join('')
        : '<p class="lede">Nothing in this category yet. Pick another one.</p>') +
      '</div>' +
      '</section>';
  }

  function waitingView(label, title, sub) {
    return '<section class="view center-stage">' +
      '<div class="bento stage-card">' +
      '<p class="eyebrow">' + label + '</p>' +
      '<h1>' + title + '</h1>' +
      '<p class="lede">' + sub + '</p>' +
      '<div class="radar-wrap" id="radar" data-hint="stand" aria-hidden="true">' +
      '<div class="radar-ring"></div><div class="radar-ring is-inner"></div><div class="radar-dot"></div>' +
      '</div>' +
      '<div class="mini" id="mini"></div>' +
      '</div>' +
      '</section>';
  }

  function readyView() {
    return '<section class="view center-stage">' +
      '<div class="bento stage-card">' +
      '<div class="ready-ring" aria-hidden="true"><span></span></div>' +
      '<p class="eyebrow">Ready</p>' +
      '<h1>Hold still</h1>' +
      '<p class="lede">Keep both feet on the mark. Scan begins in a moment.</p>' +
      '</div>' +
      '</section>';
  }

  function countdownView() {
    return '<section class="view count-wrap">' +
      '<div class="bento-dark count-card">' +
      '<p class="eyebrow">Hold your position</p>' +
      '<div class="count-dial">' +
      '<svg class="count-ring" viewBox="0 0 260 260" aria-hidden="true">' +
      '<circle class="ring-bg" cx="130" cy="130" r="120"/>' +
      '<circle class="ring-fg" id="count-ring" cx="130" cy="130" r="120"/>' +
      '</svg>' +
      '<div class="count" id="count">3</div>' +
      '</div>' +
      '</div>' +
      '</section>';
  }

  function measurePhase(elapsed) {
    const p = Math.min(1, Math.max(0, elapsed) / 12000);
    if (p < 0.20) return '01 / DETECTING \u00B7 2D POSE & SILHOUETTE';
    if (p < 0.40) return '02 / DE-CLOTHING \u00B7 STRIPPING APPAREL LAYER';
    if (p < 0.65) return '03 / RECONSTRUCTING \u00B7 3D SMPL MESH INFLATION';
    if (p < 0.88) return '04 / POLISHING \u00B7 DIFFUSION SURFACE REFINEMENT';
    return '05 / CALIBRATING \u00B7 METRIC SCALE LOCKED';
  }

  function measuringView() {
    return '<section class="view measure">' +
      '<div class="bento measure-copy">' +
      '<div>' +
      '<p class="eyebrow">BODY SCANNING</p>' +
      '<h1 id="measure-title" style="margin:12px 0 14px">Reading your body</h1>' +
      '<p class="lede">Keep still while AI reconstructs and refines your 3D proportions from a 2D frame.</p>' +
      '<div class="zone-list">' +
      '<div class="zone-item is-active" id="zone-0"><span>01 &middot; UPPER BODY &amp; CHEST</span><span id="val-0">0 CM</span></div>' +
      '<div class="zone-item" id="zone-1"><span>02 &middot; TORSO &amp; WAIST</span><span id="val-1">0 CM</span></div>' +
      '<div class="zone-item" id="zone-2"><span>03 &middot; HIP &amp; PROPORTIONS</span><span id="val-2">0 CM</span></div>' +
      '</div>' +
      '</div>' +
      '<div>' +
      '<div class="engine-box">' +
      '<div class="measure-phase" id="measure-phase">01 / DETECTING &middot; 2D POSE &amp; SILHOUETTE</div>' +
      '<div class="bar" aria-hidden="true"><i id="progress"></i></div>' +
      '</div>' +
      '<p class="lede" style="margin-top:14px;font-size:13px">Drag on the 3D scan model to orbit or sweep.</p>' +
      '</div>' +
      '</div>' +
      '<div class="figure">' +
      '<iframe src="hairline-scan.html?theme=dark&amp;play=1&amp;embed=1" title="Body scan" scrolling="no" onload="this.classList.add(\'is-loaded\')"></iframe>' +
      '</div>' +
      '</section>';
  }

  function deltaBadge(body, garmentVal) {
    if (body == null) return '';
    const diff = garmentVal - body;
    if (diff >= 0 && diff <= 4) return '<span class="delta-pill is-fit">Perfect Fit</span>';
    if (diff > 4) return '<span class="delta-pill">+' + diff + ' cm ease</span>';
    return '<span class="delta-pill is-tight">' + diff + ' cm snug</span>';
  }

  function resultView(p, s) {
    const rec = recommendSize(p, MEASURE);
    const size = s.size || rec;
    const isRec = size === rec;
    const chart = p.chart[size];
    const rows = p.rows.map(r => {
      const body = MEASURE[r.key];
      return '<tr><th>' + r.label + '</th><td>' + (body == null ? '&mdash;' : body + ' cm') +
        '</td><td>' + chart[r.key] + ' cm' + deltaBadge(body, chart[r.key]) + '</td></tr>';
    }).join('');

    const consent = s.consent === null
      ? '<div class="bento consent">' +
        '<p>Save anonymous measurement profile to calibrate future size matching?</p>' +
        '<div class="consent-actions">' +
        '<button class="btn btn-secondary" data-consent="yes">Yes</button>' +
        '<button class="btn btn-secondary" data-consent="no">No</button>' +
        '</div></div>'
      : '<div class="bento consent">' +
        '<p class="consent-note' + (s.consent ? ' is-yes' : '') + '">' +
        (s.consent ? 'Saved. Thank you for contributing.' : 'No data shared. Your measurement is discarded.') +
        '</p></div>';

    return '<section class="view result-grid">' +
      '<div class="bento result-garment">' +
      '<div class="detail-art">' + garment(p.art) + '</div>' +
      '<div class="result-garment-meta">' +
      '<p class="eyebrow">' + p.gender + ' &middot; ' + p.cat + '</p>' +
      '<h2>' + p.name + '</h2>' +
      '<p class="price">' + p.price + '</p>' +
      '<p class="lede">' + p.desc + '</p>' +
      '</div>' +
      '</div>' +
      '<div class="result-side">' +
      '<div class="result-hero">' +
      '<div>' +
      '<span class="rec-badge' + (isRec ? ' is-rec' : '') + '">' + (isRec ? 'Recommended: Size ' + rec : 'Recommended: ' + rec + ' &middot; Viewing ' + size) + '</span>' +
      '<div class="size" id="result-size">' + size + '</div>' +
      '</div>' +
      '<div class="size-picker">' + ['S', 'M', 'L'].map(sz =>
        '<button class="size-option' + (sz === size ? ' is-selected' : '') + '" data-size="' + sz + '" ' +
        'aria-pressed="' + (sz === size) + '">' + sz + (sz === rec ? '<span class="size-rec-dot">Fit</span>' : '') + '</button>'
      ).join('') + '</div>' +
      '</div>' +
      '<div class="bento compare-card">' +
      '<table class="compare"><thead><tr><th>Measurement</th><th>You</th><th>Size ' + size + '</th></tr></thead><tbody>' +
      rows +
      '</tbody></table>' +
      '</div>' +
      consent +
      '</div>' +
      '</section>';
  }

  function thanksView() {
    return '<section class="view center-stage">' +
      '<div class="bento-dark stage-card">' +
      '<p class="eyebrow">All done</p>' +
      '<h1>Thank you</h1>' +
      '<p class="lede">Step away from the mark and the mirror will reset for the next customer.</p>' +
      '</div>' +
      '</section>';
  }

  function footerView(s) {
    switch (s.beat) {
      case 'positioning':
        if (CLOCK) return '';
        return '<button class="btn btn-secondary" data-cancel>Cancel</button>' +
          '<button class="btn btn-primary" data-advance>I\'m ready</button>';
      case 'browse':
        if (CLOCK) return '';
        return '<button class="btn btn-secondary" data-finish>Finish</button>';
      case 'result':
        if (CLOCK) return '';
        return '<button class="btn btn-secondary" data-back-catalog>Back to catalog</button>' +
          '<button class="btn btn-primary" data-finish>Done</button>';
      default:
        return '';
    }
  }

  function setHTML(id, html) {
    const node = document.getElementById(id);
    if (node) node.innerHTML = html;
  }

  function renderStepper(beat) {
    const active = BEAT_STEP[beat] || 1;
    const html = STEPS.map(st => {
      const cls = st.id < active ? 'is-done' : (st.id === active ? 'is-active' : '');
      return '<span class="stepper-item ' + cls + '">' +
        '<span class="stepper-num">' + st.id + '</span>' +
        '<span class="stepper-text">' + st.label + '</span>' +
        '</span>';
    }).join('');
    setHTML('stepper', html);
  }

  function renderInput(s) {
    const p = BY_ID[s.product] || BY_ID[DEFAULT_PRODUCT];
    const inClockPick = Boolean(CLOCK && localPick && BY_ID[localPick] && s.beat !== 'thanks');

    /* drop a hand-picked garment only when a new loop starts, not on every repaint */
    const entering = s.beat !== lastBeatSeen;
    lastBeatSeen = s.beat;
    if (entering && (s.beat === 'attract' || s.beat === 'thanks')) localPick = null;

    const activeBeat = inClockPick ? 'result' : s.beat;
    const activeProduct = inClockPick ? localPick : s.product;
    const renderKey = [activeBeat, activeProduct, s.size, s.consent, filter, inClockPick ? 'clock-pick' : 'normal'].join('|');
    const footerKey = inClockPick ? 'clock-pick' : s.beat + '|' + (CLOCK ? '1' : '0');

    const beatBadge = document.getElementById('beat-label');
    beatBadge.textContent = inClockPick ? 'Fit Result' : (BEAT_LABEL[s.beat] || '');
    beatBadge.classList.toggle('is-scanning', !inClockPick && s.beat === 'measuring');
    renderStepper(activeBeat);

    if (renderKey !== lastRenderedKey) {
      const prevMode = lastRenderedKey ? lastRenderedKey.split('|')[0] : null;
      const beatChanged = prevMode !== activeBeat;
      lastRenderedKey = renderKey;

      let html = '';
      if (inClockPick) {
        html = resultView(BY_ID[localPick], { ...s, product: localPick });
      } else {
        switch (s.beat) {
          case 'attract': html = attractView(); break;
          case 'positioning': html = waitingView('Position', 'Follow the top screen', 'Face the mirror and follow the distance cues.'); break;
          case 'ready': html = readyView(); break;
          case 'countdown': html = countdownView(); break;
          case 'measuring': html = measuringView(); break;
          case 'browse': html = browseView(); break;
          case 'result': html = resultView(p, s); break;
          case 'thanks': html = thanksView(); break;
          default: html = '';
        }
      }

      setHTML('main', html);

      if (activeBeat === 'result') {
        applyResultEffects(beatChanged || Boolean(pendingFlipRect));
      } else if (activeBeat === 'browse') {
        requestAnimationFrame(positionChipSlider);
        if (pendingBackFlip) {
          const back = pendingBackFlip;
          pendingBackFlip = null;
          runFlipMorph('[data-pick="' + back.id + '"] .card-art', back.rect);
        } else if (beatChanged) {
          animateStagger('.grid .card');
        }
      } else if (beatChanged && activeBeat === 'attract') {
        animateStagger('.attract-bento > *, .attract-steps li');
      }
    }

    if (footerKey !== lastFooterKey) {
      lastFooterKey = footerKey;
      setHTML('footer', inClockPick
        ? '<button class="btn btn-secondary" data-unpick>Back to catalog</button>'
        : footerView(s));
    }

    if (!inClockPick) updateInput(s, nowMs() - s.startedAt);
  }

  function updateInput(s, elapsed) {
    const safeElapsed = Math.max(0, elapsed);
    if (s.beat === 'countdown') {
      const node = document.getElementById('count');
      const val = String(Math.min(3, Math.max(1, 3 - Math.floor(safeElapsed / 1000))));
      if (node && node.textContent !== val) {
        node.textContent = val;
        animatePop(node);
      }
      const ring = document.getElementById('count-ring');
      if (ring) {
        const p = Math.min(1, safeElapsed / 3000);
        ring.style.strokeDashoffset = String(754 * (1 - p));
      }
    }
    if (s.beat === 'measuring') {
      const p = Math.min(1, safeElapsed / 12000);
      const bar = document.getElementById('progress');
      if (bar) bar.style.setProperty('--p', String(p));
      const phase = document.getElementById('measure-phase');
      if (phase) phase.textContent = measurePhase(safeElapsed);

      const titleEl = document.getElementById('measure-title');
      if (titleEl) {
        titleEl.textContent = p < 0.65 ? 'Reading your body' : (p < 0.88 ? 'Polishing 3D mesh' : 'Metric scale locked');
      }

      const beatBadge = document.getElementById('beat-label');
      if (beatBadge) {
        beatBadge.textContent = p < 0.65 ? 'Scanning' : (p < 0.88 ? 'Polishing Mesh' : 'Completed');
      }

      const targets = [MEASURE.chest, MEASURE.waist, MEASURE.hip];
      const windows = [[0.40, 0.72], [0.52, 0.82], [0.64, 0.92]];
      const activeIdx = p < 0.52 ? 0 : (p < 0.72 ? 1 : 2);
      for (let i = 0; i < 3; i++) {
        const z = document.getElementById('zone-' + i);
        const valEl = document.getElementById('val-' + i);
        if (z) {
          z.classList.toggle('is-done', p >= windows[i][1]);
          z.classList.toggle('is-active', p >= windows[i][0] && p < windows[i][1]);
        }
        if (valEl) {
          const [t0, t1] = windows[i];
          const localP = Math.max(0, Math.min(1, (p - t0) / (t1 - t0)));
          valEl.textContent = Math.round(localP * targets[i]) + ' CM';
        }
      }
    }
    if (s.beat === 'positioning') {
      const mini = document.getElementById('mini');
      const radar = document.getElementById('radar');
      const hint = TL.hintAt(safeElapsed);
      if (mini) {
        mini.textContent = hint.text;
        mini.className = 'mini' + (hint.tone ? ' ' + hint.tone : '');
      }
      if (radar) radar.dataset.hint = hint.id;
    }
  }

  let lastHint = null;

  let topState = { word: null, sub: null, cue: null, scan: null };

  function ensureTopShell() {
    const host = document.getElementById('top');
    let shell = host.querySelector('.top');
    if (!shell) {
      host.innerHTML =
        '<div class="top">' +
        '<div class="top-pill">Store A &middot; Smart Mirror</div>' +
        '<div class="word" id="word"></div>' +
        '<div class="sub" id="top-sub" hidden></div>' +
        '<div class="cue" id="top-cue" hidden></div>' +
        '<div class="scan" id="top-scan" hidden></div>' +
        '</div>';
      shell = host.querySelector('.top');
    }
    return shell;
  }

  function paintTop(s, elapsed) {
    let word = '';
    let sub = '';
    let tone = '';
    let cueName = 'none';
    let anim = '';
    let showScan = false;

    switch (s.beat) {
      case 'attract':
        word = 'Stand here';
        sub = 'On the mark';
        cueName = 'down';
        anim = 'hint-down';
        break;
      case 'positioning': {
        const hint = TL.hintAt(elapsed);
        word = hint.text;
        tone = hint.tone;
        cueName = hint.cue;
        anim = hint.anim;
        lastHint = hint.id;
        break;
      }
      case 'ready':
        word = 'Hold still';
        tone = 'tone-success';
        break;
      case 'countdown':
        word = String(Math.min(3, Math.max(1, 3 - Math.floor(Math.max(0, elapsed) / 1000))));
        break;
      case 'measuring':
        word = 'Measuring';
        showScan = true;
        break;
      case 'browse':
        word = 'Scan complete';
        sub = 'Pick a garment on the right';
        cueName = 'right';
        anim = 'hint-right';
        break;
      case 'result':
        word = 'Check your fit';
        sub = 'See right screen';
        cueName = 'right';
        anim = 'hint-right';
        break;
      case 'thanks':
        word = 'Thank you';
        tone = 'tone-success';
        break;
      default:
        word = '';
    }

    let canvasClass = '';
    if (s.beat === 'countdown' || tone === 'tone-warning') canvasClass = 'canvas-vermilion';

    const shell = ensureTopShell();
    const cls = ['top', canvasClass, tone, anim, s.beat === 'countdown' ? 'is-count' : ''].filter(Boolean).join(' ');
    if (shell.className !== cls) shell.className = cls;

    const wordEl = document.getElementById('word');
    const subEl = document.getElementById('top-sub');
    const cueEl = document.getElementById('top-cue');
    const scanEl = document.getElementById('top-scan');

    if (word !== topState.word) {
      topState.word = word;
      wordEl.textContent = word;
      animatePop(wordEl);
    }
    if (sub !== topState.sub) {
      topState.sub = sub;
      subEl.textContent = sub;
      subEl.hidden = !sub;
      if (sub) animatePop(subEl);
    }
    if (cueName !== topState.cue) {
      topState.cue = cueName;
      cueEl.innerHTML = cueName !== 'none' ? cue(cueName) : '';
      cueEl.hidden = cueName === 'none';
      if (cueName !== 'none') animatePop(cueEl);
    }
    if (showScan !== topState.scan) {
      topState.scan = showScan;
      scanEl.hidden = !showScan;
    }
    lastCountShown = s.beat === 'countdown' ? word : null;
  }

  function renderTop(s) {
    paintTop(s, nowMs() - s.startedAt);
  }

  function updateTop(s, elapsed) {
    if (s.beat === 'countdown') {
      const node = document.getElementById('word');
      const val = String(Math.min(3, Math.max(1, 3 - Math.floor(Math.max(0, elapsed) / 1000))));
      if (node && val !== lastCountShown) {
        lastCountShown = val;
        node.textContent = val;
        animatePop(node);
      }
      return;
    }
    if (s.beat === 'positioning') {
      const hint = TL.hintAt(elapsed);
      if (hint.id !== lastHint) paintTop(s, elapsed);
    }
  }

  function tickUI() {
    if (!current) return;
    const elapsed = nowMs() - current.startedAt;
    if (PAGE === 'input') updateInput(current, elapsed);
    else if (PAGE === 'top') updateTop(current, elapsed);
  }

  function ticker() {
    tickUI();
    requestAnimationFrame(ticker);
  }

  function apply(s) {
    current = s;
    if (PAGE === 'input') renderInput(s);
    else if (PAGE === 'top') renderTop(s);
  }

  /* ---------- sources ---------- */

  /* Clock mode: no server anywhere. The beat is derived from the wall clock, so any
     number of devices agree no matter when they were opened or reloaded. Choices that
     belong to one screen (product, size, consent) stay local and never move the beat. */
  function localSource() {
    const listeners = [];
    let product = DEFAULT_PRODUCT;
    let size = null;
    let consent = null;
    let seq = 0;
    let lastBeat = null;
    let timer = null;

    function snapshot(now) {
      const b = TL.beatAt(now);
      if (b.name !== lastBeat) {
        lastBeat = b.name;
        if (b.name === 'attract') { size = null; consent = null; }
        seq += 1;
      }
      return {
        beat: b.name,
        startedAt: now - b.elapsed,
        product, size, consent, seq
      };
    }

    function emit() {
      const s = snapshot(Date.now());
      listeners.forEach(fn => fn(s));
      schedule();
    }

    function schedule() {
      clearTimeout(timer);
      const b = TL.beatAt(Date.now());
      timer = setTimeout(emit, Math.max(60, b.duration - b.elapsed + 20));
    }

    schedule();

    return {
      onState(fn) {
        listeners.push(fn);
        fn(snapshot(Date.now()));
      },
      send(msg) {
        switch (msg.type) {
          case 'pick':
            product = msg.product;
            size = null;
            listeners.forEach(fn => fn(snapshot(Date.now())));
            break;
          case 'size':
            size = msg.value || null;
            listeners.forEach(fn => fn(snapshot(Date.now())));
            break;
          case 'consent':
            consent = !!msg.value;
            listeners.forEach(fn => fn(snapshot(Date.now())));
            break;
          default:
            /* advance / cancel / rescan / finish belong to the shared clock */
            break;
        }
      }
    };
  }

  function remoteSource(role, onFirstState) {
    const listeners = [];
    let first = true;
    const es = new EventSource('/events?cid=' + encodeURIComponent(CID) + '&role=' + encodeURIComponent(role));

    es.onmessage = ev => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.type === 'state') {
        if (first) { first = false; onFirstState && onFirstState(); }
        listeners.forEach(fn => fn(msg.state, msg.serverNow));
      }
      if (msg.type === 'role-taken') showRoleTaken();
    };

    return {
      onState(fn) { listeners.push(fn); },
      close() { es.close(); },
      send(msg) {
        msg.cid = CID;
        fetch('/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(msg)
        }).catch(() => { /* offline: clock fallback still runs */ });
      }
    };
  }

  function showOffline() {
    if (document.querySelector('.offline')) return;
    const tag = document.createElement('div');
    tag.className = 'offline';
    tag.textContent = 'Server offline · local clock';
    document.body.appendChild(tag);
  }

  function showRoleTaken() {
    if (document.querySelector('.blocker')) return;
    const div = document.createElement('div');
    div.className = 'blocker';
    div.innerHTML = '<p class="eyebrow">Screen in use</p>' +
      '<h1>This role is taken</h1>' +
      '<p class="lede">Another device is already using this screen. Pick the other role on this device.</p>' +
      '<button class="btn btn-primary" id="back">Choose a screen</button>';
    document.body.appendChild(div);
    document.getElementById('back').addEventListener('click', () => {
      window.location.href = '/';
    });
  }

  /* ---------- picker ---------- */

  function initPicker() {
    const wrap = document.getElementById('roles');
    const note = document.getElementById('picker-note');
    const pairUrl = document.getElementById('pair-url');
    const pairHint = document.getElementById('pair-hint');
    const here = location.origin + location.pathname.replace(/index\.html$/, '');
    /* static host: no server, so both screens run on their own clock */
    let staticHost = false;

    function paint(taken) {
      const options = [
        { role: 'input', name: 'Right screen', desc: 'Touch screen. Pick garments and read the size.' },
        { role: 'top', name: 'Top screen', desc: 'Guidance only. Big words, no touching.' }
      ];
      wrap.innerHTML = options.map(o => {
        const busy = taken[o.role];
        return '<button class="role" data-role="' + o.role + '"' + (busy ? ' disabled' : '') + '>' +
          '<span class="role-name">' + o.name + '</span>' +
          '<span class="role-desc">' + o.desc + '</span>' +
          '<span class="role-status">' + (busy ? 'In use' : 'Available') + '</span>' +
          '</button>';
      }).join('');
    }

    /* the address the second device needs, on screen instead of in a console */
    function paintPair() {
      fetch('/info')
        .then(r => r.json())
        .then(info => {
          if (!pairUrl) return;
          if (info.best) {
            pairUrl.textContent = 'http://' + info.best + ':' + info.port;
            pairUrl.classList.remove('is-muted');
            if (pairHint) pairHint.textContent = 'Type this address in the other device, then pick "Top screen".';
          } else {
            pairUrl.textContent = info.hostname ? 'http://' + info.hostname + ':' + info.port : 'no network';
            pairUrl.classList.add('is-muted');
            if (pairHint) pairHint.textContent = 'No network found. Turn on the hotspot, or open a second window on this laptop.';
          }
        })
        .catch(() => {
          if (!pairUrl) return;
          staticHost = true;
          pairUrl.textContent = here;
          pairUrl.classList.remove('is-muted');
          if (pairHint) pairHint.textContent = 'Open this same address on the other device and pick "Top screen". Both screens run on their own clock.';
        });
    }

    function pollRoles() {
      fetch('/roles')
        .then(r => r.json())
        .then(taken => {
          note.textContent = '';
          paint(taken);
        })
        .catch(() => {
          staticHost = true;
          paint({ input: false, top: false });
          note.textContent = 'No server here: each screen runs the demo clock on its own.';
        });
    }

    pollRoles();
    paintPair();
    setInterval(() => {
      paintPair();
      pollRoles();
    }, 4000);

    wrap.addEventListener('click', e => {
      const btn = e.target.closest('[data-role]');
      if (!btn || btn.disabled) return;
      const role = btn.dataset.role;
      const page = role === 'input' ? 'input.html' : 'top.html';
      const q = new URLSearchParams({ role });
      if (staticHost) q.set('sync', 'clock');
      window.location.href = page + '?' + q.toString();
    });
  }

  /* ---------- boot ---------- */

  if (PAGE === 'picker') {
    initPicker();
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const role = params.get('role') || (PAGE === 'input' ? 'input' : 'top');

  let source = null;
  let gotState = false;

  function attach(src) {
    source = src;
    src.onState((s, serverNow) => {
      gotState = true;
      clockOffset = serverNow ? serverNow - Date.now() : 0;
      apply(s);
    });
  }

  if (params.get('sync') === 'clock') {
    CLOCK = true;
    attach(localSource());
  } else {
    const remote = remoteSource(role, () => { gotState = true; });
    attach(remote);
    setTimeout(() => {
      if (!gotState) {
        remote.close();
        CLOCK = true;
        attach(localSource());
        showOffline();
      }
    }, 4000);
  }

  requestAnimationFrame(ticker);
  /* RAF pauses on occluded/background windows; this keeps the mini hint, countdown
     and measuring bar moving even then, so the two screens cannot drift apart */
  setInterval(tickUI, 200);

  if (PAGE === 'top') {
    const release = document.getElementById('release');
    if (release) {
      release.addEventListener('click', () => {
        source.send({ type: 'release-role' });
        setTimeout(() => { window.location.href = '/'; }, 150);
      });
    }
  }

  document.addEventListener('click', e => {
    if (PAGE !== 'input') return;

    const pick = e.target.closest('[data-pick]');
    if (pick) {
      const art = pick.querySelector('.card-art');
      if (art) pendingFlipRect = art.getBoundingClientRect();
      if (CLOCK) localPick = pick.dataset.pick;
      source.send({ type: 'pick', product: pick.dataset.pick });
      if (CLOCK && current) renderInput(current);
      return;
    }

    const unpick = e.target.closest('[data-unpick]');
    if (unpick) {
      const detailArt = document.querySelector('.result-garment .detail-art');
      if (detailArt && localPick) pendingBackFlip = { id: localPick, rect: detailArt.getBoundingClientRect() };
      localPick = null;
      if (current) renderInput(current);
      return;
    }

    const consent = e.target.closest('[data-consent]');
    if (consent) { source.send({ type: 'consent', value: consent.dataset.consent === 'yes' }); return; }

    const size = e.target.closest('[data-size]');
    if (size) { source.send({ type: 'size', value: size.dataset.size }); return; }

    const chip = e.target.closest('[data-chip]');
    if (chip) {
      filter = chip.dataset.chip;
      source.send({ type: 'activity' });
      const chips = document.querySelectorAll('.chips .chip');
      chips.forEach(c => c.classList.toggle('is-active', c.dataset.chip === filter));
      positionChipSlider();
      const grid = document.getElementById('catalog-grid');
      if (grid) {
        const list = CATALOG.filter(p => filter === 'All' || p.cat === filter);
        grid.innerHTML = list.length
          ? list.map(card).join('')
          : '<p class="lede">Nothing in this category yet. Pick another one.</p>';
        animateStagger('#catalog-grid .card');
      } else {
        renderInput(current);
      }
      return;
    }

    const rescan = e.target.closest('[data-rescan]');
    if (rescan) { source.send({ type: 'rescan' }); return; }

    const backCatalog = e.target.closest('[data-back-catalog]');
    if (backCatalog) {
      const detailArt = document.querySelector('.result-garment .detail-art');
      if (detailArt && current && current.product) {
        pendingBackFlip = { id: current.product, rect: detailArt.getBoundingClientRect() };
      }
      source.send({ type: 'back-to-catalog' });
      return;
    }

    const finish = e.target.closest('[data-finish]');
    if (finish) { source.send({ type: 'finish' }); return; }

    const cancel = e.target.closest('[data-cancel]');
    if (cancel) { source.send({ type: 'cancel' }); return; }

    const advance = e.target.closest('[data-advance]');
    if (advance) { source.send({ type: 'advance' }); return; }
  });
})();
