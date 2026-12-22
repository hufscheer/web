#!/usr/bin/env node
// Drive the spectator app in headless Chromium (mobile viewport) and record evidence.
// Usage: drive.mjs --base http://127.0.0.1:PORT --out EVIDENCE_DIR/<journey> STEP...
// Steps (run in order; the first failure stops the run and saves fail.png):
//   goto:/path                 navigate (relative to --base)
//   click:<selector>           click a Playwright selector, e.g. click:role=button[name="시작하기"]
//   fill:<selector>::<text>    type into a field
//   press:<key>                keyboard press, e.g. press:Enter
//   see:<selector>             wait until visible (15s)
//   gone:<selector>            wait until hidden (15s)
//   url:<substring>            wait until the URL contains it
//   api:<METHOD> <substring>   wait for an /api response whose method and URL match
//   shot:<name>                save <name>.png and <name>.aria.yaml
// Writes steps.log (one line per step with the URL after it) and network.jsonl (every /api/ call).
import { appendFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
// shortcut: playwright is only a transitive dep (vitest browser) in the pnpm store; add it as a root devDependency if this lookup breaks.
const pw = readdirSync(join(repo, 'node_modules/.pnpm')).find((d) => /^playwright@\d/.test(d));
if (!pw) throw new Error('playwright not found in node_modules/.pnpm; run pnpm install');
const { chromium } = await import(pathToFileURL(join(repo, 'node_modules/.pnpm', pw, 'node_modules/playwright/index.mjs')).href);

const args = process.argv.slice(2);
const take = (flag) => {
  const i = args.indexOf(flag);
  if (i < 0) return undefined;
  return args.splice(i, 2)[1];
};
const base = take('--base');
const out = take('--out');
if (!base || !out || args.length === 0) {
  console.error('usage: drive.mjs --base URL --out DIR STEP...');
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const log = (line) => {
  console.log(line);
  appendFileSync(join(out, 'steps.log'), `${line}\n`);
};

// Bundled headless shell is often not downloaded for this playwright version; fall back to installed Google Chrome.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ko-KR' });
const page = await context.newPage();
page.on('response', (res) => {
  const req = res.request();
  if (!new URL(req.url()).pathname.startsWith('/api/')) return;
  appendFileSync(
    join(out, 'network.jsonl'),
    `${JSON.stringify({ t: new Date().toISOString(), method: req.method(), url: req.url(), status: res.status(), body: req.postData() ?? undefined })}\n`,
  );
});

const T = 15_000;
const run = async (step) => {
  const [, kind, rest] = step.match(/^([a-z]+):(.*)$/s) ?? [];
  switch (kind) {
    case 'goto':
      // networkidle: typing before React hydrates is silently lost (controlled forms reset).
      await page.goto(new URL(rest, base).href, { waitUntil: 'domcontentloaded' });
      return page.waitForLoadState('networkidle', { timeout: T }).catch(() => {});
    case 'click':
      return page.locator(rest).first().click({ timeout: T });
    case 'fill': {
      const [sel, text] = rest.split('::');
      return page.locator(sel).first().fill(text, { timeout: T });
    }
    case 'press':
      return page.keyboard.press(rest);
    case 'see':
      return page.locator(rest).first().waitFor({ state: 'visible', timeout: T });
    case 'gone':
      return page.locator(rest).first().waitFor({ state: 'hidden', timeout: T });
    case 'url':
      return page.waitForURL((u) => u.href.includes(rest), { timeout: T });
    case 'api': {
      const [method, part] = rest.split(' ');
      return page.waitForResponse((r) => r.request().method() === method && r.url().includes(part), { timeout: T });
    }
    case 'shot':
      await page.screenshot({ path: join(out, `${rest}.png`), fullPage: true });
      return writeFileSync(join(out, `${rest}.aria.yaml`), await page.locator('body').ariaSnapshot());
    default:
      throw new Error(`unknown step "${step}"`);
  }
};

let code = 0;
for (const step of args) {
  try {
    await run(step);
    log(`PASS ${step}  -> ${page.url()}`);
  } catch (e) {
    log(`FAIL ${step}  -> ${page.url()}\n     ${String(e.message).split('\n')[0]}`);
    await page.screenshot({ path: join(out, 'fail.png'), fullPage: true }).catch(() => {});
    code = 1;
    break;
  }
}
await browser.close();
process.exit(code);
