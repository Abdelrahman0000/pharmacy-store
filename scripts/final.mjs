import { chromium } from 'playwright';

const BASE = 'https://pharmacy-store-sigma.vercel.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.evaluate(async () => {
  const step = window.innerHeight * 0.8;
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(1500);

await page.locator('.hero').screenshot({ path: '/downloads/final-hero-1440.png' });
await page.locator('.campaign').screenshot({ path: '/downloads/final-banner-1440.png' });

const zone = page.locator('#services');
await zone.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
const gov = zone.locator('select').first();
await gov.selectOption({ label: 'المنوفية' });
await page.waitForTimeout(400);
const city = zone.locator('select').nth(1);
await city.selectOption({ label: 'شبين الكوم' });
await page.waitForTimeout(400);
const area = zone.locator('select').nth(2);
await area.selectOption({ index: 1 });
await page.waitForTimeout(1600);
const result = await zone.locator('.delivery__results').innerText();
await zone.screenshot({ path: '/downloads/final-services-1440.png' });

const hero390 = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await hero390.goto(BASE + '/', { waitUntil: 'networkidle' });
await hero390.waitForTimeout(1200);
await hero390.locator('.hero').screenshot({ path: '/downloads/final-hero-390.png' });

console.log(JSON.stringify({ result: result.slice(0, 200), errors }, null, 1));
await browser.close();
