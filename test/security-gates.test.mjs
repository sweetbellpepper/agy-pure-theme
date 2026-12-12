import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IGNORED_DIRS = new Set(['.git', 'node_modules', 'references', 'test']);

function walkProjectSources(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkProjectSources(fullPath, acc);
    } else if (/\.(?:mjs|js|cjs|json)$/.test(entry.name)) {
      acc.push(fullPath);
    }
  }
  return acc;
}

function removeJsComments(code) {
  let out = '';
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  for (let i = 0; i < code.length; i += 1) {
    const ch = code[i];
    const next = code[i + 1];
    if (!inSingle && !inDouble && !inTemplate) {
      if (ch === '/' && next === '/') {
        while (i < code.length && code[i] !== '\n') i += 1;
        out += '\n';
        continue;
      }
      if (ch === '/' && next === '*') {
        i += 2;
        while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) i += 1;
        i += 1;
        continue;
      }
    }
    if (ch === '\\' && (inSingle || inDouble || inTemplate)) {
      out += ch + (next || '');
      i += 1;
      continue;
    }
    if (ch === '\'' && !inDouble && !inTemplate) inSingle = !inSingle;
    else if (ch === '"' && !inSingle && !inTemplate) inDouble = !inDouble;
    else if (ch === '`' && !inSingle && !inDouble) inTemplate = !inTemplate;
    out += ch;
  }
  return out;
}

const ALL_SOURCE_FILES = walkProjectSources(PROJECT_ROOT);
const RUNTIME_SOURCE_FILES = ALL_SOURCE_FILES.filter(abs => {
  const rel = relative(PROJECT_ROOT, abs).replace(/\\/g, '/');
  return rel.startsWith('src/') || rel.startsWith('sidecars/') || rel.startsWith('tools/');
});

test('Security Gate 1: Zero outbound network requests and loopback-only CDP fetch', () => {
  const netImportPattern = /(?:from\s+|require\s*\(\s*)['"](?:node:)?(?:http|http2|https|net|tls|dgram)['"]/;
  const rawFetchPattern = /(?<![.\w$])fetch\s*\(/;
  const httpLiteralPattern = /https?:\/\/[^\s'"`<>\\)]+/gi;
  const safeLiterals = [
    /^http:\/\/www\.w3\.org\/2000\/svg$/i,
    /^http:\/\/127\.0\.0\.1:\$\{safePort\}\/json\/list$/i,
    /^https:\/\/antigravity\.google\/schemas\/v1\/plugin\.json$/i,
  ];

  const findings = [];
  for (const abs of ALL_SOURCE_FILES) {
    const rel = relative(PROJECT_ROOT, abs).replace(/\\/g, '/');
    const raw = readFileSync(abs, 'utf8');
    const source = rel.endsWith('.json') ? raw : removeJsComments(raw);

    if (netImportPattern.test(source)) {
      findings.push(`${rel}: forbidden Node networking module import`);
    }
    if (rel !== 'src/cdp-transport.mjs' && rawFetchPattern.test(source)) {
      findings.push(`${rel}: fetch() is restricted exclusively to src/cdp-transport.mjs`);
    }
    if (rel === 'src/cdp-transport.mjs') {
      for (const hit of source.matchAll(/fetch\s*\(\s*([^,\n)]+)/g)) {
        const arg = hit[1].trim();
        if (arg !== '`http://127.0.0.1:${safePort}/json/list`') {
          findings.push(`${rel}: unexpected fetch destination ${arg}`);
        }
      }
    }
    for (const hit of source.matchAll(httpLiteralPattern)) {
      const cleaned = hit[0].replace(/[.,;:'"`]+$/, '');
      if (!safeLiterals.some(rx => rx.test(cleaned))) {
        findings.push(`${rel}: disallowed remote URL literal ${cleaned}`);
      }
    }
  }
  assert.deepEqual(findings, []);
});

test('Security Gate 2: Zero local HTTP, WebSocket, or UDP servers across entire repo', () => {
  const serverApiPattern = /\b(?:createServer|WebSocketServer|createSocket)\b/;
  const findings = [];
  for (const abs of RUNTIME_SOURCE_FILES) {
    const rel = relative(PROJECT_ROOT, abs).replace(/\\/g, '/');
    const source = removeJsComments(readFileSync(abs, 'utf8'));
    if (serverApiPattern.test(source)) {
      findings.push(`${rel}: forbidden local server primitive`);
    }
  }
  assert.deepEqual(findings, []);
});

test('Security Gate 3: Core runtime and sidecar daemon never spawn subprocesses', () => {
  const coreFiles = RUNTIME_SOURCE_FILES.filter(abs => {
    const rel = relative(PROJECT_ROOT, abs).replace(/\\/g, '/');
    return rel !== 'src/installer.mjs' && !rel.startsWith('tools/');
  });
  const procPattern = /(?:node:)?child_process|(?<!\.)\b(?:spawn|spawnSync|exec|execSync|execFile|execFileSync)\s*\(/;
  const findings = [];
  for (const abs of coreFiles) {
    const rel = relative(PROJECT_ROOT, abs).replace(/\\/g, '/');
    const source = removeJsComments(readFileSync(abs, 'utf8'));
    if (procPattern.test(source)) {
      findings.push(`${rel}: forbidden subprocess API in core runtime`);
    }
  }
  assert.deepEqual(findings, []);
});

test('Security Gate 4: Zero SQLite, internal Antigravity RPCs, app.asar edits, or UI localization', () => {
  const bannedTokens = [
    'node:sqlite',
    'DatabaseSync',
    'RetrieveUserQuotaSummary',
    'LanguageServerService',
    'ConversationService',
    'agentapi',
    'ANTIGRAVITY_CSRF_TOKEN',
    'ANTIGRAVITY_LS_ADDRESS',
    'app.asar',
    'innerHTML',
  ];
  const findings = [];
  for (const abs of RUNTIME_SOURCE_FILES) {
    const rel = relative(PROJECT_ROOT, abs).replace(/\\/g, '/');
    const source = removeJsComments(readFileSync(abs, 'utf8'));
    for (const token of bannedTokens) {
      if (source.includes(token)) {
        findings.push(`${rel}: banned token "${token}"`);
      }
    }
  }
  assert.deepEqual(findings, []);
});

test('Security Gate 5: CDP commands and event subscriptions strictly restricted to Page.* and Runtime.*', () => {
  const allowedDomains = new Set(['Page', 'Runtime']);
  const cdpCommandPattern = /\.send\s*\(\s*['"]([A-Z][A-Za-z0-9]+)\.([a-z][A-Za-z0-9]+)['"]/g;
  const cdpEventPattern = /\bregister\s*\(\s*['"]([A-Z][A-Za-z0-9]+)\.([a-z][A-Za-z0-9]+)['"]/g;
  const findings = [];

  for (const abs of RUNTIME_SOURCE_FILES) {
    const rel = relative(PROJECT_ROOT, abs).replace(/\\/g, '/');
    const source = removeJsComments(readFileSync(abs, 'utf8'));
    for (const hit of source.matchAll(cdpCommandPattern)) {
      if (!allowedDomains.has(hit[1])) {
        findings.push(`${rel}: disallowed CDP command ${hit[1]}.${hit[2]}`);
      }
    }
    for (const hit of source.matchAll(cdpEventPattern)) {
      if (!allowedDomains.has(hit[1])) {
        findings.push(`${rel}: disallowed CDP event ${hit[1]}.${hit[2]}`);
      }
    }
  }
  assert.deepEqual(findings, []);
});
