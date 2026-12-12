'use strict';

/* Solo mode: same server.js, opened as two tabs on this laptop.
   Separate entry point so the normal two-laptop boot stays untouched. */

const { spawn } = require('child_process');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const base = 'http://localhost:' + PORT;
const urls = [base + '/input.html?role=input', base + '/top.html?role=top'];

const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
  stdio: 'inherit',
  cwd: __dirname,
  env: process.env
});

function open(url) {
  const cmd = process.platform === 'win32' ? 'cmd'
    : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  spawn(cmd, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
}

setTimeout(() => urls.forEach(open), 700);

process.on('SIGINT', () => {
  server.kill();
  process.exit(0);
});

server.on('exit', code => {
  if (code) console.log('Server stopped (code ' + code + '). If the port was busy, the tabs above use the server already running.');
  process.exit(code || 0);
});
