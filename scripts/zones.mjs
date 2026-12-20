import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const failed = [];
page.on('requestfailed', (r) => failed.push(r.url()));
page.on('response', (r) => { if (r.url().includes('/api/') && r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
await page.goto('https://pharmacy-store-sigma.vercel.app/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const info = await page.evaluate(() => {
  const selects = Array.from(document.querySelectorAll('#services select'));
  return selects.map((s) => ({ label: s.previousElementSibling?.textContent?.trim(), options: Array.from(s.options).map((o) => o.textContent.trim()) }));
});
await page.locator('#services').scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.locator('#services').screenshot({ path: '/downloads/live-services-1440.png' });
console.log(JSON.stringify({ info, failed }, null, 1));
await browser.close();
