import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function collectCodeFiles(dir, out = []) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'references', 'test'].includes(ent.name)) continue;
    const abs = join(dir, ent.name);
    if (ent.isDirectory()) collectCodeFiles(abs, out);
    else if (/\.(?:mjs|js|cjs|json)$/.test(ent.name)) out.push(abs);
  }
  return out;
}

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
}

const CODE_FILES = collectCodeFiles(ROOT);
const RUNTIME_FILES = CODE_FILES.filter(abs => {
  const rel = relative(ROOT, abs).replace(/\\/g, '/');
  return rel.startsWith('src/') || rel.startsWith('sidecars/') || rel.startsWith('tools/');
});

test('Gate S1: Zero outbound network and strictly loopback fetch', () => {
  const forbiddenNetRe = /(?:from\s+|require\s*\(\s*)['"](?:node:)?(?:http|https|net|tls|dgram)['"]|\bhttps?\.(?:get|request)\s*\(/;
  const fetchCallRe = /(?<![.\w$])fetch\s*\(/g;
  const urlRe = /https?:\/\/[^\s'"`<>\\)]+/gi;
  const allowedUrlPatterns = [
    /^http:\/\/www\.w3\.org\/2000\/svg$/i,
    /^http:\/\/127\.0\.0\.1:\$\{safePort\}\/json\/list$/i,
    /^https:\/\/antigravity\.google\/schemas\/v1\/plugin\.json$/i,
    /^https?:\/\/\.\.\./i,
  ];

  const violations = [];
  for (const abs of CODE_FILES) {
    const rel = relative(ROOT, abs).replace(/\\/g, '/');
    const raw = readFileSync(abs, 'utf8');
    const clean = rel.endsWith('.json') ? raw : stripComments(raw);

    if (forbiddenNetRe.test(clean)) {
      violations.push(`${rel}: forbidden network module import or request`);
    }

    if (rel !== 'src/cdp-transport.mjs' && fetchCallRe.test(clean)) {
      violations.push(`${rel}: fetch() is only permitted in src/cdp-transport.mjs`);
    } else if (rel === 'src/cdp-transport.mjs') {
      for (const m of clean.matchAll(/fetch\s*\(\s*([^,\n)]+)/g)) {
        const target = m[1].trim();
        if (target !== '`http://127.0.0.1:${safePort}/json/list`') {
          violations.push(`${rel}: unexpected fetch target ${target}`);
        }
      }
    }

    for (const m of clean.matchAll(urlRe)) {
      const u = m[0].replace(/[.,;:'"`]+$/, '');
      if (!allowedUrlPatterns.some(re => re.test(u))) {
        violations.push(`${rel}: disallowed URL literal ${u}`);
      }
    }
  }

  assert.deepEqual(violations, []);
});

test('Gate S2: Zero local HTTP or WebSocket servers', () => {
  const serverRe = /\bcreateServer\s*\(|\bWebSocketServer\b|\bdgram\.createSocket\s*\(/;
  const violations = [];
  for (const abs of RUNTIME_FILES) {
    const rel = relative(ROOT, abs).replace(/\\/g, '/');
    const clean = stripComments(readFileSync(abs, 'utf8'));
    if (serverRe.test(clean)) violations.push(`${rel}: forbidden server primitive`);
  }
  assert.deepEqual(violations, []);
});

test('Gate S3: Zero child_process inside daemon or CDP/theme runtime', () => {
  const daemonAndCore = RUNTIME_FILES.filter(abs => {
    const rel = relative(ROOT, abs).replace(/\\/g, '/');
    return rel !== 'src/installer.mjs' && !rel.startsWith('tools/');
  });
  const subprocRe = /(?:from\s+|require\s*\(\s*)['"](?:node:)?child_process['"]|\b(?:spawn|spawnSync|execFile|execFileSync|execSync)\s*\(/;
  const violations = [];
  for (const abs of daemonAndCore) {
    const rel = relative(ROOT, abs).replace(/\\/g, '/');
    const clean = stripComments(readFileSync(abs, 'utf8'));
    if (subprocRe.test(clean)) violations.push(`${rel}: forbidden subprocess call`);
  }
  assert.deepEqual(violations, []);
});

test('Gate S4: Zero SQLite, internal Antigravity RPCs, app.asar patching, or UI localization', () => {
  const forbiddenApiRe = /\b(?:node:sqlite|DatabaseSync|RetrieveUserQuotaSummary|LanguageServerService|ConversationService|agentapi|ANTIGRAVITY_CSRF_TOKEN|ANTIGRAVITY_LS_ADDRESS|app\.asar|runLocalization|zhExact|ZH_EXACT)\b/;
  const violations = [];
  for (const abs of RUNTIME_FILES) {
    const rel = relative(ROOT, abs).replace(/\\/g, '/');
    const clean = stripComments(readFileSync(abs, 'utf8'));
    const match = forbiddenApiRe.exec(clean);
    if (match) violations.push(`${rel}: forbidden non-appearance token "${match[0]}"`);
  }
  assert.deepEqual(violations, []);
});

test('Gate S5: Minimal CDP method allowlist (Page.* and Runtime.* only)', () => {
  const KNOWN_CDP_DOMAINS = new Set([
    'Accessibility', 'Animation', 'Audits', 'Autofill', 'BackgroundService', 'Browser',
    'CSS', 'CacheStorage', 'Cast', 'Console', 'DOM', 'DOMDebugger', 'DOMSnapshot', 'DOMStorage',
    'Database', 'Debugger', 'DeviceAccess', 'DeviceOrientation', 'Emulation', 'EventBreakpoints',
    'Extensions', 'FedCm', 'Fetch', 'FileSystem', 'HeadlessExperimental', 'HeapProfiler', 'IO',
    'IndexedDB', 'Input', 'Inspector', 'LayerTree', 'Log', 'Media', 'Memory', 'Network', 'Overlay',
    'PWA', 'Page', 'Performance', 'PerformanceTimeline', 'Preload', 'Profiler', 'Runtime', 'Schema',
    'Security', 'ServiceWorker', 'Storage', 'SystemInfo', 'Target', 'Tethering', 'Tracing',
    'WebAudio', 'WebAuthn',
  ]);
  const sendCallRe = /\.send\s*\(\s*['"]([A-Z][A-Za-z0-9]+\.[a-z][A-Za-z0-9]+)['"]/g;
  const cdpLiteralRe = /['"]([A-Z][A-Za-z0-9]+\.[a-z][A-Za-z0-9]+)['"]/g;
  const violations = [];

  for (const abs of RUNTIME_FILES) {
    const rel = relative(ROOT, abs).replace(/\\/g, '/');
    const clean = stripComments(readFileSync(abs, 'utf8'));
    for (const m of clean.matchAll(sendCallRe)) {
      const method = m[1];
      const domain = method.split('.')[0];
      if (!['Page', 'Runtime'].includes(domain)) {
        violations.push(`${rel}: disallowed CDP send() "${method}"`);
      }
    }
    for (const m of clean.matchAll(cdpLiteralRe)) {
      const method = m[1];
      const domain = method.split('.')[0];
      if (KNOWN_CDP_DOMAINS.has(domain) && !['Page', 'Runtime'].includes(domain)) {
        violations.push(`${rel}: disallowed CDP method literal "${method}"`);
      }
    }
  }
  assert.deepEqual(violations, []);
});
