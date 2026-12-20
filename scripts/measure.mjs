import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const info = await page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return { sel, top: Math.round(r.top + window.scrollY), h: Math.round(r.height), w: Math.round(r.width), display: cs.display, minH: cs.minHeight, pos: cs.position };
  };
  return ['.hero', '.hero__grid', '.hero__visual', '.hero__image', '.hero__card', '.hero__copy', '.hero__actions'].map(pick);
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
