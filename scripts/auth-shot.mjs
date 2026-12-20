import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
mkdirSync('/downloads/auth', { recursive: true });
const BASE = process.env.SHOT_BASE || 'http://127.0.0.1:5173';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const pages = [
  ['register', '/register'],
  ['login', '/login'],
  ['forgot', '/forgot-password'],
  ['verify', '/verify-email'],
  ['reset', '/reset-password'],
  ['home', '/'],
];
const out = [];
for (const w of [1440, 1024, 768, 390, 360]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
  for (const [name, path] of pages) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(450);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    out.push({ w, name, overflow });
    if ([1440, 390].includes(w) || (w === 360 && ['register', 'home'].includes(name))) {
      await p.screenshot({ path: `/downloads/auth/${name}-${w}.png`, fullPage: w < 500 });
    }
  }
  await p.close();
}
console.log(JSON.stringify({ overflow: out.filter((r) => r.overflow) }));
await b.close();
