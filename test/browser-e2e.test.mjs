import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CdpClient } from '../src/cdp-transport.mjs';
import { buildPreviewHtml } from '../tools/build-preview.mjs';
import { DRAWER_HOST_ID } from '../src/drawer-ui.mjs';
import { REMOVE_EXPRESSION } from '../src/theme-css.mjs';

function findHeadlessBrowser() {
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      ]
    : [
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/usr/bin/google-chrome',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      ];
  return candidates.find(p => existsSync(p)) || '';
}

async function waitForPortFile(filePath, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (existsSync(filePath)) {
      const firstLine = readFileSync(filePath, 'utf8').split(/\r?\n/)[0]?.trim();
      const port = Number.parseInt(firstLine, 10);
      if (Number.isInteger(port) && port > 0) return port;
    }
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error(`Timed out waiting for DevToolsActivePort at ${filePath}`);
}

async function waitForTarget(port, urlPrefix, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1500) });
      if (res.ok) {
        const list = await res.json();
        const hit = list.find(t => t.type === 'page' && String(t.url || '').startsWith(urlPrefix));
        if (hit?.webSocketDebuggerUrl) return hit;
      }
    } catch {}
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error(`Timed out waiting for browser target matching ${urlPrefix}`);
}

const BROWSER_BIN = findHeadlessBrowser();

