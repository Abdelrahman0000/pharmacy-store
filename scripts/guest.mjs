import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://127.0.0.1:5173/product/1', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const btn = page.getByRole('button', { name: /أضف إلى السلة/ }).first();
await btn.click();
await page.waitForTimeout(1200);
const url = page.url();
const toast = await page.locator('.toast').first().textContent().catch(() => null);
const stored = await page.evaluate(() => Object.keys(localStorage));
await page.screenshot({ path: '/downloads/pages/guest-add-1440.png', fullPage: false });
console.log(JSON.stringify({ url, toast, stored, errors }, null, 1));
await browser.close();
