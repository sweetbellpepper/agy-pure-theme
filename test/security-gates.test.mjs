import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function walkSourceFiles(dir, result = []) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (item.name === '.git' || item.name === 'node_modules' || item.name === 'references' || item.name === 'test') {
      continue;
    }
    const full = join(dir, item.name);
    if (item.isDirectory()) {
      walkSourceFiles(full, result);
    } else if (/\.(?:mjs|js|cjs|json)$/.test(item.name)) {
      result.push(full);
    }
  }
  return result;
}

function removeComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
}

const ALL_SOURCE_FILES = walkSourceFiles(ROOT_DIR);
const RUNTIME_CODE = ALL_SOURCE_FILES.filter(abs => {
  const rel = relative(ROOT_DIR, abs).replace(/\\/g, '/');
  return rel.startsWith('src/') || rel.startsWith('sidecars/') || rel.startsWith('tools/');
});

test('Gate S1: Zero outbound network calls and strictly 127.0.0.1 loopback fetch', () => {
  const netModules = /(?:from\s+|require\s*\(\s*)['"](?:node:)?(?:http|https|net|tls|dgram)['"]|\bhttps?\.(?:get|request)\s*\(/;
  const fetchPattern = /(?<![.\w$])fetch\s*\(/g;
  const urlPattern = /https?:\/\/[^\s'"`<>\\)]+/gi;
  const permittedUrls = [
    /^http:\/\/www\.w3\.org\/2000\/svg$/i,
    /^http:\/\/127\.0\.0\.1:\$\{safePort\}\/json\/list$/i,
    /^https:\/\/antigravity\.google\/schemas\/v1\/plugin\.json$/i,
  ];

  const errors = [];
  for (const abs of ALL_SOURCE_FILES) {
    const rel = relative(ROOT_DIR, abs).replace(/\\/g, '/');
    const raw = readFileSync(abs, 'utf8');
    const stripped = rel.endsWith('.json') ? raw : removeComments(raw);

    if (netModules.test(stripped)) {
      errors.push(`${rel}: forbidden network module import`);
    }

    if (rel !== 'src/cdp-transport.mjs' && fetchPattern.test(stripped)) {
      errors.push(`${rel}: fetch() is permitted only inside src/cdp-transport.mjs`);
    } else if (rel === 'src/cdp-transport.mjs') {
      for (const m of stripped.matchAll(/fetch\s*\(\s*([^,\n)]+)/g)) {
        const arg = m[1].trim();
        if (arg !== '`http://127.0.0.1:${safePort}/json/list`') {
          errors.push(`${rel}: unexpected fetch target ${arg}`);
        }
      }
    }

    for (const m of stripped.matchAll(urlPattern)) {
      const literal = m[0].replace(/[.,;:'"`]+$/, '');
      if (!permittedUrls.some(rx => rx.test(literal))) {
        errors.push(`${rel}: disallowed URL literal ${literal}`);
      }
    }
  }

  assert.deepEqual(errors, []);
});

test('Gate S2: Zero local HTTP, WebSocket, or UDP servers', () => {
  const serverApis = /\bcreateServer\s*\(|\bWebSocketServer\b|\bdgram\.createSocket\s*\(/;
  const errors = [];
  for (const abs of RUNTIME_CODE) {
    const rel = relative(ROOT_DIR, abs).replace(/\\/g, '/');
    const stripped = removeComments(readFileSync(abs, 'utf8'));
    if (serverApis.test(stripped)) errors.push(`${rel}: server API forbidden`);
  }
  assert.deepEqual(errors, []);
});

test('Gate S3: Zero child_process inside daemon and runtime core', () => {
  const runtimeOnly = RUNTIME_CODE.filter(abs => {
    const rel = relative(ROOT_DIR, abs).replace(/\\/g, '/');
    return rel !== 'src/installer.mjs' && !rel.startsWith('tools/');
  });
  const procApis = /(?:from\s+|require\s*\(\s*)['"](?:node:)?child_process['"]|\b(?:spawn|spawnSync|execFile|execFileSync|execSync)\s*\(/;
  const errors = [];
  for (const abs of runtimeOnly) {
    const rel = relative(ROOT_DIR, abs).replace(/\\/g, '/');
    const stripped = removeComments(readFileSync(abs, 'utf8'));
    if (procApis.test(stripped)) errors.push(`${rel}: subprocess invocation forbidden`);
  }
  assert.deepEqual(errors, []);
});

test('Gate S4: Zero SQLite, private Antigravity RPCs, app.asar patching, or text localization', () => {
  const disallowedSymbols = /\b(?:node:sqlite|DatabaseSync|RetrieveUserQuotaSummary|LanguageServerService|ConversationService|agentapi|ANTIGRAVITY_CSRF_TOKEN|ANTIGRAVITY_LS_ADDRESS|app\.asar|runLocalization|zhExact|ZH_EXACT)\b/;
  const errors = [];
  for (const abs of RUNTIME_CODE) {
    const rel = relative(ROOT_DIR, abs).replace(/\\/g, '/');
    const stripped = removeComments(readFileSync(abs, 'utf8'));
    const hit = disallowedSymbols.exec(stripped);
    if (hit) errors.push(`${rel}: disallowed symbol "${hit[0]}"`);
  }
  assert.deepEqual(errors, []);
});

test('Gate S5: CDP commands and events strictly confined to Page.* and Runtime.*', () => {
  const restrictedDomains = new Set([
    'Browser', 'CSS', 'DOM', 'Debugger', 'Emulation', 'Fetch', 'IO',
    'Input', 'Inspector', 'Memory', 'Network', 'Overlay', 'Performance',
    'Profiler', 'Security', 'Storage', 'SystemInfo', 'Target', 'Tracing',
  ]);
  const callRe = /\.(?:send|onEvent)\s*\(\s*['"]([A-Z][A-Za-z0-9]+\.[a-z][A-Za-z0-9]+)['"]/g;
  const litRe = /['"]([A-Z][A-Za-z0-9]+\.[a-z][A-Za-z0-9]+)['"]/g;
  const errors = [];

  for (const abs of RUNTIME_CODE) {
    const rel = relative(ROOT_DIR, abs).replace(/\\/g, '/');
    const stripped = removeComments(readFileSync(abs, 'utf8'));
    for (const m of stripped.matchAll(callRe)) {
      const domain = m[1].split('.')[0];
      if (!['Page', 'Runtime'].includes(domain)) {
        errors.push(`${rel}: disallowed CDP call "${m[1]}"`);
      }
    }
    for (const m of stripped.matchAll(litRe)) {
      const domain = m[1].split('.')[0];
      if (restrictedDomains.has(domain)) {
        errors.push(`${rel}: disallowed CDP domain literal "${m[1]}"`);
      }
    }
  }
  assert.deepEqual(errors, []);
});
