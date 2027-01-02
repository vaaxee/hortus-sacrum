// Défauts relevés sur l'application publiée (29 déc. 2026) : chacun a ici le test qui l'empêche de revenir.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { abstinenceDeLAnnee, aDeLOr, type Jour } from './calendrier.ts';
import { quantieme } from './dates-profil.ts';
import { annonceDuJour, type Fiche, type Indulgences } from './indulgences.ts';
import { invocation } from './invocations.ts';
import { avecRubriques, eloges, rendreEloge, type Eloge } from './martyrologe.ts';
import { pages } from './sources.ts';

const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(`../../../data/${f}`, import.meta.url), 'utf-8')) as T;
type JourLivre = Jour & { martyrologe?: Eloge[] };
const annee = (a: string) => lire<JourLivre[]>(`calendar/${a}.json`);

describe('page d’une source', () => {
	it('« p. » seulement devant un chiffre', () => {
		expect(pages('89-94')).toBe('p. 89-94');
		expect(pages(12)).toBe('p. 12');
		expect(pages('p. 89-94')).toBe('p. 89-94');
		expect(pages('n° 70')).toBe('n° 70');
	});
	it('jamais deux fois « p. », sur aucune prière livrée', () => {
		const { pieces } = lire<{ pieces: { id: string; source: { page?: string | number } }[] }>('prieres/sources.json');
		for (const p of pieces) if (p.source.page) expect(pages(p.source.page), p.id).not.toMatch(/^p\. ?(?:p\.|n°)/);
	});
});

describe('valeur d’une indulgence aujourd’hui', () => {
	const { fiches } = lire<Indulgences>('prieres/indulgences.json');
	const fiche = (partielles: Fiche['partielles']): Fiche => ({ ref: 'Ench. 1952, n° 1', frequence: 'chaque fois', partielles });
	it('une seule valeur : dite une fois', () => {
		expect(annonceDuJour(fiche([{ jours: 500, texte: '500 jours' }]), '2027-02-03')).toEqual({ valeur: '500 jours', detail: '' });
	});
	it('aucune valeur ce jour-là : dit, sans parenthèse vide', () => {
		const f = fiche([{ jours: 300, texte: '300 jours en mars', quand: { mois: [3] } }]);
		expect(annonceDuJour(f, '2027-02-03')).toEqual({ valeur: 'aucune indulgence partielle', detail: '' });
	});
	it('sur toutes les fiches livrées, ni répétition ni parenthèse vide', () => {
		for (const [id, f] of Object.entries(fiches))
			for (const d of ['2027-01-13', '2027-03-19', '2027-05-01', '2027-10-07', '2027-11-02']) {
				const a = annonceDuJour(f, d);
				expect(a.valeur, id).not.toMatch(/^(?:—|)$/);
				expect(a.detail, id).not.toBe(a.valeur);
			}
	});
});

describe('martyrologe : les marques de la source ne se montrent pas', () => {
	const du = (date: string) => eloges(annee('2026-2027').find((j) => j.date === date)!.martyrologe!);
	it('25 décembre : ce que dit la rubrique est une rubrique, et aucun mot ne manque', () => {
		const m = annee('2026-2027')
			.find((j) => j.date === '2026-12-25')!
			.martyrologe!.find((x) => x.cle === 'Anno-Deus')!;
		expect(avecRubriques(m.texte)).toContain('[r]on se met à genoux, et sur un ton plus haut[/r], naît à Bethléem de Juda');
		expect(avecRubriques(m.texte_la!)).toContain('[r]Hic vox elevatur, et omnes genua flectunt[/r], in Béthlehem Judæ');
		expect(rendreEloge(m.texte)).toContain('<span class="rub">on se met à genoux');
		const mots = (t: string) =>
			t
				.replace(/\[\/?r\]/g, ' ')
				.replace(/[/:]/g, ' ')
				.split(/\s+/)
				.filter(Boolean)
				.join(' ')
				.replace(/ ,/g, ',');
		for (const t of [m.texte, m.texte_la!]) expect(mots(avecRubriques(t))).toBe(mots(t));
	});
	it('un séparateur n’est pas un éloge ; un renvoi non résolu laisse le latin', () => {
		expect(du('2026-12-07').some((m) => m.texte.trim() === '_')).toBe(false);
		const [renvoi] = eloges([{ cle: 'Essai', texte: '@:Autre-Cle', texte_la: 'Latin.' }]);
		expect([renvoi.texte, renvoi.texte_la]).toEqual(['', 'Latin.']);
		// 1er janvier : l'éloge propre à 1960 n'a pas d'état de 1954 ; l'octave est nommée dans celui de la Circoncision
		const janvier = du('2027-01-01');
		expect(janvier.some((m) => m.cle === 'Octava-Nativitatis')).toBe(false);
		expect(janvier[0].texte_la).toBe('Circumcísio Dómini nostri Jesu Christi, et Octáva Nativitátis ejúsdem.');
	});
	it('6 et 29 juillet : le français vient d’un Martyrologe de 1878, le latin reste, avec une invocation', () => {
		for (const [date, cle, debut, nom] of [
			['2027-07-06', 'Petri-Pauli', "L'Octave des apôtres", 'Saints Pierre et Paul, priez pour nous.'],
			['2027-07-29', 'Felicis-Secundi', 'A Rome, sur la voie Aurélienne', 'Saint Félix, priez pour nous.']
		]) {
			const m = du(date).find((x) => x.cle === cle)!;
			expect(m.texte.startsWith(debut), m.texte).toBe(true);
			expect(m.texte_la, date).toBeTruthy();
			expect(invocation(m.texte)?.texte, date).toBe(nom);
		}
	});
	it('chaque jour des années livrées a au moins un éloge, en français ou en latin', () => {
		for (const f of readdirSync(new URL('../../../data/calendar/', import.meta.url)))
			for (const j of lire<JourLivre[]>(`calendar/${f}`)) expect(eloges(j.martyrologe ?? []).length, j.date).toBeGreaterThan(0);
	});
	it('aucune marque brute, un jour quelconque des années livrées', () => {
		for (const f of readdirSync(new URL('../../../data/calendar/', import.meta.url)))
			for (const j of lire<JourLivre[]>(`calendar/${f}`))
				for (const m of eloges(j.martyrologe ?? []))
					for (const t of [m.texte, m.texte_la ?? '']) expect(avecRubriques(t), `${j.date} ${m.cle}`).not.toMatch(/\/:|:\/|::|^@|^_$/);
	});
});

