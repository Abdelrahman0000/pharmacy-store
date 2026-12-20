import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:5173';
const OUT = '/downloads/v2';
import { mkdirSync } from 'node:fs';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const errors = [];
const report = [];

const page = async (width) => {
  const p = await browser.newPage({ viewport: { width, height: width > 800 ? 900 : 844 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => errors.push(width + ': ' + e.message));
  return p;
};

for (const width of [1440, 1024, 768, 390]) {
  const p = await page(width);
  await p.goto(BASE + '/products', { waitUntil: 'networkidle' });
  await p.waitForTimeout(900);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  const count = await p.locator('.product-card').count();
  report.push({ width, overflow, cards: count });
  await p.screenshot({ path: `${OUT}/products-${width}.png`, fullPage: false });
  if (width === 390) {
    await p.getByRole('button', { name: /التصفية/ }).click();
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/filters-390.png`, fullPage: false });
  }
  await p.close();
}

const p1 = await page(1440);
await p1.goto(BASE + '/', { waitUntil: 'networkidle' });
await p1.waitForTimeout(900);
await p1.screenshot({ path: `${OUT}/home-1440.png`, fullPage: false });
await p1.locator('.featured').scrollIntoViewIfNeeded();
await p1.waitForTimeout(600);
await p1.locator('.featured').screenshot({ path: `${OUT}/cards-1440.png` });
await p1.close();

const p2 = await page(1440);
await p2.goto(BASE + '/product/1', { waitUntil: 'networkidle' });
await p2.waitForTimeout(900);
await p2.screenshot({ path: `${OUT}/product-1440.png`, fullPage: false });
await p2.close();

console.log(JSON.stringify({ report, errors }, null, 1));
await browser.close();
