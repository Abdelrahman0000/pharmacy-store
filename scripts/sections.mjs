import { chromium } from 'playwright';

const width = Number(process.argv[2] || 1440);
const prefix = process.argv[3] || 'seg';
const sections = ['.hero', '.trust', '.categories', '.featured', '.campaign', '.delivery', '.offers', '.site-footer'];

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width, height: width > 800 ? 1000 : 844 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
await page.evaluate(async () => {
  const step = window.innerHeight * 0.8;
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(1500);

const broken = await page.evaluate(() => Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc || i.src));

let i = 0;
for (const sel of sections) {
  const el = await page.$(sel);
  if (!el) continue;
  i += 1;
  await el.screenshot({ path: `/downloads/${prefix}-${String(i).padStart(2, '0')}.png` });
}
console.log(JSON.stringify({ errors, broken, sections: i }, null, 2));
await browser.close();