describe('anniversaire d’une date personnelle', () => {
	it('le mot n’est pas écrit deux fois', () => {
		expect(quantieme({ titre: 'Anniversaire du baptême', annee: 1997 }, 2027)).toBe(' (le 30e)');
		expect(quantieme({ titre: 'Profession religieuse', annee: 2026 }, 2027)).toBe(', 1er anniversaire');
		expect(quantieme({ titre: 'Anniversaire du baptême' }, 2027)).toBe('');
		expect(quantieme({ titre: 'Anniversaire du baptême', annee: 2027 }, 2027)).toBe('');
	});
});

describe('calendrier : abstinence de l’année et pastille dorée', () => {
	it('les vendredis sans abstinence sont nommés, les autres jours comptés', () => {
		expect(abstinenceDeLAnnee(annee('2027-2028'))).toBe('Abstinence tous les vendredis ; et 18 autres jours, à voir dans la vue Mois.');
		expect(abstinenceDeLAnnee(annee('2026-2027'))).toMatch(/^Abstinence tous les vendredis, sauf le 25 décembre ;/);
		expect(abstinenceDeLAnnee(annee('2029-2030'))).toMatch(/^Abstinence tous les vendredis, sauf le 1er novembre ;/);
	});
	it('la légende de l’or ne paraît que s’il y a une pastille dorée', () => {
		const jours = annee('2026-2027');
		expect(aDeLOr(jours.filter((j) => j.date.startsWith('2026-12')))).toBe(true);
		expect(aDeLOr([jours.find((j) => j.date === '2026-12-02'), undefined])).toBe(false);
	});
});

describe('notes de travail : jamais au-dessus d’une prière', () => {
	// ce que nous nous disons entre nous : outils, lots, fichiers, fautes gardées, champs, identifiants
	const TRAVAIL =
		/\bOCR\b|\bscans?\b|Tesseract|couche texte|vus? sur l['’]image|A_FOURNIR|\.(?:tsv|json|py)\b|`|\blot \d|coquille|Fautes? de l['’](?:impression|édition)|tel(?:le)?s? qu['’]imprim|Le livre porte|n['’]a pas de ponctuation|pour le rapport indulgence|à relire|à vérifier|déjà versée|plénières ne sont pas comptées|\b[a-z]{4,}\d{4}:[a-z]/i;
	const propre = (t: string | undefined, ou: string) => expect(t ?? '', ou).not.toMatch(TRAVAIL);
	const { pieces } = lire<{ pieces: Record<string, string>[] }>('prieres/sources.json');
	it('titre, usage et indulgence de chaque prière livrée', () => {
		for (const p of pieces) for (const c of ['titre', 'usage', 'indulgence']) propre(p[c], `${p.id} ${c}`);
	});
	it('les quarante jaculatoires n’ont plus leur rang de classement, gardé à part', () => {
		const jac = pieces.filter((p) => p.id.startsWith('thesaurisons:jac-'));
		expect(jac).toHaveLength(40);
		for (const p of jac) {
			expect(p.usage, p.id).toBe('');
			expect(p.note_interne, p.id).toMatch(/^Rang \d+ pour le rapport/);
		}
	});
	it('fiches d’indulgence : le doute est dit, en mots simples', () => {
		const i = lire<Indulgences>('prieres/indulgences.json');
		for (const [id, f] of Object.entries(i.fiches)) for (const t of [f.ref, f.note]) propre(t, id);
		for (const [id, t] of Object.entries(i.sans_compte)) propre(t, id);
		expect(i.sans_compte['precieuxsang1890:chapelet-divine-misericorde']).toMatch(/non compté/);
	});
	it('provenance des recueils et textes encore à trouver', () => {
		const dossier = new URL('../../../data/recueils/', import.meta.url);
		for (const f of [...readdirSync(dossier).filter((x) => x.endsWith('.json')), 'gueranger/index.json'])
			propre(lire<{ provenance?: string }>(`recueils/${f}`).provenance, f);
		for (const a of lire<{ a_fournir: { quoi: string }[] }>('programme/programme.json').a_fournir) propre(a.quoi, a.quoi);
	});
});
