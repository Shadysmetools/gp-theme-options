// DEEP GREEN HOUSE — preview shots: 11 pages x EN + AR at 390px (mobile-first review size).
// AR mode via the i18n.js ?lang=ar URL override (html[lang=ar][dir=rtl], full string swap).
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const pages = [
  { file: 'index.html', name: 'home' },
  { file: 'shop.html', name: 'shop' },
  { file: 'line-normelan.html', name: 'line-normelan' },
  { file: 'line-greensecret.html', name: 'line-greensecret' },
  { file: 'line-inskin.html', name: 'line-inskin' },
  { file: 'professional.html', name: 'professional' },
  { file: 'about.html', name: 'about' },
  { file: 'contact.html', name: 'contact' },
  { file: 'cart.html', name: 'cart' },
  { file: 'checkout.html', name: 'checkout' },
  { file: 'product.html', name: 'product' },
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

for (const p of pages) {
  for (const lang of ['en', 'ar']) {
    const url = pathToFileURL(path.join(dir, p.file)).href + '?lang=' + lang;
    await page.goto(url, { waitUntil: 'networkidle' });
    // walk the page so lazy images load, then return to top
    await page.evaluate(() => new Promise((r) => {
      let y = 0;
      const i = setInterval(() => {
        y += 800; scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(i); scrollTo(0, 0); r(); }
      }, 60);
    }));
    await page.waitForTimeout(1500); // fonts (incl. Arabic webfont) + hotlinked images
    // fixed elements paint mid-stitch in fullPage shots — hide for capture only
    await page.addStyleTag({ content: '.sticky-atc{display:none!important}' });
    const out = 'preview-' + p.name + (lang === 'ar' ? '-ar' : '') + '.jpg';
    await page.screenshot({ path: path.join(dir, out), fullPage: true, type: 'jpeg', quality: 70 });
    console.log('shot', out);
  }
}

await browser.close();