test('Headless browser Shadow DOM E2E: dark counterpart colors, Shadow activeElement, zero gallery rebuilds, uiFont pre protection, Plugins icon & Escape UX', {
  skip: !BROWSER_BIN && 'No local Chromium/Edge binary available',
}, async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-e2e-'));
  const userDataDir = join(tempRoot, 'profile');
  const htmlPath = join(tempRoot, 'preview.html');
  let child = null;
  let client = null;

  try {
    // Render summer-breeze in DARK mode + uiFont='Inter' (monoFont='') + two snapshots differing only in glass opacity
    const html = buildPreviewHtml(
      {
        preset: 'summer-breeze',
        themeMode: 'dark',
        uiFont: 'Inter',
        monoFont: '',
        glassBubbleOpacity: 0.52,
        savedThemes: [
          {
            id: 'snap-airy',
            name: 'Airy Snap',
            preset: 'summer-breeze',
            themeMode: 'dark',
            customColors: {},
            canvasPattern: 'notebook-lines',
            decorPack: 'summer-ripple',
            wallpaper: 'none',
            glassOpacities: { glassBubbleOpacity: 0.52 },
          },
          {
            id: 'snap-solid',
            name: 'Solid Snap',
            preset: 'summer-breeze',
            themeMode: 'dark',
            customColors: {},
            canvasPattern: 'notebook-lines',
            decorPack: 'summer-ripple',
            wallpaper: 'none',
            glassOpacities: { glassBubbleOpacity: 1.0 },
          },
        ],
      },
      { openDrawer: true, activeTab: 'colors' },
    );
    writeFileSync(htmlPath, html, 'utf8');
    const fileUrl = pathToFileURL(htmlPath).href;

    child = spawn(
      BROWSER_BIN,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--remote-debugging-port=0',
        '--remote-debugging-address=127.0.0.1',
        `--user-data-dir=${userDataDir}`,
        '--window-size=1280,860',
        fileUrl,
      ],
      { stdio: 'ignore', windowsHide: true },
    );

    const port = await waitForPortFile(join(userDataDir, 'DevToolsActivePort'));
    const target = await waitForTarget(port, 'file://');
    client = await CdpClient.connect(target.webSocketDebuggerUrl);
    await client.send('Page.enable');
    await client.send('Page.bringToFront');
    await client.send('Runtime.enable');
    // Wait until preview page & drawer are painted and focusable (deterministic, zero race)
    const readyDeadline = Date.now() + 5000;
    while (Date.now() < readyDeadline) {
      const ready = await client.evaluate(`(() => {
        const sr = document.getElementById(${JSON.stringify(DRAWER_HOST_ID)})?.shadowRoot;
        const p = sr?.querySelector('.agy-panel');
        return Boolean(document.readyState === 'complete' && p && getComputedStyle(p).visibility === 'visible');
      })()`).catch(() => false);
      if (ready) break;
      await new Promise(r => setTimeout(r, 80));
    }

    // Wait for drawer mount
    const result = await client.evaluate(`(() => {
      const host = document.getElementById(${JSON.stringify(DRAWER_HOST_ID)});
      const sr = host?.shadowRoot;
      if (!sr) return { ok: false, reason: 'no-shadow-root' };

      const rootWrap = sr.querySelector('.agy-root');
      const panel = sr.querySelector('.agy-panel');
      const hexInputs = [...sr.querySelectorAll('.agy-hex-input')].map(el => el.value);
      const dAccent = rootWrap.style.getPropertyValue('--d-accent');

      // 1. Verify Plugins button SVG receives semantic violet color (not default foreground)
      const pluginsSvg = document.querySelector('[data-testid="plugins-button"] svg');
      const pluginsColor = pluginsSvg ? getComputedStyle(pluginsSvg).color : '';
      const bodyColor = getComputedStyle(document.body).color;

      // 2. Verify uiFont='Inter' without monoFont does NOT override <pre> to Inter
      const preEl = document.querySelector('[data-testid="planner-response-text"] pre');
      const preFont = preEl ? getComputedStyle(preEl).fontFamily : '';

      // 3. Verify incremental state push preserves exact gallery card DOM node reference (zero rebuild)
      const firstCardBefore = sr.querySelector('.agy-swatch-card');
      // 4. Verify Shadow DOM activeElement prevents clobbering focused HEX input during incoming state push
      const canvasHex = sr.querySelector('.agy-hex-input');
      canvasHex.focus();
      canvasHex.value = '#123';
      window.__agyPureThemeUpdateDrawer({
        config: {
          preset: 'summer-breeze',
          themeMode: 'dark',
          uiFont: 'Inter',
          monoFont: '',
          glassBubbleOpacity: 0.64,
          savedThemes: [],
        },
      });
      const hexAfterPush = canvasHex.value;
      const firstCardAfter = sr.querySelector('.agy-swatch-card');
      const sameCardNode = firstCardBefore === firstCardAfter;

      // 5. Verify Escape while HEX input is focused blurs input instead of closing drawer
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      const openAfterFirstEsc = panel.getAttribute('data-open');
      const activeAfterFirstEsc = sr.activeElement ? sr.activeElement.tagName : null;

      // Second Escape closes drawer cleanly
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      const openAfterSecondEsc = panel.getAttribute('data-open');

      // Re-open and test snapshot active distinction
      document.querySelector('[data-agy-pure-theme-trigger]')?.click();
      window.__agyPureThemeUpdateDrawer({
        config: {
          preset: 'summer-breeze',
          themeMode: 'dark',
          canvasPattern: 'notebook-lines',
          decorPack: 'summer-ripple',
          wallpaper: 'none',
          glassBubbleOpacity: 0.52,
          savedThemes: [
            { id: 'snap-airy', name: 'Airy Snap', preset: 'summer-breeze', themeMode: 'dark', customColors: {}, canvasPattern: 'notebook-lines', decorPack: 'summer-ripple', wallpaper: 'none', glassOpacities: { glassBubbleOpacity: 0.52 } },
            { id: 'snap-solid', name: 'Solid Snap', preset: 'summer-breeze', themeMode: 'dark', customColors: {}, canvasPattern: 'notebook-lines', decorPack: 'summer-ripple', wallpaper: 'none', glassOpacities: { glassBubbleOpacity: 1.0 } },
          ],
        },
      });
      const activeChips = [...sr.querySelectorAll('.agy-saved-chip[data-active="true"] .agy-chip-name')].map(n => n.textContent);

      // 6. Verify AI Reply Soft-Light Glass switch exists, defaults to OFF, and syncs in both Dark & Light modes (no Light Comfort strip)
      const lightToneStripGone = !sr.querySelector('[data-light-tone-strip]');
      const readingBackingGone = !sr.querySelector('[data-reading-backing-row]');
      const respSwitchBtn = sr.querySelector('[data-glass-response-row] [role="switch"]');
      const respDefaultChecked = respSwitchBtn?.getAttribute('aria-checked');
      window.__agyPureThemeUpdateDrawer({
        config: {
          preset: 'sky-breeze',
          themeMode: 'light',
          glassResponseEnabled: true,
          savedThemes: [],
        },
      });
      const respEnabledChecked = respSwitchBtn?.getAttribute('aria-checked');

      // 7. Verify English switch updates tab labels cleanly
      sr.querySelector('[data-lang-toggle]')?.click();
      const tabLabelsEn = [...sr.querySelectorAll('.agy-tab-btn')].map(b => b.textContent);

      return {
        ok: true,
        drawerVer: host.getAttribute('data-agy-drawer-ver'),
        hexInputs,
        dAccent,
        pluginsColor,
        bodyColor,
        preFont,
        hexAfterPush,
        sameCardNode,
        openAfterFirstEsc,
        activeAfterFirstEsc,
        openAfterSecondEsc,
        activeChips,
        lightToneStripGone,
        readingBackingGone,
        respDefaultChecked,
        respEnabledChecked,
        tabLabelsEn,
      };
    })()`);

    assert.equal(result.ok, true);
    assert.equal(result.drawerVer, '4.5.0');
    assert.equal(result.lightToneStripGone, true, 'Light Comfort strip must be fully reverted');
    assert.equal(result.readingBackingGone, true, 'Light Reading Backing slider must be fully reverted');
    assert.equal(result.respDefaultChecked, 'false', 'AI Reply Soft-Light Glass switch must default to OFF');
    assert.equal(result.respEnabledChecked, 'true', 'AI Reply Soft-Light Glass switch must reflect enabled state');
    // summer-breeze bespoke same-hue dark swatches (NOT summer-breeze light swatches #F5FDF9!)
    assert.deepEqual(result.hexInputs, ['#111A18', '#0D1513', '#2DD4BF', '#192623', '#86EFAC', '#E9F5F1']);
    assert.equal(result.dAccent, '#2DD4BF');
    assert.notEqual(result.pluginsColor, result.bodyColor, 'Plugins button SVG must receive violet accent color');
    assert.equal(/\bInter\b/i.test(result.preFont), false, `Setting uiFont='Inter' alone must NOT override <pre> fontFamily (${result.preFont})`);
    assert.equal(result.hexAfterPush, '#123', 'Focused Shadow DOM hex input must NOT be clobbered by state push');
    assert.equal(result.sameCardNode, true, 'Incremental state push must NOT destroy and rebuild gallery cards');
    assert.equal(result.openAfterFirstEsc, 'true', 'First Escape on focused input must keep drawer open');
    assert.equal(result.activeAfterFirstEsc, null, 'First Escape must blur focused input');
    assert.equal(result.openAfterSecondEsc, 'false', 'Second Escape must close drawer');
    assert.ok(result.activeChips.every(n => n === 'Airy Snap') && result.activeChips.length >= 1, `Only matching-opacity snapshot should be active, got: ${JSON.stringify(result.activeChips)}`);
    assert.deepEqual(result.tabLabelsEn, ['Themes', 'Glass', 'Colors', 'Style']);

    // 7. Verify REMOVE_EXPRESSION cleans up cleanly and passes valid hex to titlebar restore
    const cleanupRes = await client.evaluate(`(() => {
      const calls = [];
      window.electronNative = { setTitleBarOverlay: opts => calls.push(opts) };
      ${REMOVE_EXPRESSION};
      return {
        hostExists: Boolean(document.getElementById(${JSON.stringify(DRAWER_HOST_ID)})),
        titleBarCall: calls[0] || null,
      };
    })()`);
    assert.equal(cleanupRes.hostExists, false);
    assert.match(cleanupRes.titleBarCall?.color || '', /^#[0-9a-f]{6}$/i);
    assert.match(cleanupRes.titleBarCall?.symbolColor || '', /^#[0-9a-f]{6}$/i);
  } finally {
    client?.close();
    if (child && !child.killed) {
      try { child.kill('SIGTERM'); } catch {}
      await new Promise(r => setTimeout(r, 200));
    }
    try { rmSync(tempRoot, { recursive: true, force: true }); } catch {}
  }
});
