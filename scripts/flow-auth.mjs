import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
mkdirSync('/downloads/flow', { recursive: true });
const BASE = 'http://127.0.0.1:5173';
const email = process.argv[2];
const password = 'PharmoraTest123!';
const phone = process.argv[3] || '+201000000001';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 900 } });
const log = [];

p.on('response', async (res) => {
  const url = res.url();
  if (url.includes('/api/auth/')) {
    let body = '';
    try { body = (await res.text()).slice(0, 300); } catch { body = '<no body>'; }
    log.push({ url: url.replace(BASE, ''), status: res.status(), body });
  }
});

await p.goto(BASE + '/register', { waitUntil: 'networkidle' });
await p.fill('input[name="name"]', 'حساب تجريبي');
await p.fill('input[name="phone"]', phone);
await p.fill('input[name="email"]', email);
await p.fill('input[name="password"]', password);
await p.fill('input[name="confirm"]', password);
await p.click('button[type="submit"]');
await p.waitForTimeout(3500);
await p.screenshot({ path: '/downloads/flow/register-result-390.png', fullPage: true });
const heading = await p.locator('h1, h2').first().innerText().catch(() => '');
log.push({ afterRegister: heading, url: p.url() });

await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
await p.fill('input[name="email"]', email);
await p.fill('input[name="password"]', password);
await p.click('button[type="submit"]');
await p.waitForTimeout(2500);
await p.screenshot({ path: '/downloads/flow/login-unverified-390.png', fullPage: true });
const alert = await p.locator('.auth-alert').first().innerText().catch(() => '');
log.push({ loginAlert: alert });

await p.goto(BASE + '/verify-email?token=' + 'a'.repeat(64), { waitUntil: 'networkidle' });
await p.waitForTimeout(1800);
await p.screenshot({ path: '/downloads/flow/verify-invalid-390.png', fullPage: true });
const verifyText = await p.locator('.auth-status').first().innerText().catch(() => '');
log.push({ verifyInvalid: verifyText.slice(0, 200) });

console.log(JSON.stringify(log, null, 1));
await b.close();
