import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = 'https://pharmacy-store-sigma.vercel.app';
const OUT = '/downloads/live2';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const errors = [];
const report = [];

const open = async (width) => {
  const p = await browser.newPage({ viewport: { width, height: width > 800 ? 900 : 844 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => errors.push(width + ': ' + e.message));
  return p;
};

for (const width of [1440, 1024, 768, 390]) {
  const p = await open(width);
  await p.goto(BASE + '/products', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  const cards = await p.locator('.product-card').count();
  report.push({ width, overflow, cards });
  await p.screenshot({ path: `${OUT}/products-${width}.png`, fullPage: false });
  if (width === 390) {
    await p.getByRole('button', { name: /التصفية/ }).click();
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/filters-390.png`, fullPage: false });
  }
  await p.close();
}

const p1 = await open(1440);
await p1.goto(BASE + '/', { waitUntil: 'networkidle' });
await p1.waitForTimeout(1200);
await p1.screenshot({ path: `${OUT}/home-1440.png`, fullPage: false });
await p1.close();

const p2 = await open(1440);
await p2.goto(BASE + '/product/1', { waitUntil: 'networkidle' });
await p2.waitForTimeout(1200);
await p2.screenshot({ path: `${OUT}/product-1440.png`, fullPage: false });
await p2.close();

const p3 = await open(390);
await p3.goto(BASE + '/', { waitUntil: 'networkidle' });
await p3.waitForTimeout(1200);
await p3.screenshot({ path: `${OUT}/home-390.png`, fullPage: false });
await p3.close();

console.log(JSON.stringify({ report, errors }, null, 1));
await browser.close();
