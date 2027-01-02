/**
 * Propre de France dans l'app, sur toutes les dates où il change un office (données réelles). Les dates et les rangs
 * eux-mêmes sont prouvés par engine/tests/test_propre_france.py, un test par fête avec sa source.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { anneeLiturgique, dansLAnnee, RANG, type Jour } from './calendrier.ts';
import { breviaireDuJour, horsDuBreviaire, oraisonDuJour } from './office/breviaire.ts';
import { journee } from './programme/journee.ts';
import { avecLeFrancais, type MemoireDeFrance, type OfficeDeFrance } from './office/breviaire-france.ts';
import { traduits, type HeureFr } from './office/hugueny-fr.ts';
import { oraisonEnFrancais, type OraisonsFr } from './office/oraisons-fr.ts';
import { calendrierDe, calendrierDeFrance, corps, planDe, PROGRAMME } from './programme/donnees-de-test.ts';
import {
	avecFrance,
	franceActive,
	manquesDuBreviaire,
	memoiresDeFrance,
	noteDeRemise,
	officeAVenir,
	sansDoublon
} from './propre-de-france.ts';

const ANNEES = readdirSync('../data/calendar')
	.filter((f) => /^\d{4}-\d{4}\.json$/.test(f))
	.map((f) => f.replace('.json', ''));
const UNIVERSEL = new Map(ANNEES.flatMap((a) => calendrierDe(a).map((j) => [j.date, j] as const)));
const FRANCE = new Map(ANNEES.flatMap((a) => calendrierDeFrance(a).map((j) => [j.date, j] as const)));
const CHANGES = [...FRANCE.values()].filter((j) => j.universel);
const lendemain = (d: string) => new Date(Date.parse(d + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
const clair = (r: string) => RANG[r] ?? r;
const manques = (d: string) => manquesDuBreviaire(FRANCE.get(d), FRANCE.get(lendemain(d)), clair);

/** Ce que l'app servirait : les années jointes comme par seed.mjs, et le Bréviaire livré. */
const servir = (async (u: string) => {
	const a = /calendar\/(\d{4}-\d{4})\.json$/.exec(u)?.[1];
	try {
		if (a) {
			const { jours } = JSON.parse(readFileSync(`../data/calendar-france/${a}.json`, 'utf-8'));
			const annee = JSON.parse(readFileSync(`../data/calendar/${a}.json`, 'utf-8')) as Jour[];
			return { ok: true, json: async () => annee.map((j) => ({ ...j, france: jours[j.date] })) };
		}
		const texte = readFileSync(`..${u}`, 'utf-8');
		return { ok: true, json: async () => JSON.parse(texte) };
	} catch {
		return { ok: false };
	}
}) as unknown as typeof fetch;

describe('la couche se pose et s’ôte', () => {
	it('49 jours changent en six ans ; le réglage éteint rend le calendrier universel, jour pour jour', () => {
		expect(CHANGES).toHaveLength(49);
		for (const a of ANNEES) {
			const universel = JSON.parse(readFileSync(`../data/calendar/${a}.json`, 'utf-8')) as Jour[];
			const jointe = universel.map((j) => ({ ...j, france: { office: 'autre' } }));
			expect(avecFrance(jointe, false)).toEqual(universel);
		}
	});
	it('le réglage vaut aussitôt, sans rouvrir l’app', async () => {
		const office = async () => (await dansLAnnee('2027-06-07', servir))?.office;
		expect(await office()).toBe('Ste Jeanne d’Arc, Vierge');
		franceActive.set(false);
		expect(await office()).toBe(UNIVERSEL.get('2027-06-07')!.office);
		expect((await anneeLiturgique(2026, servir))!.some((j) => j.france || j.universel || j.fete_propre)).toBe(false);
		franceActive.set(true);
		expect(await office()).toBe('Ste Jeanne d’Arc, Vierge');
	});
});

describe('la journée de prière, les jours changés', () => {
	it('les mêmes lignes qu’au calendrier universel, sans conflit : l’unicité déjà gardée vaut aussi en France', () => {
		for (const a of ANNEES) {
			const pratiques = planDe(calendrierDe(a));
			expect(planDe(calendrierDeFrance(a)), a).toEqual(pratiques);
			for (const jour of calendrierDeFrance(a).filter((j) => j.universel)) {
				const textes = (j: Jour) => {
					const r = journee(PROGRAMME, { jour: j, pratiques, corps });
					expect(r.conflits, j.date).toEqual([]);
					return r.lignes.map((l) => [l.id, l.sections.map((s) => s.texte ?? s.contenu)]);
				};
				expect(textes(jour), jour.date).toEqual(textes(UNIVERSEL.get(jour.date)!));
			}
		}
	}, 60_000);
});

