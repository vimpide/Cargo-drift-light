// Runtime smoke test for the pocket prototype.
// Extracts the game module from index.html, stubs the DOM + renderer,
// boots it, starts job 1, and drives ~200 physics frames in Node.
// Run: node tools/smoke.mjs
import { writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const script = html.split('<script type="module">')[1].split('</script>')[0]
  .replace("new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })",
    "({ setPixelRatio(){}, setSize(){}, domElement:{}, render(){} })");

// write next to index.html so relative ./libs imports resolve
const gamePath = join(root, '.smoke-game.mjs');
writeFileSync(gamePath, script);

const handlers = {};
const els = {};
function makeEl(id) {
  return {
    id, style: {}, textContent: '', innerHTML: '', className: '',
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener: (ev, fn) => { handlers[id + ':' + ev] = fn; },
    appendChild: () => {},
  };
}
globalThis.document = {
  getElementById: id => els[id] || (els[id] = makeEl(id)),
  createElement: tag => makeEl('dyn-' + tag + '-' + Math.random()),
  body: { appendChild: () => {} },
};
globalThis.window = globalThis;
globalThis.addEventListener = (ev, fn) => { handlers['global:' + ev] = fn; };
globalThis.innerWidth = 800;
globalThis.innerHeight = 400;
globalThis.devicePixelRatio = 2;
globalThis.localStorage = { _s: {}, getItem(k) { return this._s[k] ?? null; }, setItem(k, v) { this._s[k] = String(v); } };
let rafCb = null;
globalThis.requestAnimationFrame = cb => { rafCb = cb; return 1; };
const drive = (frames, t0) => {
  let t = t0;
  for (let i = 0; i < frames; i++) { const cb = rafCb; rafCb = null; if (!cb) break; t += 16.7; cb(t); }
};

await import(pathToFileURL(gamePath).href);

const start = handlers['startBtn:click'];
if (!start) throw new Error('start button handler missing');
await start();
if (globalThis.__cdState !== 'ready') throw new Error('boot failed: ' + globalThis.__cdState);
console.log('boot OK');
drive(3, 1000);

const jobClick = Object.keys(handlers).find(k => k.startsWith('dyn-div') && k.endsWith(':click'));
if (!jobClick) throw new Error('job card click handler missing');
handlers[jobClick]();
drive(200, 2000);
console.log('job 1 + 200 frames OK');

const grab = handlers['bGrab:pointerdown'];
if (!grab) throw new Error('grab handler missing');
grab(); // toggle (no target in range -> no-op), exercises the code path
drive(60, 9000);
console.log('grab path + 60 frames OK');
unlinkSync(gamePath);
console.log('SMOKE TEST PASSED');
