// Impression PDF de l'étude avec Chromium (Playwright).
// Usage : node print.cjs ENTREE.html SORTIE.pdf [paged|simple]
// Écrit sur la dernière ligne de stdout un JSON : pages_total, pages_corps, etc.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const [, , entree, sortie, mode = 'paged'] = process.argv;
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage();
  const erreurs = [];
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto('file://' + path.resolve(entree), { waitUntil: 'load', timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  const info = {};
  if (mode === 'paged') {
    const t0 = Date.now();
    let last = -1;
    for (;;) {
      const st = await page.evaluate(() => [!!window.__pagedDone, document.querySelectorAll('.pagedjs_page').length]);
      if (st[0]) break;
      if (st[1] !== last && process.env.PAGED_PROGRESS) { console.error(`paged.js : ${st[1]} pages (${Math.round((Date.now() - t0) / 1000)} s)`); last = st[1]; }
      if (Date.now() - t0 > 3600000) throw new Error('paged.js : délai dépassé');
      await new Promise((r) => setTimeout(r, 2000));
    }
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
      const ds = idx('debut-sigles'), di = idx('debut-index');
      const dt = idx('debut-table-annexe');
      const finCorps = fc || (da ? da - 1 : (dx ? dx - 1 : total));
      // pages par partie (fichier) : du titre de la partie au début de la suivante ;
      // la dernière partie du corps s'arrête à fin-corps, la dernière de l'appareil avant
      // l'index, la dernière de l'annexe à la fin du volume.
      const marques = Array.from(document.querySelectorAll('.pagedjs_pages .repere-partie[id]'))
        .map((el) => ({ id: el.id.replace(/^partie-/, ''), p: pages.indexOf(el.closest('.pagedjs_page')) + 1 }));
      const premAnnexe = marques.find((m) => m.id.startsWith('annexe'));
      const dtx = premAnnexe ? premAnnexe.p : null;
      const bornes = [fc ? fc + 1 : null, di, dt, dtx, dx, total + 1].filter((x) => x);
      const parPartie = {};
      marques.forEach((m, i) => {
        let fin = i + 1 < marques.length ? marques[i + 1].p : total + 1;
        for (const b of bornes) if (b > m.p && b < fin) fin = b;
        // une partie qui commence sur une page nouvelle : la suivante commence page fin
        parPartie[m.id] = Math.max(1, fin - m.p);
      });
      return {
        pages_total: total,
        pages_liminaires: dc ? dc - 1 : null,
        pages_sigles: ds && dc ? dc - ds : 0,
        pages_corps: dc ? finCorps - dc + 1 : null,
        pages_appareil: da ? ((dx || total + 1) - da) : 0,
        pages_index: di ? ((dx || total + 1) - di) : 0,
        pages_annexes: dx ? total - dx + 1 : 0,
        pages_table_annexe: dt && dtx ? dtx - dt : 0,
        pages_par_partie: parPartie,
        index_folios: window.__indexStats || null,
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
      headerTemplate: `<div style="${style}color:#7a1f1f;font-variant:small-caps;letter-spacing:.06em;font-size:8pt">La morale des relations conjugales devant ses objections</div>`,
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
