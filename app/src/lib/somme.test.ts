import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { articleDuJour, romain, voisins, type IndexSomme, type Question } from './somme.ts';

/** Somme théologique (lot 10) : structure des fichiers livrés, ordre de lecture, latin et français alignés. */
const dossier = new URL('../../../data/somme/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, dossier), 'utf8')) as T;
const index = lire<IndexSomme>('index.json');
const numero = (f: string) => +f.match(/(\d+)\.json$/)![1];
/** Les parties dans l'ordre du livre : nom, forme des références. */
const PARTIES = [
	['Ia', 'Iª'],
	['Ia-IIae', 'Iª-IIæ']
] as const;
const fichiersDe = (partie: string) =>
	readdirSync(dossier)
		.filter((f) => new RegExp(`^${partie}-\\d{2,3}\\.json$`).test(f))
		.sort((a, b) => numero(a) - numero(b));
const fichiers = PARTIES.flatMap(([p]) => fichiersDe(p));
const questions = fichiers.map((f) => lire<Question>(f));
/** Clé d'une question dans les tableaux (engine/somme/parties.py) : « 12 », « Ia-IIae 1 ». */
const cle = (q: { partie?: string; question: number }) => (q.partie && q.partie !== 'Ia' ? `${q.partie} ${q.question}` : `${q.question}`);
const entiere = (q: Question) => q.partie !== 'Ia' || q.question >= 14;
/** Tome de l'édition de 1880 où la question commence. */
const tomeDe = (q: Question) => (q.partie !== 'Ia' || q.question >= 106 ? 4 : q.question >= 65 ? 3 : q.question >= 27 ? 2 : 1);

/** Fautes d'impression de 1880 corrigées d'après l'exemplaire de 1855 (engine/somme/coquilles_1855.tsv). */
const coquilles = readFileSync(new URL('../../../engine/somme/coquilles_1855.tsv', import.meta.url), 'utf8')
	.split('\n')
	.filter((l) => l && !l.startsWith('#'))
	.map((l) => {
		const [tome, page, question, f1880, f1855] = l.split('\t');
		return { tome: +tome, page: +page, question, f1880, f1855 };
	});
/** « ^ » : début d'alinéa ; « $ » : fin d'alinéa. */
const motif = (f: string) =>
	new RegExp(
		(f.startsWith('^') ? '(?<=^|\\n\\n)' : '') +
			nuForme(f).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
			(f.endsWith('$') ? '(?=\\n\\n|$)' : ''),
		'g'
	);
const nuForme = (f: string) => f.replace(/^\^|\$$/g, '');
/** Tous les textes français d'une question, dans l'ordre du livre. */
const francais = (q: Question) => [
	q.titre.fr,
	q.prooemium.fr,
	...q.articles.flatMap((a) => [a.titre, ...a.objections, a.sed_contra, a.respondeo, ...a.reponses].map((p) => p.fr))
];
/** Le texte tel que 1880 l'imprime : les corrections défaites. */
const comme1880 = (q: string, t: string) =>
	coquilles.filter((c) => c.question === q).reduce((x, c) => x.replace(motif(c.f1855), () => nuForme(c.f1880)), t);

describe('Somme : données', () => {
	it('dans chaque partie, les questions se suivent depuis la q. 1, sans trou ; la première en a 119', () => {
		for (const [partie, ref] of PARTIES)
			fichiersDe(partie)
				.map((f) => lire<Question>(f))
				.forEach((q, i) => {
					expect(q.question).toBe(i + 1);
					expect(q.ref).toBe(`${ref} q. ${i + 1}`);
					expect(q.partie).toBe(partie);
				});
		expect(fichiersDe('Ia')).toHaveLength(119);
		expect(readdirSync(dossier).sort()).toEqual([...fichiers, 'index.json'].sort());
	});

	it('la deuxième partie vient après : rien ne change dans la première', () => {
		const suite = index.articles.findIndex((e) => e.partie);
		expect(suite).toBe(584);
		expect(index.articles.slice(suite).every((e) => e.partie === 'Ia-IIae')).toBe(true);
		const [fin, debut] = [index.articles[suite - 1], index.articles[suite]];
		expect([fin.ref, debut.ref]).toEqual(['Iª q. 119 a. 2', 'Iª-IIæ q. 1 a. 1']);
		// qui avait tout lu reprend à la suite
		expect(articleDuJour(index, { ref: fin.ref, date: '2027-01-02' }, '2027-01-03')).toEqual({ entree: debut, fin: false });
		expect(voisins(index, debut.ref).avant).toBe(fin);
		const avecPrologue = questions.filter((q) => q.prologue_partie);
		expect(avecPrologue.map((q) => q.ref)).toEqual(['Iª q. 1', 'Iª-IIæ q. 1']);
		expect(avecPrologue[0].prologue_partie!.texte.la).toMatch(/^Quia Catholicae veritatis doctor/);
		expect(avecPrologue[1].prologue_partie!.texte.la).toMatch(/^Quia, sicut Damascenus dicit/);
	});

	it("l'index donne tous les articles, dans l'ordre, et rien d'autre", () => {
		const attendus = questions.flatMap((q, i) => q.articles.map((a) => ({ ref: a.ref, fichier: fichiers[i] })));
		expect(index.articles.map(({ ref, fichier }) => ({ ref, fichier }))).toEqual(attendus);
		index.articles.forEach((e, i) => {
			expect(e.ref).toBe(`${PARTIES.find(([p]) => p === (e.partie ?? 'Ia'))![1]} q. ${e.question} a. ${e.article}`);
			const prec = index.articles[i - 1];
			if (prec && prec.partie === e.partie)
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
				// Iª q. 119 a. 2 : Lachat le laisse en latin et dit pourquoi ; seul cas, rien n'est traduit à sa place
				if (a.ref === 'Iª q. 119 a. 2') {
					for (const p of [...a.objections, a.sed_contra, a.respondeo, ...a.reponses]) expect([!!p.la, p.fr]).toEqual([true, '']);
					expect(a.notes?.join(' ')).toMatch(
						/^Lachat n’a pas traduit cet article : .* « \(Nous n’avons jugé ni utile ni convenable de traduire/
					);
					continue;
				}
				// Iª q. 10 a. 1 n'a pas de « Sed contra » dans la léonine : les deux langues sont vides, et la note le dit
				if (!a.sed_contra.la && !a.sed_contra.fr) expect(a.notes?.join(' '), a.ref).toMatch(/n’a pas de « Sed contra »/);
				// Iª q. 29 a. 1 : Lachat en traduit un que la léonine n'a pas
				if (!a.sed_contra.la && a.sed_contra.fr) expect(a.notes?.join(' '), a.ref).toMatch(/léonine n’a pas de « Sed contra »/);
				// Iª q. 74 a. 3 : ni la léonine ni Lachat n'ont de corps d'article, et la note le dit
				const corps = !!(a.respondeo.la || a.respondeo.fr);
				if (!corps) expect(a.notes?.join(' '), a.ref).toMatch(/n’a pas de corps/);
				// Iª q. 91 a. 4 : Lachat met une phrase là où la léonine passe tout de suite aux réponses
				if (!a.respondeo.la && a.respondeo.fr) expect(a.notes?.join(' '), a.ref).toMatch(/léonine n’a pas de corps/);
				for (const p of [
					...a.objections,
					...(a.sed_contra.la ? [a.sed_contra] : []),
					...(a.respondeo.la ? [a.respondeo] : []),
					...a.reponses
				]) {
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
				expect(a.objections[0].fr, a.ref).toMatch(/^Il (par[oa][iî]t|semble) /);
				if (a.sed_contra.fr)
					expect(a.sed_contra.fr, a.ref).toMatch(
						a.notes?.some((n) => n.includes('numérote les raisons'))
							? /^\d° /
							: /^(Mais,?|D’une autre part,|A tout cela nous opposons|Saint Augustin,? (prouve )?au contraire,?) /
					);
				expect(a.reponses[0].fr, a.ref).toMatch(
					/^(Je r[ée]ponds? aux |Il est facile maintenant de répondre aux objections|On peut répondre aux arguments de deux manières|Ces principes renferment la réponse aux objections|Je réponds arguments |Ces observations|Restent quelques appropriations|De là résulte (clairement )?la réponse |Et de là résulte clairement la réponse |La réponse aux objections est renfermée |De ce que nous (avons dit|venons de dire) résulte clairement la réponse |Ainsi s’évanouissent les difficultés |Ce que nous avons dit renferme clairement la réponse |La réponse au premier argument ressort évidemment |A ces arguments, je réponds : |1° Le jour même |Par cette démonstration se trouvent résolues |Ces réflexions (donnent|renferment) la réponse)/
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
		for (const q of questions.filter(entiere)) {
			const [p0, p1] = q.source.pages_fr;
			// tome II depuis la q. 27, III depuis la q. 65, IV depuis la q. 106 : pages dans texte/t2/, t3/ et t4/, page imprimée = page du scan moins 9 (tome I : moins 3)
			const t = tomeDe(q);
			const [decalage, tome] = t > 1 ? [9, `t${t}/`] : [3, ''];
			let livre = '';
			for (let n = p0 + decalage; n <= p1 + decalage; n++) livre += readFileSync(new URL(`${tome}${n}.txt`, pages), 'utf8');
			livre = nu(livre);
			for (const a of q.articles)
				for (const p of [a.titre, ...a.objections, a.sed_contra, a.respondeo, ...a.reponses])
					for (const alinea of comme1880(cle(q), p.fr).split('\n\n'))
						expect(livre.includes(nu(alinea)), `${a.ref} : ${alinea.slice(0, 60)}`).toBe(true);
		}
		// prologue de la Somme (t. I, scan 4 et 5), prologue de la Iª-IIæ (t. IV, scan 206)
		for (const [ref, feuilles] of [
			['Iª q. 1', ['4.txt', '5.txt']],
			['Iª-IIæ q. 1', ['t4/206.txt']]
		] as const) {
			const q = questions.find((x) => x.ref === ref)!;
			const livre = feuilles.map((f) => readFileSync(new URL(f, pages), 'utf8')).join('');
			expect(nu(livre).endsWith(nu(`PROLOGUE.${comme1880(cle(q), q.prologue_partie!.texte.fr)}`)), ref).toBe(true);
		}
	});

	it("fautes d'impression : chaque correction est faite une fois, à sa page, et la forme de 1880 n'est plus dans le texte", () => {
		expect(coquilles).toHaveLength(331);
		for (const c of coquilles) {
			const q = questions.find((x) => cle(x) === c.question)!;
			const ou = `t. ${c.tome}, p. ${c.page} : ${c.f1880}`;
			const combien = (f: string) =>
				[q.prologue_partie?.texte.fr ?? '', ...francais(q)].reduce((n, t) => n + [...t.matchAll(motif(f))].length, 0);
			expect(c.f1880, ou).not.toBe(c.f1855);
			expect([combien(c.f1880), combien(c.f1855)], ou).toEqual([0, 1]);
			const [p0, p1] = q.source.pages_fr;
			const imprimee = c.page - (c.tome >= 2 ? 9 : 3);
			expect(c.tome, ou).toBe(tomeDe(q));
			expect(imprimee >= (q.prologue_partie?.page_fr ?? p0) && imprimee <= p1, ou).toBe(true);
			// corrigées après leur première livraison ; depuis la q. 44, la question arrive déjà corrigée
			if (q.partie === 'Ia' && q.question <= 43) expect(q.revision, ou).toBeGreaterThanOrEqual(2);
			expect(q.source.fr.relecture, ou).toContain('coquilles_1855.tsv');
		}
	});

	it("rien d'autre n'a bougé : corrections défaites, les q. 1 à 13 sont celles d'avant", () => {
		// depuis la q. 14, c'est l'essai « mot pour mot celui des pages transcrites » qui le garde
		const empreintes = [
			'7ec81ab5c2cac43d',
			'e2ee1e7d53c3117a',
			'f7f8eab4e951ea00',
			'779d6dc36410f0fb',
			'fe2d25eeff2a333b',
			'dad2797a033be857',
			'6c7e1aaa4ecfa92c',
			'420bd56e688ff73a',
			'10b21aff750ff063',
			'c7e4078cccd808b0',
			'f9feee1b6b89ce7c',
			'bdec14f89a86e076', // « quel-ques-uns » recollé en « quelques-uns » le 2 janv. 2027
			'021c0deba8c2bc8a'
		];
		empreintes.forEach((e, i) => {
			const t = comme1880(`${i + 1}`, francais(questions[i]).join('\n\n'));
			expect(createHash('sha256').update(t).digest('hex').slice(0, 16), `q. ${i + 1}`).toBe(e);
		});
	});

	// fautes du livre qui changent le sens : « garder, avec une note » (utilisateur, 2 janv. 2027)
	const parties = (q: Question) => [
		q.titre,
		q.prooemium,
		...q.articles.flatMap((a) => [a.titre, ...a.objections, a.sed_contra, a.respondeo, ...a.reponses])
	];

	it('notes sur le latin : mots du livre et du latin cités tels quels, sens donné par le tableau de l’audit', () => {
		const audit = readFileSync(new URL('../../../docs/audits/SOMME_FRANCAIS_LATIN_2027-01-02.md', import.meta.url), 'utf8')
			.split('\n')
			.filter((l) => /^\| (Iª-IIæ )?q\. /.test(l))
			.map((l) => l.slice(2, -2).split(' | '))
			.map((c) => {
				const [, seconde, n] = c[0].match(/^(Iª-IIæ )?q\. (\d+)/)!;
				return `${seconde ? 'Ia-IIae ' : ''}${n} ${c[3].replaceAll("'", '’')}`;
			});
		const posees = questions.flatMap((q) =>
			parties(q).flatMap((p) =>
				(p.notes_latin ?? []).map((n) => {
					expect(p.fr.split(n.livre).length, `${q.ref} : ${n.livre}`).toBe(2);
					expect(p.la.replaceAll('*', '').split(n.latin).length, `${q.ref} : ${n.latin}`).toBe(2);
					return `${cle(q)} ${n.sens}`;
				})
			)
		);
		// chaque ligne du tableau a sa note, et aucune note n'est hors du tableau
		expect([...new Set(posees)].sort()).toEqual([...new Set(audit)].sort());
	});

	it('notes sur le latin : le texte imprimé n’a pas bougé (empreintes prises avant les notes)', () => {
		const avant: Record<string, string> = {
			51: '208421ba23c398a4',
			53: '0d796bf8243b831f',
			58: '83636ba5eb08ecce',
			61: 'b9d11622e873d4eb',
			64: 'b5f239bb058218b7',
			65: '5d0e6ce9947b8f66',
			66: 'f94548115c53c0ec',
			67: '89573f03eea54dfa',
			70: '0b24347c56f0d170',
			71: 'f3da2fc2e2e6150e',
			73: 'fca94f3e593ca7ae',
			76: '919cc38bff79bbc4',
			77: '5a756476183b1461',
			78: '8258c399bb013a15',
			79: 'a10127d9526512c0',
			80: '76d36f800e71df44',
			82: 'c5d1bf80fb97bc4b',
			84: 'fd4df0ad442a9f81',
			85: '6f86c283efde1bd9',
			86: '11b0364e64000616',
			87: 'ed559846c5d388ac',
			88: 'd6cab032a6acc533',
			89: '83b9eed451fe6a68',
			90: '80079178c9a554bb',
			91: '96b116c3b2a0e6c6',
			92: 'd5ed5250a4e107d4',
			93: '4f18d5c505e13599',
			94: '8c5e6cff87d2fc2b',
			95: '1ab18e73ab5cd866',
			96: '47cce0e5686d098b',
			97: 'dbfbdd4b028a5094',
			98: '87b757e5cf028350',
			101: '3542ad7018cbb15e',
			103: 'c121d00b481d4e51',
			104: '8a982cd0e2d95c03',
			105: '2301152d59734956',
			106: 'a064aa05c1391973',
			107: '32d91aad2c71543d',
			108: '72702d0b6b3b3ae8',
			109: 'ea84c4efffe01ebc',
			110: '00678ce5251bee0c',
			111: 'a447a35a25b20762',
			112: 'e629c2759578ac7a',
			113: '0fea5c2cd37935dc',
			114: 'd0d016b7e4e78d20',
			115: 'f458b459cea87aa4',
			116: '0ff4d5c77d68b295',
			117: 'fc00941dfe411f9c',
			118: 'd8ed7db43dc5e4b6',
			119: '1972a883d1ff4e63',
			'Ia-IIae 1': '6933b536c519d6d1',
			'Ia-IIae 2': '98c7d4857bbfaa41',
			'Ia-IIae 3': '4de6b3dc046b0ae0',
			'Ia-IIae 4': '160bed8c9b9c11d4',
			'Ia-IIae 5': 'a9da48eda9afd30a',
			'Ia-IIae 6': '4c4a0612e944f55d',
			'Ia-IIae 7': '89d7ed03d3fed492',
			'Ia-IIae 8': '10ac45b0300d4ae6',
			'Ia-IIae 9': '1337484aa68c2a74',
			'Ia-IIae 10': '2230d3052d7970dd',
			'Ia-IIae 11': '0ad8a66df062f645',
			'Ia-IIae 12': 'd2332ebd85571390',
			'Ia-IIae 13': '232c131645da961e',
			'Ia-IIae 14': '56e027600ddcb141',
			'Ia-IIae 15': 'ff0240529b13fc8b',
			'Ia-IIae 16': 'ef1eef2fe22ffb62',
			'Ia-IIae 17': 'ec0682c3c68a626e'
		};
		for (const q of questions.filter((x) => parties(x).some((p) => p.notes_latin))) {
			const t = parties(q)
				.map((p) => `${p.fr}\n\n${p.la}`)
				.join('\n\n');
			expect(createHash('sha256').update(t).digest('hex').slice(0, 16), q.ref).toBe(avant[cle(q)]);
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
