import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
mkdirSync('/downloads/before', { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const w of [390, 360]) {
  const p = await b.newPage({ viewport: { width: w, height: 844 } });
  await p.goto('http://127.0.0.1:5173/register', { waitUntil: 'networkidle' });
  await p.waitForTimeout(700);
  await p.screenshot({ path: `/downloads/before/register-${w}.png` });
  await p.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(700);
  await p.screenshot({ path: `/downloads/before/home-${w}.png` });
  await p.close();
}
await b.close();
console.log('ok');
