'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const TL = require('./public/timeline.js');

const PORT = Number(process.env.PORT) || 8080;
const PUBLIC = path.join(__dirname, 'public');
const DEFAULT_PRODUCT = 'linen-shirt';

const clients = new Map();
let state = {
  beat: 'attract',
  startedAt: Date.now(),
  product: DEFAULT_PRODUCT,
  size: null,
  consent: null,
  seq: 0
};
let timer = null;

function currentBeat() {
  return TL.BEATS.find(b => b.name === state.beat) || TL.BEATS[0];
}

function nextName(name) {
  const i = TL.BEATS.findIndex(b => b.name === name);
  return TL.BEATS[(i + 1) % TL.BEATS.length].name;
}

function broadcast() {
  const payload = 'data: ' + JSON.stringify({ type: 'state', state, serverNow: Date.now() }) + '\n\n';
  for (const [cid, c] of clients) {
    try {
      c.res.write(payload);
    } catch {
      clients.delete(cid);
    }
  }
}

function setBeat(name) {
  state = { ...state, beat: name, startedAt: Date.now(), seq: state.seq + 1 };
  if (name === 'attract') {
    state.product = DEFAULT_PRODUCT;
    state.size = null;
    state.consent = null;
  }
  broadcast();
  schedule();
}

/* Scan-first flow: attract waits for "Start Body Scan", positioning waits for
   "I'm ready". Ready -> countdown -> measuring auto-advance into browse (post-scan
   catalog). Browse and result wait for the visitor, and thanks returns to attract.
   Interactive waiting beats auto-reset to attract after 45 s of inactivity. */
const AUTO_BEATS = new Set(['ready', 'countdown', 'measuring', 'thanks']);
const IDLE_BEATS = new Set(['positioning', 'browse', 'result']);
const IDLE_TIMEOUT_MS = 45000;

function schedule() {
  clearTimeout(timer);
  if (AUTO_BEATS.has(state.beat)) {
    timer = setTimeout(() => setBeat(nextName(state.beat)), currentBeat().ms);
  } else if (IDLE_BEATS.has(state.beat)) {
    timer = setTimeout(() => setBeat('attract'), IDLE_TIMEOUT_MS);
  }
}

function resetIdle() {
  if (IDLE_BEATS.has(state.beat)) schedule();
}

function roles() {
  const taken = { input: false, top: false };
  for (const c of clients.values()) {
    if (c.role) taken[c.role] = true;
  }
  return taken;
}

function json(res, body, status) {
  const buf = Buffer.from(JSON.stringify(body));
  res.writeHead(status || 200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': buf.length,
    'Cache-Control': 'no-store'
  });
  res.end(buf);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function serveFile(res, file) {
  fs.readFile(file, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': buf.length,
      'Cache-Control': 'no-store'
    });
    res.end(buf);
  });
}

function sse(req, res, url) {
  const cid = url.searchParams.get('cid') || 'c' + Math.random().toString(36).slice(2);
  const role = url.searchParams.get('role');

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  res.write('retry: 2000\n\n');

  const previous = clients.get(cid);
  if (previous && previous.res !== res) {
    try { previous.res.end(); } catch { /* already closed */ }
  }

  const client = { res, role: null };
  clients.set(cid, client);

  if (role) {
    if (roles()[role]) {
      res.write('data: ' + JSON.stringify({ type: 'role-taken', role }) + '\n\n');
    } else {
      client.role = role;
    }
  }

  res.write('data: ' + JSON.stringify({ type: 'state', state, serverNow: Date.now() }) + '\n\n');

  req.on('close', () => {
    if (clients.get(cid) === client) clients.delete(cid);
  });
}

