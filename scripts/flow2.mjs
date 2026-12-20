import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://127.0.0.1:5173';
const OUT = '/downloads/pages';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();

const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));

const report = [];
const shot = async (name, full = true) => {
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
};

const check = async (label) => {
  const r = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    h: document.body.scrollHeight,
  }));
  report.push({ label, overflow: r.sw > r.cw + 1, ...r });
};

await page.goto(`${BASE}/products`, { waitUntil: 'networkidle' });
await check('products@1440');
await shot('products-1440');

await page.goto(`${BASE}/product/1`, { waitUntil: 'networkidle' });
await check('product@1440');
await shot('product-1440');

const addBtn = page.getByRole('button', { name: /أضف إلى السلة/ }).first();
if (await addBtn.count()) {
  await addBtn.click();
  await page.waitForTimeout(700);
  const dialog = page.getByRole('dialog');
  if (await dialog.count()) {
    const option = page.locator('.branch-option').first();
    if (await option.count()) {
      await option.click();
      await page.waitForTimeout(500);
    }
    await page.waitForTimeout(400);
    if (await addBtn.count()) {
      await addBtn.click();
      await page.waitForTimeout(1200);
    }
  }
}
await shot('cart-drawer-1440', false);

await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
await check('cart@1440');
await shot('cart-1440');

await page.goto(`${BASE}/categories`, { waitUntil: 'networkidle' });
await shot('categories-1440');

await page.goto(`${BASE}/categories/tablet`, { waitUntil: 'networkidle' });
await shot('category-tablet-1440');

await page.goto(`${BASE}/search?q=بانادول`, { waitUntil: 'networkidle' });
await shot('search-1440');

await page.goto(`${BASE}/offers`, { waitUntil: 'networkidle' });
await shot('offers-1440');

await page.goto(`${BASE}/about`, { waitUntil: 'networkidle' });
await shot('about-1440');

await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
await shot('login-1440');

await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
await shot('register-1440');

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${BASE}/products`, { waitUntil: 'networkidle' });
await check('products@390');
await shot('products-390');

await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
await check('cart@390');
await shot('cart-390');

console.log(JSON.stringify({ errors, report }, null, 1));
await browser.close();
