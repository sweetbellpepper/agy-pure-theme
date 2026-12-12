import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const ALLOWED_CDP_DOMAINS = Object.freeze(new Set(['Page', 'Runtime']));

const MAX_PORT_FILE_BYTES = 4096;

const BLOCKED_TARGET_SCHEMES = Object.freeze([
  'devtools:',
  'chrome:',
  'chrome-extension:',
  'edge:',
  'about:',
  'blob:',
  'data:',
  'plugin:',
  'view-source:',
]);

const LOOPBACK_HOSTS = Object.freeze(new Set(['127.0.0.1', 'localhost', '::1']));

function isLoopbackHost(rawHost) {
  const normalized = String(rawHost || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  return LOOPBACK_HOSTS.has(normalized);
}

export function validateCdpCommand(command) {
  if (typeof command !== 'string') return false;
  const dot = command.indexOf('.');
  if (dot <= 0 || dot !== command.lastIndexOf('.') || dot >= command.length - 1) {
    return false;
  }
  const namespace = command.slice(0, dot);
  const member = command.slice(dot + 1);
  return ALLOWED_CDP_DOMAINS.has(namespace) && /^[a-z][A-Za-z0-9]*$/.test(member);
}

export function isLocalWsEndpoint(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'ws:' && parsed.protocol !== 'wss:') {
      return false;
    }
    return isLoopbackHost(parsed.hostname);
  } catch {
    return false;
  }
}

export function parseSafePort(raw) {
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new RangeError(`Invalid CDP port (expected integer 1..65535): ${raw}`);
  }
  return port;
}

