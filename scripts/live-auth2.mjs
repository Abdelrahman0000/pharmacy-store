import { chromium } from 'playwright';
const BASE = 'https://pharmacy-store-sigma.vercel.app';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const out = [];
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(BASE + '/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]', 'nobody@pharmora.test');
await p.fill('input[name="password"]', 'WrongPass123');
await p.click('button[type="submit"]');
await p.waitForTimeout(2500);
out.push({ loginError: await p.locator('.auth-alert').first().innerText().catch(() => 'none') });
await p.screenshot({ path: '/downloads/live4/login-error-390.png', fullPage: true });
await p.close();
for (const w of [1024, 768]) {
  const q = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const path of ['/register', '/login', '/']) {
    await q.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await q.waitForTimeout(400);
    const overflow = await q.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    out.push({ w, path, overflow });
  }
  await q.close();
}
console.log(JSON.stringify(out));
await b.close();
