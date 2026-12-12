import { existsSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const PERMITTED_CDP_DOMAINS = Object.freeze(new Set(['Page', 'Runtime']));

const IGNORED_URL_SCHEMES = Object.freeze([
  'devtools:',
  'data:',
  'about:',
  'blob:',
  'chrome:',
  'chrome-extension:',
  'edge:',
  'plugin:',
]);

export function isPermittedCdpMethod(methodName) {
  if (typeof methodName !== 'string') return false;
  const sep = methodName.indexOf('.');
  if (sep <= 0 || sep >= methodName.length - 1) return false;
  return PERMITTED_CDP_DOMAINS.has(methodName.slice(0, sep));
}

export function isLoopbackHostname(hostname) {
  const clean = String(hostname || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  return clean === '127.0.0.1' || clean === 'localhost' || clean === '::1';
}

export function isLoopbackWsEndpoint(endpointUrl) {
  try {
    const parsed = new URL(String(endpointUrl || '').trim());
    if (parsed.protocol !== 'ws:' && parsed.protocol !== 'wss:') return false;
    return isLoopbackHostname(parsed.hostname);
  } catch {
    return false;
  }
}

export function validateDebugPort(rawPort) {
  const num = Number(rawPort);
  if (!Number.isInteger(num) || num < 1 || num > 65535) {
    throw new RangeError(`Debug port out of range (1..65535): ${rawPort}`);
  }
  return num;
}

export function shouldAttachTarget(target) {
  if (!target || target.type !== 'page') return false;
  if (!isLoopbackWsEndpoint(target.webSocketDebuggerUrl)) return false;

  const pageUrl = String(target.url || '').trim();
  const pageTitle = String(target.title || '').trim();
  if (!pageUrl) return false;

  const lowerUrl = pageUrl.toLowerCase();
  if (IGNORED_URL_SCHEMES.some(prefix => lowerUrl.startsWith(prefix))) {
    return false;
  }
  if (/^(?:untitled|launchpad)$/i.test(pageTitle) || /\/launchpad(?:\.html)?(?:[?#]|$)/i.test(lowerUrl)) {
    return false;
  }

  if (lowerUrl.startsWith('vscode-file://') || lowerUrl.startsWith('app://')) {
    return true;
  }
  if (lowerUrl.startsWith('file://')) {
    return /workbench|antigravity/i.test(lowerUrl) || /\bantigravity\b/i.test(pageTitle);
  }

  try {
    const parsed = new URL(pageUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (!isLoopbackHostname(parsed.hostname)) return false;
    const p = (parsed.pathname || '/').toLowerCase();
    if (/^\/(?:viewer|sandbox|stream|api)(?:\/|$)/.test(p)) return false;
    if (/\bantigravity\b/i.test(pageTitle)) return true;
    return parsed.protocol === 'https:' && (!pageTitle || /^127\.0\.0\.1(?::\d+)?/.test(pageTitle));
  } catch {
    return false;
  }
}

export function resolveDevToolsPortPaths({
  platform = process.platform,
  env = process.env,
  home = homedir(),
} = {}) {
  const paths = [];
  const add = p => {
    if (p && !paths.includes(p)) paths.push(p);
  };

  if (platform === 'win32') {
    const appData = env.APPDATA || join(home, 'AppData', 'Roaming');
    add(join(appData, 'Antigravity', 'DevToolsActivePort'));
    add(join(appData, 'Antigravity - Insiders', 'DevToolsActivePort'));
    add(join(appData, 'Antigravity IDE', 'DevToolsActivePort'));
  } else if (platform === 'darwin') {
    const appSupport = join(home, 'Library', 'Application Support');
    add(join(appSupport, 'Antigravity', 'DevToolsActivePort'));
    add(join(appSupport, 'Antigravity - Insiders', 'DevToolsActivePort'));
    add(join(appSupport, 'Antigravity IDE', 'DevToolsActivePort'));
  } else {
    const xdg = env.XDG_CONFIG_HOME || join(home, '.config');
    add(join(xdg, 'Antigravity', 'DevToolsActivePort'));
    add(join(xdg, 'antigravity', 'DevToolsActivePort'));
    add(join(home, '.config', 'Antigravity', 'DevToolsActivePort'));
    add(join(home, '.gemini', 'antigravity', 'DevToolsActivePort'));
  }
  return paths;
}

export function discoverDebugPort(candidates = resolveDevToolsPortPaths()) {
  const existing = candidates
    .filter(p => existsSync(p))
    .map(p => {
      let mtimeMs = 0;
      try { mtimeMs = Number(statSync(p)?.mtimeMs) || 0; } catch {}
      return { path: p, mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  for (const item of existing) {
    try {
      const line = readFileSync(item.path, 'utf8').split(/\r?\n/)[0]?.trim();
      const port = Number.parseInt(line || '', 10);
      if (Number.isInteger(port) && port >= 1 && port <= 65535) {
        return { port, file: item.path };
      }
    } catch {}
  }
  return { port: 0, file: '' };
}

export async function fetchDebugTargets(port) {
  const safePort = validateDebugPort(port);
  const res = await fetch(`http://127.0.0.1:${safePort}/json/list`, {
    signal: AbortSignal.timeout(2000),
  });
  if (!res.ok) return [];
  const rawList = await res.json();
  return Array.isArray(rawList) ? rawList.filter(shouldAttachTarget) : [];
}

export class CdpClient {
  constructor(socket) {
    this.socket = socket;
    this.seq = 1;
    this.inflight = new Map();
    this.eventHandlers = new Map();
    this.closed = false;

    socket.addEventListener('message', event => {
      let frame;
      try {
        frame = JSON.parse(typeof event.data === 'string' ? event.data : String(event.data || ''));
      } catch {
        return;
      }
      if (frame.method) {
        const list = this.eventHandlers.get(frame.method);
        if (list) {
          for (const handler of list) {
            try { handler(frame.params || {}); } catch {}
          }
        }
        return;
      }
      const req = frame.id && this.inflight.get(frame.id);
      if (!req) return;
      this.inflight.delete(frame.id);
      clearTimeout(req.timer);
      if (frame.error) req.reject(new Error(frame.error.message || 'CDP request failed'));
      else req.resolve(frame.result);
    });

    const teardown = reason => {
      if (this.closed) return;
      this.closed = true;
      for (const req of this.inflight.values()) {
        clearTimeout(req.timer);
        req.reject(new Error(reason));
      }
      this.inflight.clear();
      this.eventHandlers.clear();
    };
    socket.addEventListener('close', () => teardown('CDP socket closed'));
    socket.addEventListener('error', () => teardown('CDP socket error'));
  }

  static connect(endpointUrl, timeoutMs = 3000) {
    if (!isLoopbackWsEndpoint(endpointUrl)) {
      return Promise.reject(new Error(`Refusing non-loopback WebSocket endpoint: ${endpointUrl}`));
    }
    return new Promise((resolvePromise, rejectPromise) => {
      const socket = new WebSocket(endpointUrl);
      let done = false;
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        try { socket.close(); } catch {}
        rejectPromise(new Error('CDP socket connect timeout'));
      }, timeoutMs);

      socket.addEventListener('open', () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolvePromise(new CdpClient(socket));
      }, { once: true });

      socket.addEventListener('error', () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        rejectPromise(new Error('CDP socket connect error'));
      }, { once: true });
    });
  }

  onEvent(methodName, handler) {
    if (!isPermittedCdpMethod(methodName)) {
      throw new Error(`Disallowed CDP event method: ${methodName}`);
    }
    if (!this.eventHandlers.has(methodName)) {
      this.eventHandlers.set(methodName, new Set());
    }
    this.eventHandlers.get(methodName).add(handler);
    return () => this.eventHandlers.get(methodName)?.delete(handler);
  }

  send(methodName, params = {}, timeoutMs = 4000) {
    if (!isPermittedCdpMethod(methodName)) {
      return Promise.reject(new Error(`Disallowed CDP method: ${methodName}`));
    }
    if (this.closed || this.socket.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('CDP socket is closed'));
    }
    const id = this.seq++;
    return new Promise((resolvePromise, rejectPromise) => {
      const timer = setTimeout(() => {
        this.inflight.delete(id);
        rejectPromise(new Error(`CDP timeout calling ${methodName}`));
      }, timeoutMs);
      this.inflight.set(id, { resolve: resolvePromise, reject: rejectPromise, timer });
      this.socket.send(JSON.stringify({ id, method: methodName, params }));
    });
  }

  async evaluate(expression, timeoutMs = 4000) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: false,
    }, timeoutMs);
    if (res?.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || 'Runtime.evaluate threw');
    }
    return res?.result?.value;
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    for (const req of this.inflight.values()) {
      clearTimeout(req.timer);
      req.reject(new Error('CDP client closed'));
    }
    this.inflight.clear();
    this.eventHandlers.clear();
    try { this.socket.close(); } catch {}
  }
}
