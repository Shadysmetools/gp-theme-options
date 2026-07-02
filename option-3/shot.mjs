// Screenshot all 11 Option-3 pages at 390x844 (full page) in BOTH languages.
// EN -> preview-<page>.jpg · AR (?lang=ar override in lang.js) -> preview-<page>-ar.jpg
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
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
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
const page = await ctx.newPage();

for (const [src, name] of pages) {
  for (const lang of ['en', 'ar']) {
    const url = pathToFileURL(path.join(dir, src)).href + '?lang=' + lang;
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => {
      console.warn(`networkidle timed out for ${src} (${lang}), continuing: ${e.message}`);
    });
    await page.waitForTimeout(1500); // let webfonts + hotlinked images settle
    // position:fixed bars can't be represented in a full-page capture — hide them
    await page.addStyleTag({ content: '.sticky-atc{display:none !important}' });
    const out = `preview-${name}${lang === 'ar' ? '-ar' : ''}.jpg`;
    await page.screenshot({ path: path.join(dir, out), fullPage: true, type: 'jpeg', quality: 80, animations: 'disabled' });
    console.log(`shot ${out}`);
  }
}

await browser.close();
