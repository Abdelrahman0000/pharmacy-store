import { chromium } from 'playwright';

const BASE = 'https://pharmacy-store-sigma.vercel.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const errors = [];

const shoot = async (width, path, url, full = true) => {
  const page = await browser.newPage({ viewport: { width, height: width > 800 ? 1000 : 844 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
  const title = await page.title();
  const h1 = await page.locator('h1').first().textContent().catch(() => null);
  const cards = await page.locator('.product-card').count();
  await page.screenshot({ path, fullPage: full });
  await page.close();
  return { title, h1: (h1 || '').trim().slice(0, 40), cards };
};

const home1440 = await shoot(1440, '/downloads/live-home-1440.png', BASE + '/');
const home390 = await shoot(390, '/downloads/live-home-390.png', BASE + '/');
const cat1440 = await shoot(1440, '/downloads/live-products-1440.png', BASE + '/products');
const cart1440 = await shoot(1440, '/downloads/live-cart-1440.png', BASE + '/cart');
console.log(JSON.stringify({ home1440, home390, cat1440, cart1440, errors }, null, 1));
await browser.close();
