import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
mkdirSync('/downloads/live4', { recursive: true });
const BASE = 'https://pharmacy-store-sigma.vercel.app';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const out = [];
for (const w of [1440, 1024, 768, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 } });
  for (const [name, path] of [['register', '/register'], ['login', '/login'], ['verify', '/verify-email?token=' + 'a'.repeat(64)], ['home', '/']]) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    out.push({ w, name, overflow });
    if (w === 390) await p.screenshot({ path: `/downloads/live4/${name}-390.png`, fullPage: true });
    if (w === 1440 && name !== 'home') await p.screenshot({ path: `/downloads/live4/${name}-1440.png` });
  }
  if (w === 390) {
    await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
    await p.fill('input[name="email"]', 'nobody@pharmora.test');
    await p.fill('input[name="password"]', 'WrongPass123');
    await p.click('button[type="submit"]');
    await p.waitForTimeout(2500);
    const alert = await p.locator('.auth-alert').first().innerText().catch(() => 'none');
    out.push({ w, loginErrorText: alert });
    await p.screenshot({ path: '/downloads/live4/login-error-390.png', fullPage: true });
  }
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