function handleEvent(req, res) {
  let body = '';
  req.on('data', chunk => {
    body += chunk;
    if (body.length > 100000) req.destroy();
  });
  req.on('end', () => {
    let msg = {};
    try { msg = JSON.parse(body || '{}'); } catch { msg = {}; }

    const client = msg.cid ? clients.get(msg.cid) : null;

    switch (msg.type) {
      case 'advance':
        setBeat(nextName(state.beat));
        break;
      case 'pick':
        state = { ...state, product: String(msg.product || state.product), size: null };
        setBeat('result');
        break;
      case 'rescan':
        state = { ...state, size: null, consent: null };
        setBeat('positioning');
        break;
      case 'back-to-catalog':
        setBeat('browse');
        break;
      case 'finish':
        setBeat('thanks');
        break;
      case 'cancel':
        setBeat('attract');
        break;
      case 'consent':
        state = { ...state, consent: !!msg.value, seq: state.seq + 1 };
        broadcast();
        resetIdle();
        break;
      case 'size':
        state = { ...state, size: msg.value ? String(msg.value) : null, seq: state.seq + 1 };
        broadcast();
        resetIdle();
        break;
      case 'activity':
        resetIdle();
        break;
      case 'release-role':
        if (client) client.role = null;
        break;
      default:
        break;
    }

    json(res, { ok: true });
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
  const pathname = url.pathname;

  if (pathname === '/events') return sse(req, res, url);
  if (pathname === '/roles') return json(res, roles());
  if (pathname === '/state') return json(res, state);
  if (pathname === '/info') {
    const list = lanAddresses();
    return json(res, {
      port: PORT,
      hostname: os.hostname(),
      best: bestAddress(list) || null,
      addresses: list
    });
  }
  if (pathname === '/event' && req.method === 'POST') return handleEvent(req, res);

  if (pathname === '/' || pathname === '/index.html') {
    return serveFile(res, path.join(PUBLIC, 'index.html'));
  }
  if (pathname === '/input' || pathname === '/input.html') {
    return serveFile(res, path.join(PUBLIC, 'input.html'));
  }
  if (pathname === '/top' || pathname === '/top.html') {
    return serveFile(res, path.join(PUBLIC, 'top.html'));
  }

  const safe = path.normalize(pathname).replace(/^([/\\])+/, '');
  const file = path.join(PUBLIC, safe);
  if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }
  return serveFile(res, file);
});

function lanAddresses() {
  const out = [];
  const nets = os.networkInterfaces();
  for (const addrs of Object.values(nets)) {
    for (const a of addrs || []) {
      if (a.family === 'IPv4' && !a.internal) out.push(a.address);
    }
  }
  return out;
}

/** The address the second laptop should use: the Windows hotspot (ICS) first, WSL/virtual adapters last. */
function bestAddress(list) {
  const rank = (ip) => {
    if (ip.startsWith('192.168.137.')) return 0;
    if (ip.startsWith('192.168.')) return 1;
    if (ip.startsWith('10.')) return 2;
    if (ip.startsWith('172.')) return 3;
    return 4;
  };
  return list.slice().sort((a, b) => rank(a) - rank(b))[0];
}

let printed = '';

function printUrls() {
  const list = lanAddresses();
  const key = list.join(',');
  if (key === printed) return;
  printed = key;
  const best = bestAddress(list);
  console.log('');
  console.log('  SMART MIRROR — two-screen prototype');
  console.log('  -----------------------------------');
  console.log('  Right screen (this laptop):  http://localhost:' + PORT + '/');
  if (best) {
    console.log('  Top screen (other laptop):   http://' + best + ':' + PORT + '/');
    const others = list.filter((ip) => ip !== best);
    if (others.length) {
      console.log('                               (other adapters: ' + others.join(', ') + ' — usually not reachable)');
    }
  } else {
    console.log('  Top screen:                  (no network yet — turn on the hotspot)');
  }
  console.log('');
  console.log('  No server? Append ?sync=clock to any screen URL.');
  console.log('  Stop with Ctrl+C.');
  console.log('');
}

setInterval(() => {
  for (const [cid, c] of clients) {
    try {
      c.res.write(': ping\n\n');
    } catch {
      clients.delete(cid);
    }
  }
}, 15000).unref();

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.error('Port ' + PORT + ' is already in use. Set PORT=8081 and retry.');
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, '0.0.0.0', () => {
  printUrls();
});

/* reprint when an adapter appears or disappears, so turning the hotspot on late is visible */
setInterval(printUrls, 4000).unref();

schedule();
