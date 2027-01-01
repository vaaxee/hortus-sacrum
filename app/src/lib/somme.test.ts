import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { articleDuJour, romain, voisins, type IndexSomme, type Question } from './somme.ts';

/** Somme théologique (lot 10) : structure des fichiers livrés, ordre de lecture, latin et français alignés. */
const dossier = new URL('../../../data/somme/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, dossier), 'utf8')) as T;
const index = lire<IndexSomme>('index.json');
const fichiers = readdirSync(dossier)
	.filter((f) => /^Ia-\d\d\.json$/.test(f))
	.sort();
const questions = fichiers.map((f) => lire<Question>(f));

describe('Somme : données', () => {
	it('les questions se suivent depuis la Iª q. 1, sans trou', () => {
		expect(fichiers.length).toBeGreaterThanOrEqual(2);
		questions.forEach((q, i) => {
			expect(q.question).toBe(i + 1);
			expect(q.ref).toBe(`Iª q. ${i + 1}`);
			expect(q.partie).toBe('Ia');
		});
	});

	it("l'index donne tous les articles, dans l'ordre, et rien d'autre", () => {
		const attendus = questions.flatMap((q, i) => q.articles.map((a) => ({ ref: a.ref, fichier: fichiers[i] })));
		expect(index.articles.map(({ ref, fichier }) => ({ ref, fichier }))).toEqual(attendus);
		index.articles.forEach((e, i) => {
			expect(e.ref).toBe(`Iª q. ${e.question} a. ${e.article}`);
			const prec = index.articles[i - 1];
			if (prec)
				expect(e.question === prec.question ? e.article === prec.article + 1 : e.question === prec.question + 1 && e.article === 1).toBe(
					true
				);
			else expect([e.question, e.article]).toEqual([1, 1]);
		});
	});

	it('latin et français alignés, aucune partie vide', () => {
		for (const q of questions) {
			expect(q.titre.la && q.titre.fr && q.prooemium.la && q.prooemium.fr).toBeTruthy();
			for (const a of q.articles) {
				expect(a.titre.la && a.titre.fr, a.ref).toBeTruthy();
				expect(a.objections.length, a.ref).toBeGreaterThan(0);
				// Iª q. 10 a. 1 n'a pas de « Sed contra » dans la léonine : les deux langues sont vides, et la note le dit
				if (!a.sed_contra.la && !a.sed_contra.fr) expect(a.notes?.join(' '), a.ref).toMatch(/n’a pas de « Sed contra »/);
				// Iª q. 29 a. 1 : Lachat en traduit un que la léonine n'a pas
				if (!a.sed_contra.la && a.sed_contra.fr) expect(a.notes?.join(' '), a.ref).toMatch(/léonine n’a pas de « Sed contra »/);
				for (const p of [...a.objections, ...(a.sed_contra.la ? [a.sed_contra] : []), a.respondeo, ...a.reponses]) {
					expect(p.la.trim(), a.ref).not.toBe('');
					// Lachat omet parfois le « Sed contra » (Iª q. 1 a. 5) : le manque est dit dans les notes de l'article
					if (p === a.sed_contra && !p.fr) expect(a.notes?.join(' '), a.ref).toMatch(/Sed contra/);
					// Iª q. 33 a. 3 : Lachat ne traduit pas la dernière réponse
					else if (!p.fr && a.reponses.includes(p))
						expect(a.notes, a.ref).toContain(
							`La réponse ${a.reponses.indexOf(p) + 1} n’est pas traduite dans l’édition de Lachat : le latin est donné seul.`
						);
					else expect(p.fr.trim(), a.ref).not.toBe('');
				}
				// objections numérotées comme dans Lachat : « Il paroît … 1° », puis « 2° », « 3° »… ; quand Lachat
				// n'imprime pas le numéro (Iª q. 6 a. 1, obj. 2) ou en imprime un faux (Iª q. 10 a. 2, « 5° » pour « 3° »),
				// le fait est dit dans les notes de l'article
				a.objections.slice(1).forEach((o, k) => {
					const note = a.notes?.find((n) => n.includes(`l’objection ${k + 2} `));
					if (note?.includes('n’imprime pas')) expect(o.fr, a.ref).not.toMatch(/^\d/);
					else if (note) expect(o.fr, a.ref).toMatch(/^\d+° /);
					else expect(o.fr, a.ref).toMatch(new RegExp(`^${k + 2}(°|\\. )`));
				});
				expect(a.objections[0].fr, a.ref).toMatch(/^Il paro[iî]t/);
				if (a.sed_contra.fr)
					expect(a.sed_contra.fr, a.ref).toMatch(
						a.notes?.some((n) => n.includes('numérote les raisons')) ? /^\d° / : /^(Mais,?|D’une autre part,) /
					);
				expect(a.reponses[0].fr, a.ref).toMatch(
					/^(Je réponds? aux |Je réponds arguments |Ces observations|Restent quelques appropriations|Ces réflexions (donnent|renferment) la réponse)/
				);
				expect(a.objections.length, a.ref).toBe(a.objections.filter((o) => o.la).length);
				expect(a.pages.fr[0]).toBeLessThanOrEqual(a.pages.fr[1]);
			}
		}
	});

	it('aucune marque de relecture ou de vote restée dans le texte', () => {
		for (const q of questions) {
			const t = JSON.stringify([q.titre, q.prooemium, q.articles]);
			expect(t).not.toMatch(/[⟦⟧⁞¶§]/);
			expect(t).not.toMatch(/\(Conclusion/);
			// trait d'union gardé à la coupure de fin de ligne
			expect(t).not.toMatch(/nonseulement|toute?puissan/i);
		}
	});

	it('depuis la q. 14 : chaque paragraphe est mot pour mot celui des pages transcrites', () => {
		const pages = new URL('../../../engine/somme/texte/', import.meta.url);
		// tout sauf les espaces, les traits d'union (coupures de fin de ligne) et les appels de notes « (1) »
		const nu = (s: string) => s.replace(/\(\d\)|[\s\-¶§¤]/g, '').replaceAll('’', "'");
		for (const q of questions.filter((x) => x.question >= 14)) {
			const [p0, p1] = q.source.pages_fr;
			// tome II depuis la q. 27 : pages dans texte/t2/, page imprimée = page du scan moins 9 (tome I : moins 3)
			const [decalage, tome] = q.question >= 27 ? [9, 't2/'] : [3, ''];
			let livre = '';
			for (let n = p0 + decalage; n <= p1 + decalage; n++) livre += readFileSync(new URL(`${tome}${n}.txt`, pages), 'utf8');
			livre = nu(livre);
			for (const a of q.articles)
				for (const p of [a.titre, ...a.objections, a.sed_contra, a.respondeo, ...a.reponses])
					for (const alinea of p.fr.split('\n\n')) expect(livre.includes(nu(alinea)), `${a.ref} : ${alinea.slice(0, 60)}`).toBe(true);
		}
	});

	it('chaque question porte sa source et sa révision', () => {
		for (const q of questions) {
			expect(q.source.fr.url).toMatch(/^https:\/\/archive\.org\//);
			expect(q.source.la.url).toMatch(/^https:\/\/archive\.org\//);
			expect(q.source.fr.edition).toMatch(/Vivès/);
			expect(q.revision).toBeGreaterThanOrEqual(1);
		}
	});

	it("les titres d'article sont les questions posées", () => {
		// l'intitulé « ARTICLE II. » n'est pas gardé : le titre français est la question posée
		for (const q of questions) for (const a of q.articles) expect(a.titre.fr, a.ref).not.toMatch(/^ARTICLE/);
	});
});

describe('Somme : article du jour', () => {
	const ix: IndexSomme = {
		note: '',
		articles: [
			{ ref: 'Iª q. 1 a. 1', fichier: 'Ia-01.json', question: 1, article: 1 },
			{ ref: 'Iª q. 1 a. 2', fichier: 'Ia-01.json', question: 1, article: 2 },
			{ ref: 'Iª q. 2 a. 1', fichier: 'Ia-02.json', question: 2, article: 1 }
		]
	};
	it('sans marque-page : le premier article', () => {
		expect(articleDuJour(ix, undefined, '2026-11-22')).toEqual({ entree: ix.articles[0], fin: false });
	});
	it('lu un autre jour : le suivant ; lu ce jour : le même', () => {
		expect(articleDuJour(ix, { ref: 'Iª q. 1 a. 2', date: '2026-11-21' }, '2026-11-22').entree.ref).toBe('Iª q. 2 a. 1');
		expect(articleDuJour(ix, { ref: 'Iª q. 1 a. 2', date: '2026-11-22' }, '2026-11-22').entree.ref).toBe('Iª q. 1 a. 2');
	});
	it('tout est lu : le dernier, avec « fin »', () => {
		expect(articleDuJour(ix, { ref: 'Iª q. 2 a. 1', date: '2026-11-01' }, '2026-11-22')).toEqual({ entree: ix.articles[2], fin: true });
	});
	it('marque-page inconnu (données changées) : on reprend au début', () => {
		expect(articleDuJour(ix, { ref: 'IIª q. 9 a. 9', date: '2026-11-01' }, '2026-11-22').entree.ref).toBe('Iª q. 1 a. 1');
	});
	it('numéros romains', () => {
		expect([1, 4, 9, 14, 16, 19, 23, 40, 43].map(romain)).toEqual(['I', 'IV', 'IX', 'XIV', 'XVI', 'XIX', 'XXIII', 'XL', 'XLIII']);
	});
	it('voisins', () => {
		expect(voisins(ix, 'Iª q. 1 a. 2')).toEqual({ avant: ix.articles[0], apres: ix.articles[2] });
		expect(voisins(ix, 'Iª q. 1 a. 1').avant).toBeUndefined();
	});
	it('les données livrées commencent par Iª q. 1 a. 1', () => {
		expect(articleDuJour(index, undefined, '2026-11-22').entree.ref).toBe('Iª q. 1 a. 1');
	});
});