export function shouldAttachPage(entry) {
  if (!entry || typeof entry !== 'object') return false;
  if (entry.type !== 'page') return false;
  if (!isLocalWsEndpoint(entry.webSocketDebuggerUrl)) return false;

  const targetUrl = String(entry.url || '').trim();
  const targetTitle = String(entry.title || '').trim();
  if (!targetUrl) return false;

  const loweredUrl = targetUrl.toLowerCase();
  for (const scheme of BLOCKED_TARGET_SCHEMES) {
    if (loweredUrl.startsWith(scheme)) return false;
  }

  if (/^(?:launchpad|untitled)$/i.test(targetTitle)) return false;
  if (/\/launchpad(?:\.html)?(?:[?#]|$)/i.test(loweredUrl)) return false;

  if (loweredUrl.startsWith('vscode-file://') || loweredUrl.startsWith('app://')) {
    return true;
  }

  if (loweredUrl.startsWith('file://')) {
    return /workbench|antigravity/i.test(loweredUrl) || /\bantigravity\b/i.test(targetTitle);
  }

  try {
    const parsed = new URL(targetUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (!isLoopbackHost(parsed.hostname)) return false;

    const pathname = (parsed.pathname || '/').toLowerCase();
    if (/^\/(?:viewer|sandbox|stream|api)(?:\/|$)/.test(pathname)) return false;

    if (/\bantigravity\b/i.test(targetTitle)) return true;
    return parsed.protocol === 'https:' && (!targetTitle || /^127\.0\.0\.1(?::\d+)?$/.test(targetTitle));
  } catch {
    return false;
  }
}

export function locateDevToolsPortFiles({
  platform = process.platform,
  env = process.env,
  home = homedir(),
} = {}) {
  const results = [];
  const pushUnique = candidate => {
    if (candidate && !results.includes(candidate)) {
      results.push(candidate);
    }
  };

  if (platform === 'win32') {
    const roaming = env.APPDATA || join(home, 'AppData', 'Roaming');
    pushUnique(join(roaming, 'Antigravity', 'DevToolsActivePort'));
    pushUnique(join(roaming, 'Antigravity - Insiders', 'DevToolsActivePort'));
    pushUnique(join(roaming, 'Antigravity IDE', 'DevToolsActivePort'));
  } else if (platform === 'darwin') {
    const supportDir = join(home, 'Library', 'Application Support');
    pushUnique(join(supportDir, 'Antigravity', 'DevToolsActivePort'));
    pushUnique(join(supportDir, 'Antigravity - Insiders', 'DevToolsActivePort'));
    pushUnique(join(supportDir, 'Antigravity IDE', 'DevToolsActivePort'));
  } else {
    const xdgConfig = env.XDG_CONFIG_HOME || join(home, '.config');
    pushUnique(join(xdgConfig, 'Antigravity', 'DevToolsActivePort'));
    pushUnique(join(xdgConfig, 'antigravity', 'DevToolsActivePort'));
    pushUnique(join(home, '.config', 'Antigravity', 'DevToolsActivePort'));
    pushUnique(join(home, '.gemini', 'antigravity', 'DevToolsActivePort'));
  }

  return results;
}

export function discoverDevToolsPort(candidates = locateDevToolsPortFiles()) {
  const readable = [];
  for (const filePath of candidates) {
    if (!filePath || !existsSync(filePath)) continue;
    try {
      const stat = lstatSync(filePath);
      if (stat.isSymbolicLink() || !stat.isFile()) continue;
      if (stat.size <= 0 || stat.size > MAX_PORT_FILE_BYTES) continue;
      readable.push({ filePath, mtimeMs: Number(stat.mtimeMs) || 0 });
    } catch {
      // Ignore unreadable candidates
    }
  }

  readable.sort((a, b) => b.mtimeMs - a.mtimeMs);

  for (const item of readable) {
    try {
      const firstLine = readFileSync(item.filePath, 'utf8').split(/\r?\n/)[0]?.trim() || '';
      const port = Number.parseInt(firstLine, 10);
      if (Number.isInteger(port) && port >= 1 && port <= 65535) {
        return { port, file: item.filePath };
      }
    } catch {
      // Try next candidate
    }
  }

  return { port: 0, file: '' };
}

export async function fetchAttachablePages(port) {
  const safePort = parseSafePort(port);
  const response = await fetch(`http://127.0.0.1:${safePort}/json/list`, {
    signal: AbortSignal.timeout(2000),
  });
  if (!response.ok) return [];
  const entries = await response.json();
  return Array.isArray(entries) ? entries.filter(shouldAttachPage) : [];
}

export class CdpClient {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.closed = false;

    this._onMessage = event => {
      let msg;
      try {
        const raw = typeof event.data === 'string' ? event.data : String(event.data || '');
        msg = JSON.parse(raw);
      } catch {
        return;
      }

      if (msg && typeof msg.method === 'string') {
        const handlers = this.listeners.get(msg.method);
        if (handlers && handlers.size > 0) {
          for (const handler of [...handlers]) {
            try {
              handler(msg.params || {});
            } catch {
              // Isolate listener failures from transport loop
            }
          }
        }
        return;
      }

      if (msg && msg.id !== undefined) {
        const req = this.pending.get(msg.id);
        if (!req) return;
        this.pending.delete(msg.id);
        clearTimeout(req.timer);
        if (msg.error) {
          req.reject(new Error(msg.error.message || 'CDP command failed'));
        } else {
          req.resolve(msg.result);
        }
      }
    };

    this._onClose = () => this._teardown('CDP socket closed');
    this._onError = () => this._teardown('CDP socket error');

    socket.addEventListener('message', this._onMessage);
    socket.addEventListener('close', this._onClose);
    socket.addEventListener('error', this._onError);
  }

  static connect(endpointUrl, timeoutMs = 3000) {
    if (!isLocalWsEndpoint(endpointUrl)) {
      return Promise.reject(new Error(`Refused non-loopback CDP WebSocket URL: ${endpointUrl}`));
    }

    return new Promise((resolvePromise, rejectPromise) => {
      const socket = new WebSocket(endpointUrl);
      let settled = false;

      const finish = (err, client) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        socket.removeEventListener('open', onOpen);
        socket.removeEventListener('error', onErr);
        if (err) rejectPromise(err);
        else resolvePromise(client);
      };

      const onOpen = () => finish(null, new CdpClient(socket));
      const onErr = () => finish(new Error('CDP WebSocket connection failed'));

      const timer = setTimeout(() => {
        try { socket.close(); } catch {}
        finish(new Error('CDP WebSocket connection timed out'));
      }, timeoutMs);

      socket.addEventListener('open', onOpen);
      socket.addEventListener('error', onErr);
    });
  }

  _teardown(reason) {
    if (this.closed) return;
    this.closed = true;
    for (const req of this.pending.values()) {
      clearTimeout(req.timer);
      req.reject(new Error(reason));
    }
    this.pending.clear();
    this.listeners.clear();
    try {
      this.socket.removeEventListener('message', this._onMessage);
      this.socket.removeEventListener('close', this._onClose);
      this.socket.removeEventListener('error', this._onError);
    } catch {}
  }

  on(eventName, handler) {
    if (!validateCdpCommand(eventName)) {
      throw new Error(`Disallowed CDP event: ${eventName}`);
    }
    if (typeof handler !== 'function') {
      throw new TypeError('CDP event handler must be a function');
    }
    let set = this.listeners.get(eventName);
    if (!set) {
      set = new Set();
      this.listeners.set(eventName, set);
    }
    set.add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const set = this.listeners.get(eventName);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) this.listeners.delete(eventName);
  }

  onEvent(eventName, handler) {
    return this.on(eventName, handler);
  }

  send(method, params = {}, timeoutMs = 4000) {
    if (!validateCdpCommand(method)) {
      return Promise.reject(new Error(`Disallowed CDP method: ${method}`));
    }
    if (this.closed || this.socket.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('CDP socket is closed'));
    }

    const id = this.nextId++;
    return new Promise((resolvePromise, rejectPromise) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rejectPromise(new Error(`CDP timeout waiting for ${method}`));
      }, timeoutMs);

      this.pending.set(id, { resolve: resolvePromise, reject: rejectPromise, timer });
      try {
        this.socket.send(JSON.stringify({ id, method, params }));
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(id);
        rejectPromise(err);
      }
    });
  }

  async evaluate(expression, timeoutMs = 4000) {
    const result = await this.send(
      'Runtime.evaluate',
      {
        expression,
        returnByValue: true,
        awaitPromise: false,
      },
      timeoutMs,
    );
    if (result?.exceptionDetails) {
      const detail = result.exceptionDetails.exception?.description
        || result.exceptionDetails.text
        || 'Runtime.evaluate threw an exception';
      throw new Error(detail);
    }
    return result?.result?.value;
  }

  close() {
    if (this.closed) return;
    this._teardown('CDP client closed');
    try {
      this.socket.close();
    } catch {}
  }
}

// Contract aliases
export const CdpSession = CdpClient;
export const isAllowedCdpMethod = validateCdpCommand;
export const isLoopbackWsUrl = isLocalWsEndpoint;
export const normalizePort = parseSafePort;
export const isEligibleTarget = shouldAttachPage;
export const resolveDevToolsPortCandidates = locateDevToolsPortFiles;
export const readDevToolsPort = discoverDevToolsPort;
export const listEligiblePages = fetchAttachablePages;
