// Gestionnaire paged.js : folios des index.
// Chaque <span class="ix-p" data-refs="ix1 ix2 …"> reçoit, au moment où la mise en page
// atteint la page qui le contient, la liste des folios des ancres <span class="ix" id="…">
// (dédoublonnée, triée, suites de trois pages et plus compactées en « 12-14 »).
// Les ancres sont toutes dans le corps, composé avant l'appareil qui porte les index :
// leurs pages sont alors définitives. Le folio est calculé comme le compteur CSS « page » :
// les pages nommées « titre » et « liminaire » ne l'incrémentent pas (style.css).
(function () {
  if (!window.Paged) return;
  const SANS_FOLIO = ['pagedjs_titre_page', 'pagedjs_liminaire_page'];

  class FoliosIndex extends Paged.Handler {
    constructor(chunker, polisher, caller) {
      super(chunker, polisher, caller);
      this.source = null;
      this.folios = null;      // id d'ancre -> folio
      this.restants = -1;
    }

    afterParsed(parsed) {
      this.source = parsed;
      this.restants = parsed.querySelectorAll('.ix-p[data-refs]').length;
      window.__indexStats = { entrees: this.restants, ancres_introuvables: 0 };
    }

    calculer() {
      const pages = Array.from(document.querySelectorAll('.pagedjs_page'));
      const folioDePage = new Map();
      let f = 0;
      for (const p of pages) {
        if (!SANS_FOLIO.some((c) => p.classList.contains(c))) f += 1;
        folioDePage.set(p, f);
      }
      this.folios = new Map();
      for (const a of document.querySelectorAll('.pagedjs_pages span.ix[id]')) {
        if (this.folios.has(a.id)) continue;
        const p = a.closest('.pagedjs_page');
        if (p) this.folios.set(a.id, folioDePage.get(p));
      }
      window.__indexStats.ancres_placees = this.folios.size;
    }

    beforePageLayout() {
      if (!this.source || this.restants === 0) return;
      // on attend que le corps soit entièrement composé
      if (!document.querySelector('.pagedjs_pages #debut-appareil, .pagedjs_pages #debut-index')) return;
      const enAttente = this.source.querySelectorAll('.ix-p[data-refs]:not([data-fait])');
      if (!enAttente.length) { this.restants = 0; return; }
      if (!this.folios) this.calculer();
      for (const el of enAttente) {
        const fs = new Set();
        for (const id of el.dataset.refs.split(/\s+/)) {
          const v = this.folios.get(id);
          if (v === undefined) window.__indexStats.ancres_introuvables += 1;
          else fs.add(v);
        }
        el.textContent = compacter(Array.from(fs).sort((a, b) => a - b));
        el.setAttribute('data-fait', '1');
      }
      this.restants = 0;
    }
  }

  function compacter(ns) {
    const out = [];
    for (let i = 0; i < ns.length;) {
      let j = i;
      while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
      if (j - i >= 2) out.push(ns[i] + '-' + ns[j]);
      else for (let k = i; k <= j; k++) out.push(String(ns[k]));
      i = j + 1;
    }
    return out.join(', ');
  }

  Paged.registerHandlers(FoliosIndex);
})();
