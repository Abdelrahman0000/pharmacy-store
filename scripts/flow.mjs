import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://127.0.0.1:5173';
const OUT = 'shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();

const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
page.on('pageerror', (error) => errors.push('PAGEERROR ' + error.message));

const overflow = async (label) => {
  const result = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  return { label, ...result, overflow: result.scrollWidth > result.clientWidth + 1 };
};

const report = [];
const shot = async (name, fullPage = true) => {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
};

await page.goto(`${BASE}/products`, { waitUntil: 'networkidle' });
report.push(await overflow('/products@1440'));
await shot('catalog-1440');

await page.goto(`${BASE}/product/1`, { waitUntil: 'networkidle' });
await shot('product-1440');

await page.getByRole('button', { name: 'أضف إلى السلة' }).first().click();
await page.waitForTimeout(600);
if (await page.getByRole('dialog', { name: 'من أي فرع تريد الطلب؟' }).count()) {
  await page.getByRole('button', { name: /فرع الجامعة/ }).click();
  await page.waitForTimeout(600);
  await page.getByRole('button', { name: 'أضف إلى السلة' }).first().click();
  await page.waitForTimeout(900);
}
await shot('cart-drawer-1440', false);
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
await shot('login-1440');

await page.fill('input[autocomplete="email"]', 'demo@pharmora.app');
await page.fill('input[autocomplete="current-password"]', 'pharmora123');
await page.getByRole('button', { name: 'دخول' }).click();
await page.waitForTimeout(1500);

await page.goto(`${BASE}/account`, { waitUntil: 'networkidle' });
await shot('account-1440');

await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
await shot('cart-1440');
report.push(await overflow('/cart@1440'));

await page.goto(`${BASE}/checkout`, { waitUntil: 'networkidle' });
await shot('checkout-1440');
report.push(await overflow('/checkout@1440'));

const confirm = page.getByRole('button', { name: 'تأكيد الطلب' });
if (await confirm.count()) {
  await confirm.click();
  await page.waitForTimeout(1800);
  await shot('confirmation-1440');
  report.push(await overflow('/order-confirmation@1440'));
}

await page.goto(`${BASE}/orders`, { waitUntil: 'networkidle' });
await shot('orders-1440');

await page.goto(`${BASE}/categories`, { waitUntil: 'networkidle' });
await shot('categories-1440');

await page.goto(`${BASE}/offers`, { waitUntil: 'networkidle' });
await shot('offers-1440');

await page.setViewportSize({ width: 390, height: 844 });
for (const path of ['/products', '/product/1', '/cart', '/checkout', '/login', '/categories']) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  report.push(await overflow(`${path}@390`));
  await shot(`m${path.replaceAll('/', '-').replace(/^-/, '')}-390`);
}

await page.setViewportSize({ width: 360, height: 800 });
for (const path of ['/', '/products', '/product/1', '/checkout']) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  report.push(await overflow(`${path}@360`));
}

console.log(JSON.stringify({ errors, report }, null, 2));
await browser.close();
