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
    attract: 'Ready',
    browse: 'Selection',
    positioning: 'Positioning',
    ready: 'Hold still',
    countdown: 'Capturing',
    measuring: 'Measuring',
    result: 'Your size',
    thanks: 'Complete'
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
  function nowMs() { return Date.now() + clockOffset; }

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

  function card(p) {
    return '<button class="card" data-pick="' + p.id + '" aria-label="' + p.name + ', ' + p.price + '">' +
      '<span class="card-art">' + garment(p.art) + '</span>' +
      '<span class="card-meta"><span class="card-name">' + p.name + '</span>' + money(p) + '</span>' +
      '</button>';
  }

  function attractView() {
    const cats = ['All', 'Tops', 'Shirts', 'Outerwear', 'Bottoms'];
    const list = CATALOG.filter(p => filter === 'All' || p.cat === filter);
    return '<section class="view attract">' +
      '<p class="eyebrow">Store A</p>' +
      '<h1>Pick a garment</h1>' +
      '<p class="lede">Choose what you want to try. The mirror measures you and suggests a size.</p>' +
      '<div class="chips">' + cats.map(c =>
        '<button class="chip' + (c === filter ? ' is-active' : '') + '" data-chip="' + c + '">' + c + '</button>'
      ).join('') + '</div>' +
      (list.length
        ? '<div class="grid">' + list.map(card).join('') + '</div>'
        : '<p class="lede">Nothing in this category yet. Pick another one.</p>') +
      '</section>';
  }

  function browseView(p) {
    const sizes = ['S', 'M', 'L'];
    const chart = '<table class="chart"><thead><tr><th>Size</th>' +
      p.rows.map(r => '<th>' + r.label + '</th>').join('') + '</tr></thead><tbody>' +
      sizes.map(sz => '<tr><th>' + sz + '</th>' +
        p.rows.map(r => '<td>' + p.chart[sz][r.key] + '</td>').join('') + '</tr>').join('') +
      '</tbody></table>';

    return '<section class="view detail">' +
      '<div class="detail-art">' + garment(p.art) + '</div>' +
      '<div class="detail-body">' +
      '<p class="eyebrow">' + p.gender + ' &middot; ' + p.cat + '</p>' +
      '<h1>' + p.name + '</h1>' +
      '<p class="price">' + p.price + '</p>' +
      '<p class="lede">' + p.desc + '</p>' +
      '<div class="meta"><span>Available sizes</span><span>S &middot; M &middot; L</span></div>' +
      '<p class="eyebrow chart-label">Size chart &middot; cm</p>' +
      chart +
      '<ol class="steps"><li>Pick a garment</li><li>Stand on the mark</li><li>Get your size</li></ol>' +
      '</div></section>';
  }

  function waitingView(label, title, sub) {
    return '<section class="view waiting">' +
      '<p class="eyebrow">' + label + '</p>' +
      '<h1>' + title + '</h1>' +
      '<p class="lede">' + sub + '</p>' +
      '<div class="mini" id="mini"></div>' +
      '</section>';
  }

  function countdownView() {
    return '<section class="view count-wrap">' +
      '<p class="eyebrow">Hold your position</p>' +
      '<div class="count" id="count">3</div>' +
      '</section>';
  }

  function measuringView(p) {
    return '<section class="view measure">' +
      '<div class="measure-copy">' +
      '<p class="eyebrow">Measuring</p>' +
      '<h1>Reading your body</h1>' +
      '<p class="lede">' + p.name + ' &middot; ' + p.price + '</p>' +
      '<div class="bar" aria-hidden="true"><i id="progress"></i></div>' +
      '<p class="caption">Drag up and down — the scan ring reads your body, then your size appears.</p>' +
      '</div>' +
      '<div class="figure">' +
      '<iframe src="hairline-scan.html?theme=light&amp;play=1" title="Body scan" scrolling="no"></iframe>' +
      '</div>' +
      '</section>';
  }

  function resultView(p, s) {
    const size = s.size || p.rec;
    const chart = p.chart[size];
    const rows = p.rows.map(r => {
      const body = MEASURE[r.key];
      return '<tr><th>' + r.label + '</th><td>' + (body == null ? '&mdash;' : body + ' cm') +
        '</td><td>' + chart[r.key] + ' cm</td></tr>';
    }).join('');

    const consent = s.consent === null
      ? '<div class="consent">' +
        '<p>Share this measurement to improve AI recommendations?</p>' +
        '<div class="consent-actions">' +
        '<button class="btn btn-secondary" data-consent="yes">Yes</button>' +
        '<button class="btn btn-secondary" data-consent="no">No</button>' +
        '</div></div>'
      : '<div class="consent">' +
        '<p class="consent-note' + (s.consent ? ' is-yes' : '') + '">' +
        (s.consent ? 'Saved. Thank you for contributing.' : 'No data shared. Your measurement is discarded.') +
        '</p></div>';

    return '<section class="view result">' +
      '<p class="eyebrow">' + p.gender + ' &middot; ' + p.name + '</p>' +
      '<div class="result-grid">' +
      '<div class="result-main">' +
      '<div class="size">' + size + '</div>' +
      '<p class="fit">Fits at the chest, slightly loose at the waist. You decide the final size.</p>' +
      '<div class="size-picker">' + ['S', 'M', 'L'].map(sz =>
        '<button class="size-option' + (sz === size ? ' is-selected' : '') + '" data-size="' + sz + '" ' +
        'aria-pressed="' + (sz === size) + '">' + sz + '</button>'
      ).join('') + '</div>' +
      '</div>' +
      '<div class="result-side">' +
      '<table class="compare"><tbody>' +
      '<tr><th>Measurement</th><td>You</td><td>Size ' + size + '</td></tr>' +
      rows +
      '</tbody></table>' +
      consent +
      '</div>' +
      '</div></section>';
  }

  function thanksView() {
    return '<section class="view waiting">' +
      '<p class="eyebrow">All done</p>' +
      '<h1>Thank you</h1>' +
      '<p class="lede">Step away from the mark and the mirror will reset for the next customer.</p>' +
      '</section>';
  }
  function footerView(s) {
    switch (s.beat) {
      case 'browse':
        /* with no shared clock there is no "next beat" to ask for */
        if (CLOCK) return '';
        return '<button class="btn btn-secondary" data-cancel>Back</button>' +
          '<button class="btn btn-primary" data-advance>Measure me</button>';
      case 'positioning':
        if (CLOCK) return '';
        return '<button class="btn btn-secondary" data-cancel>Cancel</button>' +
          '<button class="btn btn-primary" data-advance>I\'m ready</button>';
      case 'result':
        if (CLOCK) return '';
        return '<button class="btn btn-secondary" data-cancel>Pick another</button>' +
          '<button class="btn btn-primary" data-advance>Done</button>';
      default:
        return '';
    }
  }

  function setHTML(id, html) {
    const node = document.getElementById(id);
    if (node) node.innerHTML = html;
  }

  function renderInput(s) {
    const p = BY_ID[s.product] || BY_ID[DEFAULT_PRODUCT];
    document.getElementById('beat-label').textContent = BEAT_LABEL[s.beat] || '';

    /* drop a hand-picked garment only when a new loop starts, not on every repaint */
    const entering = s.beat !== lastBeatSeen;
    lastBeatSeen = s.beat;
    if (entering && (s.beat === 'attract' || s.beat === 'thanks')) localPick = null;

    let html = '';
    switch (s.beat) {
      case 'attract': html = attractView(); break;
      case 'browse': html = browseView(p); break;
      case 'positioning': html = waitingView('Position', 'Follow the top screen', 'Face the mirror and follow the distance cues.'); break;
      case 'ready': html = waitingView('Ready', 'Hold still', 'Keep both feet on the mark.'); break;
      case 'countdown': html = countdownView(); break;
      case 'measuring': html = measuringView(p); break;
      case 'result': html = resultView(p, s); break;
      case 'thanks': html = thanksView(); break;
      default: html = '';
    }

    /* clock mode: a tapped garment stays on screen over the running beat */
    if (CLOCK && localPick && BY_ID[localPick] && s.beat !== 'thanks') {
      html = browseView(BY_ID[localPick]);
      document.getElementById('beat-label').textContent = 'Selection';
      setHTML('main', html);
      setHTML('footer', '<button class="btn btn-secondary" data-unpick>Back to list</button>');
      return;
    }

    setHTML('main', html);
    setHTML('footer', footerView(s));
    updateInput(s, nowMs() - s.startedAt);
  }

  function updateInput(s, elapsed) {
    if (s.beat === 'countdown') {
      const node = document.getElementById('count');
      if (node) node.textContent = String(Math.max(1, 3 - Math.floor(elapsed / 1000)));
    }
    if (s.beat === 'measuring') {
      const bar = document.getElementById('progress');
      if (bar) bar.style.setProperty('--p', String(Math.min(1, elapsed / 12000)));
    }
    if (s.beat === 'positioning') {
      const mini = document.getElementById('mini');
      if (mini) mini.textContent = TL.hintAt(elapsed).text;
    }
  }

  let lastHint = null;

  function paintTop(s, elapsed) {
    let word = '';
    let sub = '';
    let tone = '';
    let cueName = 'none';
    let anim = '';
    let extra = '';

    switch (s.beat) {
      case 'attract':
        word = 'Stand here';
        sub = 'On the mark';
        cueName = 'down';
        anim = 'hint-down';
        break;
      case 'browse':
        word = 'Look right';
        sub = 'Pick on the screen';
        cueName = 'right';
        anim = 'hint-right';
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
        word = String(Math.max(1, 3 - Math.floor(elapsed / 1000)));
        break;
      case 'measuring':
        word = 'Measuring';
        extra = '<div class="scan"></div>';
        break;
      case 'result':
        word = 'Done';
        sub = 'See screen';
        tone = 'tone-success';
        cueName = 'right';
        break;
      case 'thanks':
        word = 'Thank you';
        break;
      default:
        word = '';
    }

    const cls = ['top', tone, anim, s.beat === 'countdown' ? 'is-count' : ''].filter(Boolean).join(' ');
    document.getElementById('top').innerHTML =
      '<div class="' + cls + '">' +
      '<div class="word" id="word">' + word + '</div>' +
      (sub ? '<div class="sub">' + sub + '</div>' : '') +
      (cueName !== 'none' ? '<div class="cue">' + cue(cueName) + '</div>' : '') +
      extra +
      '</div>';
  }

  function renderTop(s) {
    paintTop(s, nowMs() - s.startedAt);
  }

  function updateTop(s, elapsed) {
    if (s.beat === 'countdown') {
      const node = document.getElementById('word');
      if (node) node.textContent = String(Math.max(1, 3 - Math.floor(elapsed / 1000)));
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
            /* advance / cancel belong to the shared clock; there is none here */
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

    paintPair();
    setInterval(paintPair, 4000);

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
    attach(remoteSource(role, () => { gotState = true; }));
    setTimeout(() => {
      if (!gotState) {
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
      if (CLOCK) localPick = pick.dataset.pick;
      source.send({ type: 'pick', product: pick.dataset.pick });
      if (CLOCK && current) renderInput(current);
      return;
    }

    const unpick = e.target.closest('[data-unpick]');
    if (unpick) {
      localPick = null;
      if (current) renderInput(current);
      return;
    }

    const consent = e.target.closest('[data-consent]');
    if (consent) { source.send({ type: 'consent', value: consent.dataset.consent === 'yes' }); return; }

    const size = e.target.closest('[data-size]');
    if (size) { source.send({ type: 'size', value: size.dataset.size }); return; }

    const chip = e.target.closest('[data-chip]');
    if (chip) { filter = chip.dataset.chip; renderInput(current); return; }

    const cancel = e.target.closest('[data-cancel]');
    if (cancel) { source.send({ type: 'cancel' }); return; }

    const advance = e.target.closest('[data-advance]');
    if (advance) { source.send({ type: 'advance' }); return; }

    if (e.target.closest('[data-control]')) return;

    /* the garment page is a form, not a slide: it advances only on its own buttons */
    if (current && current.beat === 'browse') return;

    /* measuring is hands-on: touches drive the scan figure, never skip the beat;
       the scan plays out and continues to the result on its own */
    if (current && current.beat === 'measuring') return;

    source.send({ type: 'advance' });
  });
})();