describe('le Bréviaire ne contredit jamais la date', () => {
	it('un autre office en France : ni heures ni oraison de l’universel ; sinon, ce qui manque est dit', async () => {
		const annee = CHANGES.filter((j) => j.date >= '2026-11-29' && j.date <= '2027-11-27');
		expect(annee).toHaveLength(9);
		const retenus: string[] = [];
		for (const j of annee) {
			const office = await breviaireDuJour(j.date, servir);
			expect(!office, j.date).toBe(officeAVenir(j) && !['2027-06-07', '2027-10-01', '2027-10-03', '2027-10-09'].includes(j.date));
			if (office?.officeDeFrance) continue;
			if (office) expect(manques(j.date), j.date).not.toEqual([]);
			else {
				retenus.push(j.date);
				expect(await oraisonDuJour(j.date, servir), j.date).toBeNull();
				expect(await horsDuBreviaire(j.date, servir), j.date).toBe(false);
			}
		}
		expect(retenus).toEqual([]);
	});
	it('réglage éteint, les heures de l’universel reviennent', async () => {
		franceActive.set(false);
		expect(await breviaireDuJour('2027-10-09', servir)).not.toBeNull();
		franceActive.set(true);
	});
	it('la veille d’une fête de France, les vêpres sont signalées ; les autres jours, rien', () => {
		for (const j of CHANGES) {
			const veille = new Date(Date.parse(j.date + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10);
			const fete = officeAVenir(j) || j.rang !== j.universel!.rang || memoiresDeFrance(j).length > 0;
			expect(
				manques(veille).some((m) => m.startsWith('Demain')),
				veille
			).toBe(fete);
		}
		const touches = new Set(
			CHANGES.flatMap((j) => [j.date, new Date(Date.parse(j.date + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10)])
		);
		for (const d of FRANCE.keys()) if (!touches.has(d)) expect(manques(d), d).toEqual([]);
	});
});

describe('sainte Geneviève, 3 janvier 2027 : mémoire au Saint Nom de Jésus (Rouen 1951, p. 28-30)', () => {
	const heures = async (d: string) => (await breviaireDuJour(d, servir))!.corps.split(/^## /m).slice(1);
	const ORAISON = 'Effúnde super nos, Dómine, spíritum agnitiónis et dilectiónis tuæ, quo ancíllam tuam Genovéfam implevísti';
	it('premières vêpres le soir du 2, IXe leçon, Laudes et vêpres le 3 ; rien ailleurs', async () => {
		const [veille, jour] = [await heures('2027-01-02'), await heures('2027-01-03')];
		expect(veille.map((h) => h.includes('S. Genovefæ'))).toEqual([false, false, false, false, false, false, true, false]);
		expect(jour.map((h) => h.includes('S. Genovefæ'))).toEqual([true, true, false, false, false, false, true, false]);
		expect(veille[6]).toMatch(/Deus, qui unigénitum[\s\S]*Spécie tua et pulchritúdine tua[\s\S]*Effúnde[\s\S]*### Conclusio/);
		expect(jour[0]).toMatch(/### Lectio 9\n\n\[r\]Commemoratio: S\. Genovefæ Virginis\[\/r\]\nGenovéfa, in agro Parisiénsi nata/);
		expect(jour[0]).not.toContain('Ex Tractatu sancti Augustíni Epíscopi in Joánnem');
		for (const h of [veille[6], jour[1], jour[6]]) expect(h.split(ORAISON)).toHaveLength(2);
		// à Laudes, l'octave de saint Jean suit, et une seule conclusion vaut pour les deux mémoires
		const laudes = jour[1].slice(jour[1].indexOf('S. Genovefæ'), jour[1].indexOf('### Conclusio'));
		expect(laudes.indexOf('Símile est regnum')).toBeLessThan(laudes.indexOf('In Octava S. Joannis'));
		expect(laudes.match(/Per Dóminum nostrum/g)).toHaveLength(1);
	});
	it('l’oraison du jour reste celle de l’office, et rien n’est plus dit manquant', async () => {
		expect(await oraisonDuJour('2027-01-03', servir)).toMatch(/^Deus, qui unigénitum/);
		const posees = (await breviaireDuJour('2027-01-03', servir))!.deFrance!.map((m) => m.nom);
		expect(posees).toEqual(['Ste Geneviève, Vierge']);
		expect(manquesDuBreviaire(FRANCE.get('2027-01-03'), FRANCE.get('2027-01-04'), clair, posees)).toEqual([]);
		expect(manquesDuBreviaire(FRANCE.get('2027-01-02'), FRANCE.get('2027-01-03'), clair, posees)).toEqual([]);
	});
	it('réglage éteint : les heures de l’universel, telles quelles', async () => {
		franceActive.set(false);
		for (const d of ['2027-01-02', '2027-01-03']) expect((await breviaireDuJour(d, servir))!.corps).not.toContain('S. Genovefæ Virginis');
		franceActive.set(true);
	});
	it('sainte Clotilde, 3 juin 2027 : vêpres de la veille et Laudes ; ni IXe leçon, ni vêpres (celles du Sacré-Cœur)', async () => {
		const [veille, jour] = [await heures('2027-06-02'), await heures('2027-06-03')];
		expect(veille.map((h) => h.includes('S. Clotildis'))).toEqual([false, false, false, false, false, false, true, false]);
		expect(jour.map((h) => h.includes('S. Clotildis'))).toEqual([false, true, false, false, false, false, false, false]);
		expect(veille[6]).toMatch(
			/Deus, qui nobis sub Sacraménto[\s\S]*Tu honorificéntia pópuli nostri[\s\S]*Réspice, quǽsumus[\s\S]*### Conclusio/
		);
		expect(jour[1]).toMatch(/Cum invocásset Clotíldis[\s\S]*Tu es Deus, qui facis mirabília\.[\s\S]*Réspice, quǽsumus/);
	});
	it('le français : chaque ligne traduite est bien une ligne latine posée, et toute la mémoire se lit en français', async () => {
		const { memoires } = JSON.parse(readFileSync('../data/office/breviaire-france/memoires.json', 'utf-8')) as {
			memoires: MemoireDeFrance[];
		};
		const hugueny = (h: string) => JSON.parse(readFileSync(`static/data/office/breviaire-fr/hugueny/${h}.json`, 'utf-8')) as HeureFr;
		for (const m of memoires) {
			const latin = [m.veille, m.laudes, m.vepres].join('\n').split('\n');
			for (const l of Object.keys(m.francais?.lignes ?? {})) expect(latin, m.nom).toContain(l);
			for (const [texte, heure] of [
				[m.veille, 'vepres'],
				[m.laudes, 'laudes'],
				[m.vepres, 'vepres']
			] as const) {
				if (!texte) continue;
				const lignes = texte.split('\n');
				const t = traduits(lignes, avecLeFrancais(hugueny(heure), [m])!);
				expect(
					lignes.filter((l, i) => l && !l.startsWith('[r]Commem') && !t.has(i)),
					`${m.nom}, ${heure}`
				).toEqual([]);
			}
		}
	});
	it('chaque mémoire livrée porte son livre, et sert à un jour du calendrier', () => {
		const { memoires } = JSON.parse(readFileSync('../data/office/breviaire-france/memoires.json', 'utf-8')) as {
			memoires: { fete: string; nom: string; avec: string; source: Record<string, string> }[];
		};
		for (const m of memoires) {
			for (const k of ['ouvrage', 'edition', 'page', 'url']) expect(m.source[k], m.nom).toBeTruthy();
			expect(
				CHANGES.some((j) => j.date.endsWith(m.fete) && j.office === m.avec && j.commemoraisons.includes(m.nom)),
				m.nom
			).toBe(true);
		}
	});
});

describe('sainte Jeanne d’Arc, 7 juin 2027 : l’office entier (Rouen 1951, p. 28-39)', () => {
	const heures = async (d: string) => (await breviaireDuJour(d, servir))!.corps.split(/^## /m).slice(1);
	const { offices } = JSON.parse(readFileSync('../data/office/breviaire-france/offices.json', 'utf-8')) as { offices: OfficeDeFrance[] };
	const jeanne = offices.find((o) => o.fete === 'France/05-30')!;
	it('les huit heures du 7, et les vêpres du 6 ; le reste du dimanche est celui de l’universel, mot pour mot', async () => {
		const [veille, jour, apres] = [await heures('2027-06-06'), await heures('2027-06-07'), await heures('2027-06-08')];
		franceActive.set(false);
		const [dimanche, lundi, mardi] = [await heures('2027-06-06'), await heures('2027-06-07'), await heures('2027-06-08')];
		franceActive.set(true);
		expect(veille.map((h, i) => h === dimanche[i])).toEqual([true, true, true, true, true, true, false, true]);
		expect(jour.map((h, i) => h === lundi[i])).toEqual([false, false, false, false, false, false, false, true]);
		expect(apres).toEqual(mardi);
		expect([...dimanche, ...lundi].join('')).not.toContain('Joánna');
		// mémoires : aux vêpres du dimanche, le dimanche puis saint Norbert puis l'octave ; le 7, l'octave seule
		const mem = (h: string) => [...h.matchAll(/^\[r\]Commemoratio (.*)\[\/r\]$/gm)].map((m) => m[1]);
		expect(mem(veille[6])).toEqual([
			'Dominica III Post Pentecosten infra Octavam SSmi Cordis D.N.J.C',
			'S. Norberti Episcopi et Confessoris',
			'de Octava SSmi Cordis Jesu'
		]);
		expect(mem(jour[1])).toEqual(['Die IV infra Octavam SSmi Cordis Jesu']);
		expect(mem(jour[6])).toEqual(['Die V infra Octavam SSmi Cordis Jesu']);
		// la IXe leçon est celle du livre, non l'évangile de l'octave
		expect(jour[0]).toMatch(/### Lectio 9\n\nGrave onus infirmitáti/);
		expect(jour[0].match(/^### Lectio/gm)).toHaveLength(9);
	});
	it('chaque texte propre du livre se retrouve dans les heures livrées', async () => {
		const fiche = readFileSync('../engine/office/france/05-30.txt', 'utf-8');
		const livrees = [...(await heures('2027-06-06')), ...(await heures('2027-06-07'))].join('\n');
		const propres = fiche
			.split(/^\[.*\]$/m)
			.slice(4)
			.join('\n')
			.split('\n')
			.map((l) => l.replace(/;;\d+$/, '').replace(/^(v|V|R|R\.br)\. /, ''))
			.filter((l) => l && !/^[!@$&_]/.test(l));
		expect(propres.length).toBeGreaterThan(150);
		for (const l of propres) expect(livrees, l).toContain(l);
	});
	it('rien n’est plus dit manquant ; l’oraison du jour est la sienne', async () => {
		for (const d of ['2027-06-06', '2027-06-07']) {
			const o = (await breviaireDuJour(d, servir))!.officeDeFrance!;
			expect(o.source.page).toBe('28-39');
			expect(manquesDuBreviaire(FRANCE.get(d), FRANCE.get(lendemain(d)), clair, [o.nom])).toEqual([]);
		}
		expect(await oraisonDuJour('2027-06-07', servir)).toMatch(/^Deus, qui beátam Joánnam Vírginem/);
		expect(await oraisonDuJour('2027-06-06', servir)).toMatch(/^Protéctor in te sperántium/);
	});
	it('le français de 1936 : chaque clé est une ligne latine ; seule la fin de la VIe leçon reste en latin', async () => {
		const CLES = ['matines', 'laudes', 'prime', 'tierce', 'sexte', 'none', 'vepres', 'complies'];
		const jour = await heures('2027-06-07');
		const veille = await heures('2027-06-06');
		const fr = jeanne.francais!;
		const lignes = [...jour, veille[6]].join('\n').split('\n');
		for (const l of Object.keys(fr.lignes)) expect(lignes, l).toContain(l);
		for (const [s] of fr.strophes!) expect([...jour, veille[6]].join('\n')).toContain(s);
		for (const [h, ls] of Object.entries(fr.heures!))
			for (const l of Object.keys(ls)) expect(jour[CLES.indexOf(h)].split('\n'), h).toContain(l);
		const fiche = readFileSync('../engine/office/france/05-30.txt', 'utf-8');
		const seules = [[veille[6], 'vepres'] as const, ...jour.map((t, i) => [t, CLES[i]] as const)].flatMap(([texte, heure]) => {
			const hugueny = JSON.parse(readFileSync(`static/data/office/breviaire-fr/hugueny/${heure}.json`, 'utf-8')) as HeureFr;
			const ls = texte.split('\n');
			const t = traduits(ls, avecLeFrancais(hugueny, [jeanne], heure)!);
			const couvertes = new Set([...t.values()].flatMap((p) => Array.from({ length: p.a - p.de }, (_, k) => p.de + k)));
			return ls.filter((l, i) => l.length > 12 && !couvertes.has(i) && fiche.includes(l.replace(/^(\[r\]Ant\.\[\/r\]|℣\.|℟\.|\*) /, '')));
		});
		expect(seules).toHaveLength(1);
		expect(seules[0]).toMatch(/^Pius tandem undécimus/);
	});
});

describe('saint Remi, 1er octobre 2027 : l’office entier (Lille 1950, p. 25-28)', () => {
	const heures = async (d: string) => (await breviaireDuJour(d, servir))!.corps.split(/^## /m).slice(1);
	const fiche = readFileSync('../engine/office/france/10-01.txt', 'utf-8');
	const remi = (
		JSON.parse(readFileSync('../data/office/breviaire-france/offices.json', 'utf-8')) as { offices: OfficeDeFrance[] }
	).offices.find((o) => o.fete === 'France/10-01')!;
	it('neuf leçons, les vêpres de la veille, et le soir les saints Anges avec sa mémoire', async () => {
		const [veille, jour, apres] = [await heures('2027-09-30'), await heures('2027-10-01'), await heures('2027-10-02')];
		franceActive.set(false);
		const [jerome, simple, anges] = [await heures('2027-09-30'), await heures('2027-10-01'), await heures('2027-10-02')];
		franceActive.set(true);
		expect(veille.map((h, i) => h === jerome[i])).toEqual([true, true, true, true, true, true, false, true]);
		// le 2, les vêpres et les complies sont déjà de sainte Thérèse
		expect(apres.slice(0, 6)).toEqual(anges.slice(0, 6));
		expect(simple[0].match(/^### Lectio/gm)).toHaveLength(3);
		expect(jour[0].match(/^### Lectio/gm)).toHaveLength(9);
		for (const h of [veille[6], jour[0]]) expect(h).toContain('Hac die lætus méruit suprémos\nLaudis honóres.'); // « m. t. v. »
		const mem = (h: string) => [...h.matchAll(/^\[r\]Commemoratio (.*)\[\/r\]$/gm)].map((m) => m[1]);
		expect(mem(veille[6])).toEqual(['S. Hieronymi Presbyteri Confessoris et Ecclesiæ Doctoris']);
		expect(mem(jour[1])).toEqual([]);
		expect(mem(jour[6])).toEqual(['S. Remigii Episcopi et Confessoris']);
		expect(jour[6]).toMatch(/Amávit eum Dóminus, et ornávit eum: stolam[^]*Justum dedúxit[^]*beáti Remígii/);
	});
	it('chaque texte propre du livre est dans les heures ; rien n’est dit manquant', async () => {
		const jour = (await heures('2027-10-01')).join('\n');
		const propres = fiche.split('\n').filter((l) => l.length > 60);
		expect(propres).toHaveLength(4);
		for (const l of propres) expect(jour).toContain(l);
		for (const d of ['2027-09-30', '2027-10-01']) {
			const o = (await breviaireDuJour(d, servir))!.officeDeFrance!;
			expect(o).toEqual(remi);
			expect(manquesDuBreviaire(FRANCE.get(d), FRANCE.get(lendemain(d)), clair, [o.nom])).toEqual([]);
		}
		expect(await oraisonDuJour('2027-10-01', servir)).toMatch(/^Da, quǽsumus, omnípotens Deus: ut beáti Remígii/);
	});
	it('« arienne » pour la faute du livre « aérienne » (accord du 2 janvier 2027), comme le latin', () => {
		const [la, fr] = Object.entries(remi.francais!.lignes).find(([l]) => l.includes('ab ariána hǽresi'))!;
		expect(la && fr).toContain("arrachée à l'hérésie arienne, rebaptisée");
	});
	it('aux vêpres et à Matines, tout ce qui change avec la fête a son français', async () => {
		for (const [d, i, heure] of [
			['2027-09-30', 6, 'vepres'],
			['2027-10-01', 0, 'matines'],
			['2027-10-01', 1, 'laudes'],
			['2027-10-01', 6, 'vepres']
		] as const) {
			const hugueny = JSON.parse(readFileSync(`static/data/office/breviaire-fr/hugueny/${heure}.json`, 'utf-8')) as HeureFr;
			const ici = (await heures(d))[i].split('\n');
			franceActive.set(false);
			const universel = new Set((await heures(d))[i].split('\n'));
			franceActive.set(true);
			const t = traduits(ici, avecLeFrancais(hugueny, [remi], heure)!);
			const couvertes = new Set([...t.values()].flatMap((p) => Array.from({ length: p.a - p.de }, (_, k) => p.de + k)));
			// Ier nocturne : Esther est de la férie, dont le français n’est pas encore transcrit
			const debut = heure === 'matines' ? ici.indexOf('[r]Nocturnus II[/r]') : 0;
			expect(debut).toBeGreaterThanOrEqual(0);
			expect(
				ici.filter((l, k) => k >= debut && l.length > 12 && !/^(###|\[r\](?!Ant))/.test(l) && !universel.has(l) && !couvertes.has(k)),
				heure
			).toEqual([]);
		}
	});
	it('le français de 1936 : chaque clé est une ligne latine, et les trois leçons l’ont', async () => {
		const lignes = [(await heures('2027-09-30'))[6], ...(await heures('2027-10-01'))].join('\n').split('\n');
		const fr = remi.francais!.lignes;
		for (const l of Object.keys(fr)) expect(lignes, l).toContain(l);
		const hugueny = JSON.parse(readFileSync('../data/office/breviaire-fr/oraisons-hugueny.json', 'utf-8')) as OraisonsFr;
		const jerome = Object.keys(fr).find((l) => l.startsWith('Deus, qui Ecclésiæ tuæ in exponéndis'))!;
		expect(oraisonEnFrancais(hugueny, jerome)!.corps.startsWith(fr[jerome] + ' Par Notre-Seigneur')).toBe(true);
		for (const n of [4, 5, 6]) expect(fr[fiche.split(`[Lectio${n}]\n`)[1].split('\n')[0]], `leçon ${n}`).toMatch(/Remi/);
	});
});

describe('sainte Thérèse, 3 octobre 2027 : l’office entier (Lille 1950, p. 28-40)', () => {
	const heures = async (d: string) => (await breviaireDuJour(d, servir))!.corps.split(/^## /m).slice(1);
	const fiche = readFileSync('../engine/office/france/10-03.txt', 'utf-8');
	const therese = (
		JSON.parse(readFileSync('../data/office/breviaire-france/offices.json', 'utf-8')) as { offices: OfficeDeFrance[] }
	).offices.find((o) => o.fete === 'France/10-03')!;
	const lecon = (n: number) => fiche.split(`[Lectio${n}]\n`)[1].split('\n\n')[0].split('\n');
	it('vêpres de la veille et heures du jour, avec les mémoires ; le reste est celui de l’universel', async () => {
		const [veille, jour, apres] = [await heures('2027-10-02'), await heures('2027-10-03'), await heures('2027-10-04')];
		franceActive.set(false);
		const [anges, dimanche, francois] = [await heures('2027-10-02'), await heures('2027-10-03'), await heures('2027-10-04')];
		franceActive.set(true);
		expect(veille.map((h, i) => h === anges[i])).toEqual([true, true, true, true, true, true, false, false]);
		// « Complet. de Dom. » (p. 30) : psaumes 4, 90 et 133, non ceux du samedi
		expect([...veille[7].matchAll(/Psalmus (\d+)/g)].map((m) => m[1])).toEqual(['4', '90', '133']);
		expect(jour[7]).toBe(dimanche[7]);
		expect(apres).toEqual(francois);
		const mem = (h: string) => [...h.matchAll(/^\[r\]Commemoratio (.*)\[\/r\]$/gm)].map((m) => m[1]);
		const XX = 'Dominica XX Post Pentecosten I. Octobris';
		expect(mem(veille[6])).toEqual(['Ss. Angelorum Custodum', XX]);
		expect(mem(jour[1])).toEqual([XX]);
		expect(mem(jour[6])).toEqual(['S. Francisci Confessoris', XX]);
		// le dimanche dont on fait mémoire donne la IXe leçon, comme à la Saint-Jacques (25 juillet)
		expect(jour[0].match(/^### Lectio/gm)).toHaveLength(9);
		expect(jour[0]).toMatch(/### Lectio 9\n\n\[r\]Commemoratio Dominica\[\/r\]/);
		expect((await heures('2027-07-25'))[0]).toMatch(/### Lectio 9\n\n\[r\]Commemoratio Dominica\[\/r\]/);
	});
	it('chaque texte propre du livre est dans les heures, sauf la IXe leçon ; rien n’est dit manquant', async () => {
		const livrees = [...(await heures('2027-10-02')), ...(await heures('2027-10-03'))].join('\n');
		const propres = fiche
			.replace(/\[Lectio9\][^]*?\n\n/, '')
			.split(/^\[.*\]$/m)
			.slice(5)
			.join('\n')
			.split('\n')
			.map((l) => l.replace(/;;\d+$/, '').replace(/^(v|V|R|R\.br)\. /, ''))
			.filter((l) => l && !/^[!@$&_]/.test(l));
		expect(propres.length).toBeGreaterThan(150);
		for (const l of propres) expect(livrees, l).toContain(l);
		for (const d of ['2027-10-02', '2027-10-03']) {
			const o = (await breviaireDuJour(d, servir))!.officeDeFrance!;
			expect(o).toEqual(therese);
			expect(manquesDuBreviaire(FRANCE.get(d), FRANCE.get(lendemain(d)), clair, [o.nom])).toEqual([]);
		}
		expect(await oraisonDuJour('2027-10-03', servir)).toMatch(/^Dómine, qui dixísti: Nisi efficiámini/);
	});
	it('le français de 1934 : leçons IV-IX et oraisons, mot pour mot ; chaque clé est une ligne latine', async () => {
		const lignes = [(await heures('2027-10-02'))[6], ...(await heures('2027-10-03'))].join('\n').split('\n');
		const fr = therese.francais!.lignes;
		const neuvieme = lecon(9)[0];
		for (const l of Object.keys(fr)) if (l !== neuvieme) expect(lignes, l).toContain(l);
		for (const n of [4, 5, 6, 8, 9]) expect(fr[lecon(n)[0]], `leçon ${n}`).toBeTruthy();
		expect(lecon(7).filter((l) => fr[l])).toHaveLength(4);
		const hugueny = JSON.parse(readFileSync('../data/office/breviaire-fr/oraisons-hugueny.json', 'utf-8')) as OraisonsFr;
		for (const debut of ['Deus, qui ineffábili', 'Deus, qui Ecclésiam tuam beáti Francísci']) {
			const la = Object.keys(fr).find((l) => l.startsWith(debut))!;
			expect(oraisonEnFrancais(hugueny, la)!.corps.startsWith(fr[la] + ' Par Notre-Seigneur')).toBe(true);
		}
	});
});

describe('un office de France dont le fichier manque', () => {
	it('le jour, rien de l’universel ; la veille, un mot', async () => {
		const sans = (async (u: string) => (/breviaire-france\/2026-2027\/10-0[89]/.test(u) ? { ok: false } : servir(u))) as typeof fetch;
		vi.resetModules();
		const neuf = await import('./office/breviaire.ts');
		expect(await neuf.breviaireDuJour('2027-10-09', sans)).toBeNull();
		expect(await neuf.horsDuBreviaire('2027-10-09', sans)).toBe(false);
		expect((await neuf.breviaireDuJour('2027-10-08', sans))!.officeDeFrance).toBeUndefined();
		expect(manques('2027-10-08')).not.toEqual([]);
	});
});

describe('saint Denis, 9 octobre 2027 : l’office entier (Lille 1950, p. 44-49)', () => {
	const heures = async (d: string) => (await breviaireDuJour(d, servir))!.corps.split(/^## /m).slice(1);
	const fiche = readFileSync('../engine/office/france/10-09.txt', 'utf-8');
	const denis = (
		JSON.parse(readFileSync('../data/office/breviaire-france/offices.json', 'utf-8')) as { offices: OfficeDeFrance[] }
	).offices.find((o) => o.fete === 'France/10-09')!;
	const BRIGITTE = 'S. Birgittæ Viduæ';
	const LEONARDI = 'S. Joannis Leonardi Confessoris';
	it('les mémoires du livre : sainte Brigitte, saint Jean Léonardi, saint François de Borgia', async () => {
		const [veille, jour, apres] = [await heures('2027-10-08'), await heures('2027-10-09'), await heures('2027-10-10')];
		franceActive.set(false);
		const [brigitte, leonardi, dimanche] = [await heures('2027-10-08'), await heures('2027-10-09'), await heures('2027-10-10')];
		franceActive.set(true);
		expect(veille.map((h, i) => h === brigitte[i])).toEqual([true, true, true, true, true, true, false, true]);
		expect(jour[7]).toBe(leonardi[7]);
		expect(apres).toEqual(dimanche);
		const mem = (h: string) => [...h.matchAll(/^\[r\]Commemoratio (.*)\[\/r\]$/gm)].map((m) => m[1]);
		expect(mem(veille[6])).toEqual([BRIGITTE, LEONARDI]);
		expect(mem(jour[1])).toEqual([LEONARDI]);
		expect(mem(jour[6])).toEqual(['Ss. Dionysii Episcopi, Rustici et Eleutherii Martyrum', LEONARDI, 'S. Francisci Borgiæ Confessoris']);
		// homélie « Atténdite a ferménto » et IXe leçon de saint Jean Léonardi, comme p. 47
		expect(jour[0]).toMatch(
			/### Lectio 7\n[^]*Atténdite a ferm[^]*### Lectio 9\n\n\[r\]Commemoratio: S\. Joannis Leonardi[^]*Joánnes Leonárdi/
		);
		expect(jour[0].match(/^### Lectio/gm)).toHaveLength(9);
		for (const r of ['Sancti tui, Dómine, mirábile', 'Vérbera carníficum', 'Tamquam aurum in fornáce']) expect(jour[0]).toContain(r);
	});
	it('chaque texte propre du livre est dans les heures, avec son français ; rien n’est dit manquant', async () => {
		const lignes = [(await heures('2027-10-08'))[6], ...(await heures('2027-10-09'))].join('\n').split('\n');
		const fr = denis.francais!.lignes;
		const propres = fiche.split('\n').filter((l) => l.length > 60);
		expect(propres).toHaveLength(4);
		for (const l of propres) {
			expect(lignes).toContain(l);
			expect(fr[l]).toMatch(/Denys|Rustique/);
		}
		for (const l of Object.keys(fr)) expect(lignes, l).toContain(l);
		const hugueny = JSON.parse(readFileSync('../data/office/breviaire-fr/oraisons-hugueny.json', 'utf-8')) as OraisonsFr;
		expect(oraisonEnFrancais(hugueny, propres[0])!.corps.startsWith(fr[propres[0]] + ' Par Notre-Seigneur')).toBe(true);
		for (const d of ['2027-10-08', '2027-10-09']) {
			const o = (await breviaireDuJour(d, servir))!.officeDeFrance!;
			expect(o).toEqual(denis);
			expect(manquesDuBreviaire(FRANCE.get(d), FRANCE.get(lendemain(d)), clair, [o.nom])).toEqual([]);
		}
		expect(await oraisonDuJour('2027-10-09', servir)).toMatch(/^Deus, qui hodiérna die beátum Dionýsium/);
	});
});

describe('fête remise', () => {
	it('seule sainte Jeanne d’Arc l’est, trois fois en six ans ; 2027 dit son doute en une ligne', () => {
		const dites = [...FRANCE.values()].flatMap((j) => (noteDeRemise(j) ? [[j.date, noteDeRemise(j)]] : []));
		expect(dites).toEqual([
			['2026-06-02', 'Fête du 30 mai, remise au premier jour libre.'],
			['2027-06-07', 'Fête du 30 mai, remise après Marie Reine ; cet ordre n’est pas certain.'],
			['2030-06-01', 'Fête du 30 mai, remise au premier jour libre.']
		]);
	});
});

describe('fêtes personnelles', () => {
	const f = (titre: string, profil?: string) => ({ titre, profil });
	const jeanne = FRANCE.get('2028-05-30')!;
	it('la sainte déjà ajoutée ne fait pas une seconde ligne ; les autres fêtes restent', () => {
		const siennes = [
			f('Sainte Jeanne d’Arc'),
			f("Ste Jeanne d'Arc, patronne"),
			f('Sainte Jeanne'),
			f('Anniversaire de Jeanne'),
			f('Jeanne d’Arc', 'patron')
		];
		expect(sansDoublon(siennes, jeanne)).toEqual(siennes.slice(2));
	});
	it('un autre jour, ou au calendrier universel, rien n’est ôté', () => {
		const sienne = [f('Sainte Jeanne d’Arc')];
		expect(sansDoublon(sienne, FRANCE.get('2027-05-30'))).toEqual(sienne);
		expect(sansDoublon(sienne, UNIVERSEL.get('2028-05-30'))).toEqual(sienne);
		expect(sansDoublon(sienne, undefined)).toEqual(sienne);
	});
});
