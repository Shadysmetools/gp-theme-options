// Screenshot the Option 1 mockups at 390x844 (mobile-first check) — ALL 11 pages, EN + AR.
// AR shots use the i18n.js ?lang=ar URL override (policy §2); EN shots force ?lang=en so a
// stale localStorage value can never leak into the capture.
import { chromium } from 'playwright';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const pages = [
  ['index.html', 'home'],
  ['shop.html', 'shop'],
  ['line-normelan.html', 'line-normelan'],
  ['line-greensecret.html', 'line-greensecret'],
  ['line-inskin.html', 'line-inskin'],
  ['professional.html', 'professional'],
  ['about.html', 'about'],
  ['contact.html', 'contact'],
  ['cart.html', 'cart'],
  ['checkout.html', 'checkout'],
  ['product.html', 'product'],
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();

for (const [src, name] of pages) {
  for (const lang of ['en', 'ar']) {
    const url = pathToFileURL(path.join(dir, src)).href + '?lang=' + lang;
    const out = lang === 'ar' ? `preview-${name}-ar.jpg` : `preview-${name}.jpg`;
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(1400); // webfonts (incl. Arabic) + hotlinked images
    // hide the fixed sticky bar during fullPage capture (it would paint mid-stitch)
    await page.addStyleTag({ content: '.stickybar{display:none!important}' });
    await page.screenshot({ path: path.join(dir, out), fullPage: true, type: 'jpeg', quality: 78 });
    console.log('shot', out);
  }
}

await browser.close();
