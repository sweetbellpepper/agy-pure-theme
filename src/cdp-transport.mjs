import { existsSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const ALLOWED_CDP_DOMAINS = Object.freeze(new Set(['Page', 'Runtime']));

export function isAllowedCdpMethod(method) {
  if (typeof method !== 'string') return false;
  const dot = method.indexOf('.');
  if (dot <= 0 || dot >= method.length - 1) return false;
  return ALLOWED_CDP_DOMAINS.has(method.slice(0, dot));
}

export function isLoopbackWsUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    if (u.protocol !== 'ws:' && u.protocol !== 'wss:') return false;
    const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    return host === '127.0.0.1' || host === 'localhost' || host === '::1';
  } catch {
    return false;
  }
}

export function normalizePort(port) {
  const n = Number(port);
  if (!Number.isInteger(n) || n < 1 || n > 65535) {
    throw new Error(`Invalid loopback CDP port: ${port}`);
  }
  return n;
}

export function isEligibleTarget(target) {
  if (!target || target.type !== 'page' || !target.webSocketDebuggerUrl) return false;
  if (!isLoopbackWsUrl(target.webSocketDebuggerUrl)) return false;
  const url = String(target.url || '').trim();
  const title = String(target.title || '').trim();
  if (!url) return false;
  const lowUrl = url.toLowerCase();

  if (
    lowUrl.startsWith('devtools://') ||
    lowUrl.startsWith('data:') ||
    lowUrl.startsWith('about:') ||
    lowUrl.startsWith('chrome:') ||
    lowUrl.startsWith('chrome-extension:') ||
    lowUrl.startsWith('edge:') ||
    lowUrl.startsWith('blob:') ||
    lowUrl.startsWith('plugin:')
  ) {
    return false;
  }

  if (/^(?:untitled|launchpad)$/i.test(title) || /\/launchpad(?:\.html)?(?:[?#]|$)/i.test(lowUrl)) {
    return false;
  }

  if (lowUrl.startsWith('vscode-file://') || lowUrl.startsWith('app://')) {
    return true;
  }
  if (lowUrl.startsWith('file://')) {
    return /workbench|antigravity/i.test(lowUrl) || /\bantigravity\b/i.test(title);
  }

  const m = /^(https?):\/\/(127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(\/[^?#]*)?(?:[?#]|$)/i.exec(url);
  if (!m) return false;
  const pathname = (m[3] || '/').toLowerCase();
  if (/^\/(?:viewer(?:\/|$)|sandbox(?:\/|$)|stream(?:\/|$)|api(?:\/|$))/.test(pathname)) {
    return false;
  }
  if (/\bantigravity\b/i.test(title)) return true;
  if (m[1].toLowerCase() === 'https' && (!title || /^127\.0\.0\.1(?::\d+)?/.test(title))) {
    return true;
  }
  return false;
}

export function resolveDevToolsPortCandidates({
  platform = process.platform,
  env = process.env,
  home = homedir(),
} = {}) {
  const candidates = [];
  const push = p => {
    if (p && !candidates.includes(p)) candidates.push(p);
  };

  if (platform === 'win32') {
    const appData = env.APPDATA || join(home, 'AppData', 'Roaming');
    push(join(appData, 'Antigravity', 'DevToolsActivePort'));
    push(join(appData, 'Antigravity - Insiders', 'DevToolsActivePort'));
    push(join(appData, 'Antigravity IDE', 'DevToolsActivePort'));
  } else if (platform === 'darwin') {
    const appSup = join(home, 'Library', 'Application Support');
    push(join(appSup, 'Antigravity', 'DevToolsActivePort'));
    push(join(appSup, 'Antigravity - Insiders', 'DevToolsActivePort'));
    push(join(appSup, 'Antigravity IDE', 'DevToolsActivePort'));
  } else {
    const xdg = env.XDG_CONFIG_HOME || join(home, '.config');
    push(join(xdg, 'Antigravity', 'DevToolsActivePort'));
    push(join(xdg, 'antigravity', 'DevToolsActivePort'));
    push(join(home, '.config', 'Antigravity', 'DevToolsActivePort'));
    push(join(home, '.gemini', 'antigravity', 'DevToolsActivePort'));
  }

  if (env.ANTIGRAVITY_EXECUTABLE_DATA_DIR) {
    push(join(env.ANTIGRAVITY_EXECUTABLE_DATA_DIR, 'DevToolsActivePort'));
  }
  return candidates;
}

export function readDevToolsPort(candidates = resolveDevToolsPortCandidates()) {
  const existing = candidates
    .filter(p => existsSync(p))
    .map(p => {
      let mtimeMs = 0;
      try { mtimeMs = Number(statSync(p)?.mtimeMs) || 0; } catch {}
      return { path: p, mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  for (const entry of existing) {
    try {
      const firstLine = readFileSync(entry.path, 'utf8').split(/\r?\n/)[0]?.trim();
      const port = Number.parseInt(firstLine || '', 10);
      if (Number.isInteger(port) && port >= 1 && port <= 65535) {
        return { port, file: entry.path };
      }
    } catch {}
  }
  return { port: 0, file: '' };
}

export async function listEligiblePages(port) {
  const safePort = normalizePort(port);
  const res = await fetch(`http://127.0.0.1:${safePort}/json/list`, {
    signal: AbortSignal.timeout(2000),
  });
  if (!res.ok) return [];
  const targets = await res.json();
  return Array.isArray(targets) ? targets.filter(isEligibleTarget) : [];
}

export class CdpSession {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.closed = false;

    ws.addEventListener('message', evt => {
      let msg;
      try {
        msg = JSON.parse(typeof evt.data === 'string' ? evt.data : String(evt.data || ''));
      } catch {
        return;
      }
      const item = msg.id && this.pending.get(msg.id);
      if (!item) return;
      this.pending.delete(msg.id);
      clearTimeout(item.timer);
      if (msg.error) item.reject(new Error(msg.error.message || 'CDP error'));
      else item.resolve(msg.result);
    });

    const failAll = reason => {
      if (this.closed) return;
      this.closed = true;
      for (const item of this.pending.values()) {
        clearTimeout(item.timer);
        item.reject(new Error(reason));
      }
      this.pending.clear();
    };
    ws.addEventListener('close', () => failAll('CDP WebSocket closed'));
    ws.addEventListener('error', () => failAll('CDP WebSocket error'));
  }

  static connect(wsUrl, timeoutMs = 3000) {
    if (!isLoopbackWsUrl(wsUrl)) {
      return Promise.reject(new Error(`Blocked non-loopback CDP WebSocket URL: ${wsUrl}`));
    }
    return new Promise((resolvePromise, rejectPromise) => {
      const ws = new WebSocket(wsUrl);
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try { ws.close(); } catch {}
        rejectPromise(new Error('CDP WebSocket connect timeout'));
      }, timeoutMs);

      ws.addEventListener('open', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolvePromise(new CdpSession(ws));
      }, { once: true });

      ws.addEventListener('error', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        rejectPromise(new Error('CDP WebSocket connection failed'));
      }, { once: true });
    });
  }

  send(method, params = {}, timeoutMs = 4000) {
    if (!isAllowedCdpMethod(method)) {
      return Promise.reject(new Error(`Disallowed CDP method: ${method}`));
    }
    if (this.closed || this.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('CDP WebSocket is not open'));
    }
    const id = this.nextId++;
    return new Promise((resolvePromise, rejectPromise) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rejectPromise(new Error(`CDP timeout: ${method}`));
      }, timeoutMs);
      this.pending.set(id, { resolve: resolvePromise, reject: rejectPromise, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression, timeoutMs = 4000) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: false,
    }, timeoutMs);
    if (res?.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || 'Runtime.evaluate exception');
    }
    return res?.result?.value;
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    for (const item of this.pending.values()) {
      clearTimeout(item.timer);
      item.reject(new Error('CDP session closed'));
    }
    this.pending.clear();
    try { this.ws.close(); } catch {}
  }
}
