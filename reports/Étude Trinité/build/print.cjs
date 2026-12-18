// Impression PDF de l'étude avec Chromium (Playwright).
// Usage : node print.cjs ENTREE.html SORTIE.pdf [paged|simple]
// Écrit sur la dernière ligne de stdout un JSON : pages_total, pages_corps, etc.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const [, , entree, sortie, mode = 'paged'] = process.argv;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const erreurs = [];
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto('file://' + path.resolve(entree), { waitUntil: 'load', timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  const info = {};
  if (mode === 'paged') {
    await page.waitForFunction(() => window.__pagedDone, null, { timeout: 900000, polling: 1000 });
    Object.assign(info, await page.evaluate(() => {
      const pages = Array.from(document.querySelectorAll('.pagedjs_page'));
      const idx = (id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const p = el.closest('.pagedjs_page');
        return p ? pages.indexOf(p) + 1 : null;
      };
      const total = pages.length;
      const dc = idx('debut-corps'), fc = idx('fin-corps');
      const da = idx('debut-appareil'), dx = idx('debut-annexes');
      const finCorps = fc || (da ? da - 1 : (dx ? dx - 1 : total));
      return {
        pages_total: total,
        pages_liminaires: dc ? dc - 1 : null,
        pages_corps: dc ? finCorps - dc + 1 : null,
        pages_appareil: da ? ((dx || total + 1) - da) : 0,
        pages_annexes: dx ? total - dx + 1 : 0,
        notes_debordantes: document.querySelectorAll('.pagedjs_footnote_area .footnote').length,
      };
    }));
    await page.pdf({ path: sortie, preferCSSPageSize: true, printBackground: true, timeout: 0 });
  } else {
    const style = 'font-family:"EB Garamond",serif;font-size:9pt;width:100%;text-align:center;color:#1c1a17;';
    await page.pdf({
      path: sortie, format: 'A4', printBackground: true, timeout: 0,
      margin: { top: '24mm', bottom: '26mm', left: '25mm', right: '25mm' },
      displayHeaderFooter: true,
      headerTemplate: `<div style="${style}color:#7a1f1f;font-variant:small-caps;letter-spacing:.06em;font-size:8pt">Le mystère de la Sainte Trinité devant ses objections</div>`,
      footerTemplate: `<div style="${style}"><span class="pageNumber"></span></div>`,
    });
    const buf = fs.readFileSync(sortie);
    const n = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    info.pages_total = n;
  }
  info.erreurs_console = erreurs.slice(0, 10);
  await browser.close();
  console.log(JSON.stringify(info));
})().catch((e) => { console.error(e); process.exit(1); });
