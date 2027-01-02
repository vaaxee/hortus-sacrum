/**
 * Couronnes : la trace sobre d'une quête achevée (série à jours comptés, mois entier, constance, lecture).
 * Tout est déduit de l'historique déjà enregistré et synchronisé (faits des pratiques, coches de la liste) :
 * rien à stocker, sinon les couronnes déjà montrées (meta locale « couronnes-vues »).
 * Un jour manqué n'est jamais rattrapé : la série recommence (décision du 14 nov.).
 * Chaque couronne a sa forme, qui dépend de ce que l'on a prié, et son tableau (design/Recompense.svelte).
 */
import { MOIS_DEVOTION, NOMS_MOIS } from './calendrier.ts';
import type { Jours, JoursParCle } from './couronnes-memoire.ts';
import { LIVRES } from './livres-bible.ts';
import { etat, occurrences, versIso } from './pratiques.ts';
import type { Coche, ElementListe, Fait, Pratique } from './types.ts';

export type Genre = 'serie' | 'mois' | 'constance' | 'lecture';

/** Une prière de chaque jour donne une médaille ; un long effort, un retable ; une neuvaine, une image ; une lecture, une enluminure ; un mois, une couronne. */
export type Forme = 'medaille' | 'retable' | 'image' | 'enluminure' | 'couronne';

export interface Couronne {
	/** Identité stable : sert à ne montrer la carte qu'une fois. */
	id: string;
	genre: Genre;
	forme: Forme;
	/** Œuvre de data/programme/illustrations.json : toujours une peinture, jamais une miniature. */
	tableau: string;
	/** Titre d'honneur, tiré de la tradition. */
	titre: string;
	/** La quête accomplie, dite en clair. */
	quete: string;
	date: string;
	/** Premier jour de la quête, quand elle s'étend sur plusieurs jours. */
	debut?: string;
	/** Verset de l'Écriture en exergue (référence Crampon, avec la Vulgate si elle diffère). */
	verset: string;
	/** Promesse ou grâce attachée à la pratique, avec sa source (pratique.promesses, ou fiche de l'Enchiridion). */
	promesse?: string;
	/** Combien de fois cette quête a été achevée, celle-ci comprise. */
	fois: number;
	pratiqueId?: string;
}

interface Modele {
	re: RegExp;
	titre: string;
	verset: string;
	tableau: string;
	grace?: string;
	/** la grâce ne vaut que pour une série de cette longueur */ pour?: number;
}

/**
 * Titres des séries à jours comptés (la première règle qui convient l'emporte). Les grâces citées sont celles que
 * l'Église a attachées à la pratique, avec leur référence ; une promesse inscrite dans la pratique passe avant.
 */
const SERIES: Modele[] = [
	{
		re: /premiers samedis/i,
		titre: 'Enfant du Cœur Immaculé',
		verset: 'Jn 19, 27',
		tableau: 'immaculee-murillo-prado',
		pour: 5,
		grace:
			'« Vois mon Cœur entouré des épines qu’y enfoncent les hommes ingrats, par leurs blasphèmes et leurs ingratitudes. Toi, du moins, tâche de me consoler et dis que tous ceux qui, pendant cinq mois, le premier samedi, se confesseront, recevront la sainte communion, réciteront un chapelet, me tiendront compagnie pendant quinze minutes en méditant sur les quinze mystères du Rosaire, en esprit de réparation, je promets de les assister à l’heure de la mort, avec toutes les grâces nécessaires pour le salut de leur âme. » (Pontevedra, 10 décembre 1925 ; La Porte Latine, FSSPX, « La grande promesse des premiers samedis ».)'
	},
	{
		re: /premiers samedis/i,
		titre: 'Enfant du Cœur Immaculé',
		verset: 'Jn 19, 27',
		tableau: 'immaculee-murillo-prado',
		pour: 8,
		grace:
			'Pour qui fait les exercices de réparation huit premiers samedis de suite, une fois dans sa vie : indulgence plénière à l’article de la mort (S. C. du Saint-Office, 13 juin 1912 ; Ench. 1952, n° 367).'
	},
	{
		re: /premiers vendredis/i,
		titre: 'Consolateur du Sacré-Cœur',
		verset: 'Ps 69, 21 | 68, 21',
		tableau: 'epines-reni',
		pour: 9,
		grace:
			'Une pratique qui était familière à la V. M.-M., et que Notre Seigneur lui avait suggérée, en lui faisant espérer, pour ceux qui l’observeraient, la grâce de la pénitence finale et celle de recevoir les sacrements de l’Église avant de mourir, c’est de faire une neuvaine de communions à cette intention et pour honorer le cœur de Jésus-Christ, en plaçant chacune de ces communions à chaque premier vendredi du mois, pendant neuf mois de suite. (P. F.-X. Gautrelet, S. J., Le premier vendredi de chaque mois sanctifié par la dévotion au Sacré-Cœur de Jésus, Lyon-Paris, Périsse, 1855, p. 12.)'
	},
	{ re: /montfort|consécration/i, titre: 'Esclave d’amour de Jésus en Marie', verset: 'Jn 19, 27', tableau: 'visitation-champaigne' },
	{ re: /douze samedis/i, titre: 'Couronne de douze étoiles', verset: 'Ap 12, 1', tableau: 'immaculee-reni' },
	{ re: /sept dimanches.*immacul/i, titre: 'Lis de l’Immaculée', verset: 'Ct 2, 2', tableau: 'immaculee-murillo' },
	{ re: /sept dimanches.*joseph/i, titre: 'Familier de saint Joseph', verset: 'Mt 1, 24', tableau: 'famille-murillo' },
	{ re: /sept dimanches/i, titre: 'Fidèle des sept dimanches', verset: 'Ex 20, 8', tableau: 'trinite-ribera' },
	{ re: /trentain/i, titre: 'Libérateur des âmes', verset: '2 M 12, 45-46', tableau: 'tombeau-caravage' },
	{ re: /immacul/i, titre: 'Servant de l’Immaculée', verset: 'Ct 4, 7', tableau: 'immaculee-murillo' },
	{ re: /sacré-c(œ|oe)ur/i, titre: 'Adorateur du Sacré-Cœur', verset: 'Mt 11, 29', tableau: 'thomas-caravage' },
	{ re: /noël/i, titre: 'Veilleur de Bethléem', verset: 'Lc 2, 15', tableau: 'bergers-mengs' },
	{ re: /assomption/i, titre: 'Cortège de l’Assomption', verset: 'Ct 8, 5', tableau: 'assomption-reni' },
	{ re: /nativité de notre-dame|nativité de la/i, titre: 'Héraut de l’Aurore', verset: 'Ct 6, 10 | 6, 9', tableau: 'anne-murillo' },
	{ re: /saint-esprit|pentecôte/i, titre: 'Temple de l’Esprit-Saint', verset: '1 Co 6, 19', tableau: 'pentecote-maino' },
	{ re: /rosaire|chapelet/i, titre: 'Rosiériste de Marie', verset: 'Lc 1, 28', tableau: 'rosaire-murillo' },
	{ re: /toussaint|saints/i, titre: 'Concitoyen des saints', verset: 'Ep 2, 19-20', tableau: 'couronnement-velazquez' },
	{ re: /joseph/i, titre: 'Familier de saint Joseph', verset: 'Mt 1, 24', tableau: 'joseph-reni' },
	{ re: /neuvaine/i, titre: 'Fidèle de la neuvaine', verset: 'Lc 18, 1', tableau: 'vierge-sassoferrato' },
	{ re: /./, titre: 'Fidèle jusqu’au bout', verset: 'Mt 24, 13', tableau: 'ange-gardien-murillo' }
];

/** Titre d'honneur de chaque mois entier, avec son verset et son tableau. */
const MOIS: Record<number, [titre: string, verset: string, tableau: string]> = {
	1: ['Héraut du saint Nom', 'Ph 2, 9-11', 'bergers-mengs'],
	2: ['Hôte de Nazareth', 'Lc 2, 51', 'famille-murillo'],
	3: ['Familier de saint Joseph', 'Mt 1, 24', 'joseph-reni'],
	4: ['Adorateur du très saint Sacrement', 'Jn 6, 51 | 6, 51-52', 'hostie-ingres'],
	5: ['Fleur du mois de Marie', 'Ct 2, 11-13', 'vierge-bouguereau'],
	6: ['Disciple du Cœur de Jésus', 'Mt 11, 29', 'bon-pasteur-murillo'],
	7: ['Serviteur du Précieux Sang', 'Ep 2, 13', 'crucifixion-velazquez'],
	8: ['Enfant du Cœur Immaculé', 'Lc 2, 19', 'vierge-sassoferrato'],
	9: ['Compagnon de Notre-Dame des Douleurs', 'Lc 2, 34-35', 'pieta-bouguereau'],
	10: ['Rosiériste de Marie', 'Lc 1, 28', 'rosaire-murillo'],
	11: ['Ami des âmes du purgatoire', '2 M 12, 45-46', 'carmel-aguilera'],
	12: ['Servant de l’Immaculée', 'Ct 4, 7', 'immaculee-murillo-prado']
};

/** Paliers de constance : jours de suite sans manquer une ligne quotidienne. */
const PALIERS: [jours: number, titre: string, verset: string, tableau: string][] = [
	[40, 'Compagnon du désert', 'Mt 4, 1-2', 'jean-baptiste-murillo'],
	[365, 'Colonne du temple', 'Ap 3, 12', 'presentation-champaigne']
];
/** Tableau propre à une prière de chaque jour. Sainte Brigitte garde celui du palier (monitum du Saint-Office, 28 janvier 1954). */
const TABLEAUX: Record<string, string> = {
	'prog:priere-du-matin': 'bon-pasteur-murillo',
	'prog:angelus': 'annonciation-murillo',
	'prog:chapelet': 'rosaire-murillo',
	'prog:petite-couronne': 'vierge-bouguereau',
	'prog:couronne-angelique': 'michel-reni',
	'prog:salut-plaies': 'resurrection-seghers',
	'prog:priere-du-soir': 'emmaus-velazquez'
};

/**
 * Titres qui conviennent à tous (1er janvier 2027). Une couronne achevée avant garde celui qu'elle a reçu : la date
 * d'achèvement suffit à trancher, sans rien enregistrer.
 */
const TITRES_NEUFS_DEPUIS = '2027-01-04';
const TITRES_NEUFS: Record<string, string> = {
	'Consolateur du Sacré-Cœur': 'Consolation du Sacré-Cœur',
	'Libérateur des âmes': 'Délivrance des âmes',
	'Servant de l’Immaculée': 'Au service de l’Immaculée',
	'Adorateur du Sacré-Cœur': 'Adoration du Sacré-Cœur',
	'Veilleur de Bethléem': 'Veille à Bethléem',
	'Familier de saint Joseph': 'Dans la maison de saint Joseph',
	'Héraut de l’Aurore': 'L’annonce de l’Aurore',
	'Concitoyen des saints': 'Dans la cité des saints',
	'Héraut du saint Nom': 'À la gloire du saint Nom',
	'Adorateur du très saint Sacrement': 'Adoration du très saint Sacrement',
	'Serviteur du Précieux Sang': 'Au prix du Précieux Sang',
	'Compagnon de Notre-Dame des Douleurs': 'Auprès de Notre-Dame des Douleurs',
	'Ami des âmes du purgatoire': 'Secours des âmes du purgatoire',
	'Compagnon du désert': 'Quarantaine au désert',
	'Héraut de l’Évangile': 'L’annonce de l’Évangile'
};
const titreAu = (titre: string, date: string) => (date < TITRES_NEUFS_DEPUIS ? titre : (TITRES_NEUFS[titre] ?? titre));

/** Date en clair, avec « 1er » : 1er décembre 2026. */
export const dateFr = (iso: string) =>
	new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1(?= )/, '1er');

const J = 86400000;
const midi = (s: string) => new Date(s + 'T12:00:00');
const lendemain = (s: string) => versIso(new Date(midi(s).getTime() + J));

/** Séries à jours comptés achevées sans manquer de jour. */
function deSeries(pratiques: Pratique[], parPratique: JoursParCle, aujourdhui: string): Couronne[] {
	const out: Couronne[] = [];
	for (const p of pratiques) {
		const fait = parPratique.get(p.id);
		if (!fait?.size || p.type === 'roue') continue;
		const premier = [...fait.keys()].sort()[0];
		const occ = occurrences(p.regle, premier, aujourdhui).filter((o) => o.total > 1);
		const series: (typeof occ)[] = [];
		for (const o of occ) {
			if (o.rang === 1 || !series.length) series.push([]);
			series[series.length - 1].push(o);
		}
		const modeles = SERIES.filter((m) => m.re.test(p.titre));
		let n = 0;
		for (const s of series) {
			const modele = modeles.find((m) => !m.pour || m.pour === s.length) ?? { ...modeles[0], grace: undefined };
			const complete = s.length && s[0].rang === 1 && s.length === s[0].total && s.every((o) => fait.has(o.date));
			if (!complete || s[s.length - 1].date > aujourdhui) continue;
			n++;
			const date = s[s.length - 1].date;
			out.push({
				id: `serie:${p.id}:${s[0].date}`,
				genre: 'serie',
				// une neuvaine ou une octave se suit d'un jour à l'autre ; les samedis, les dimanches et les longues préparations font un retable
				forme: s.length <= 10 && lendemain(s[0].date) === s[1]?.date ? 'image' : 'retable',
				tableau: modele.tableau,
				titre: titreAu(modele.titre, date),
				verset: modele.verset,
				quete: `${p.titre}, ${s.length} sur ${s.length}`,
				date,
				debut: s[0].date,
				promesse: p.promesses?.trim() || modele.grace,
				fois: n,
				pratiqueId: p.id
			});
		}
	}
	return out;
}

/** Jours distincts, par ligne cochée ou par pratique. */
function joursPar<T extends { date: string }>(lignes: T[], cleDe: (l: T) => string): JoursParCle {
	const m = new Map<string, Set<string>>();
	for (const l of lignes) {
		const cle = cleDe(l);
		if (!m.has(cle)) m.set(cle, new Set());
		m.get(cle)!.add(l.date);
	}
	return m;
}

/** Mois entiers : la ligne « Dévotion du mois » cochée chaque jour d'un mois civil terminé. */
function deMois(liste: ElementListe[], parLigne: JoursParCle, aujourdhui: string): Couronne[] {
	const out: Couronne[] = [];
	const lignes = liste.filter((e) => e.titre?.startsWith('Dévotion du mois'));
	const parMois = new Map<string, number>();
	for (const e of lignes) {
		const jours = parLigne.get(e.id);
		if (!jours) continue;
		const mois = new Set([...jours.keys()].map((d) => d.slice(0, 7)));
		for (const m of [...mois].sort()) {
			const [an, mo] = m.split('-').map(Number);
			const n = new Date(an, mo, 0).getDate();
			const fin = `${m}-${String(n).padStart(2, '0')}`;
			if (fin >= aujourdhui) continue;
			let tous = true;
			for (let j = 1; j <= n && tous; j++) tous = jours.has(`${m}-${String(j).padStart(2, '0')}`);
			if (!tous) continue;
			const fois = (parMois.get(String(mo)) ?? 0) + 1;
			parMois.set(String(mo), fois);
			const [titre, verset, tableau] = MOIS[mo];
			out.push({
				id: `mois:${m}`,
				genre: 'mois',
				forme: 'couronne',
				tableau,
				titre: titreAu(titre, fin),
				verset,
				date: fin,
				fois,
				debut: `${m}-01`,
				quete: `${MOIS_DEVOTION[mo]?.nom ?? 'Dévotion du mois'} : chaque jour de ${NOMS_MOIS[mo].toLowerCase()} ${an}`
			});
		}
	}
	return out;
}

/** Constance : une ligne quotidienne cochée tant de jours de suite (chaque palier, une fois par suite). */
function deConstance(liste: ElementListe[], parLigne: JoursParCle, aujourdhui: string): Couronne[] {
	const out: Couronne[] = [];
	for (const e of liste) {
		if (!e.jours?.every(Boolean) || e.supprimeLe) continue;
		const jours = [...(parLigne.get(e.id)?.keys() ?? [])].filter((d) => d <= aujourdhui).sort();
		if (jours.length < PALIERS[0][0]) continue;
		const fois = new Map<number, number>();
		let debut = jours[0],
			long = 1;
		const verifier = (d: string) => {
			for (const [palier, titre, verset, tableau] of PALIERS) {
				if (long !== palier) continue;
				const n = (fois.get(palier) ?? 0) + 1;
				fois.set(palier, n);
				out.push({
					id: `constance:${e.id}:${palier}:${debut}`,
					genre: 'constance',
					forme: 'medaille',
					tableau: TABLEAUX[e.id] ?? tableau,
					titre: titreAu(titre, d),
					verset,
					date: d,
					fois: n,
					quete: `${e.titre}, ${palier} jours de suite`,
					debut
				});
			}
		};
		verifier(jours[0]);
		for (let i = 1; i < jours.length; i++) {
			if (jours[i] === lendemain(jours[i - 1])) long++;
			else {
				debut = jours[i];
				long = 1;
			}
			verifier(jours[i]);
		}
	}
	return out;
}

/** Lectures : chaque Évangile lu en entier (coches « lecture:Mt 5 »), puis les quatre. */
const EVANGILES: [abr: string, titre: string, verset: string, tableau: string][] = [
	['Mt', 'Disciple de saint Matthieu', 'Mt 28, 19-20', 'matthieu-caravage'],
	['Mc', 'Disciple de saint Marc', 'Mc 16, 15', 'ascension-dore'],
	['Lc', 'Disciple de saint Luc', 'Lc 21, 33', 'annonciation-gentileschi'],
	['Jn', 'Disciple de saint Jean', 'Jn 20, 31', 'thomas-caravage']
];
const TOUS_LES_EVANGILES: [verset: string, tableau: string] = ['Is 52, 7', 'transfiguration-raphael'];

/** Les versets et les tableaux que l'app peut montrer, pour les contrôles (couronnes.test.ts). */
export const MODELES = [
	...SERIES.map((m) => [m.verset, m.tableau]),
	...Object.values(MOIS).map((m) => m.slice(1)),
	...PALIERS.map((p) => p.slice(2)),
	...EVANGILES.map((e) => e.slice(2)),
	TOUS_LES_EVANGILES,
	...Object.values(TABLEAUX).map((t) => [PALIERS[0][2], t])
] as [verset: string, tableau: string][];

function deLectures(parLigne: JoursParCle): Couronne[] {
	const premierJour = (jours: Jours | undefined) => [...(jours?.keys() ?? [])].sort().at(0);
	const out: Couronne[] = [];
	const fins: string[] = [];
	for (const [abr, titre, verset, tableau] of EVANGILES) {
		const n = LIVRES[abr]?.chapitres ?? 0;
		const dates = Array.from({ length: n }, (_, i) => premierJour(parLigne.get(`lecture:${abr} ${i + 1}`)));
		if (!n || dates.some((d) => !d)) continue;
		const date = (dates as string[]).sort().at(-1)!;
		fins.push(date);
		out.push({
			id: `lecture:${abr}`,
			genre: 'lecture',
			forme: 'enluminure',
			tableau,
			titre,
			verset,
			date,
			fois: 1,
			quete: `${LIVRES[abr].nom} : les ${n} chapitres lus`
		});
	}
	if (fins.length === 4) {
		const date = fins.sort().at(-1)!;
		out.push({
			id: 'lecture:evangiles',
			genre: 'lecture',
			forme: 'enluminure',
			tableau: TOUS_LES_EVANGILES[1],
			titre: titreAu('Héraut de l’Évangile', date),
			verset: TOUS_LES_EVANGILES[0],
			date,
			fois: 1,
			quete: 'Les quatre Évangiles lus en entier'
		});
	}
	return out;
}

/** Ce dont les couronnes se déduisent : les jours de chaque pratique (`faits`) et de chaque ligne (`coches`). */
interface Donnees {
	pratiques: Pratique[];
	faits: JoursParCle;
	liste: ElementListe[];
	coches: JoursParCle;
	aujourdhui: string;
}
type Historique = Omit<Donnees, 'faits' | 'coches'> & { faits: Fait[]; coches: Coche[] };
const ranger = (h: Historique): Donnees => ({
	...h,
	faits: joursPar(h.faits, (f) => f.pratiqueId),
	coches: joursPar(h.coches, (c) => c.elementId)
});

/** Toutes les couronnes d'un historique donné ligne à ligne. */
export const couronnes = (h: Historique): Couronne[] => calculer(ranger(h));

function calculer(p: Donnees): Couronne[] {
	return [
		...deSeries(
			p.pratiques.filter((x) => !x.supprimeLe),
			p.faits,
			p.aujourdhui
		),
		...deMois(p.liste, p.coches, p.aujourdhui),
		...deConstance(p.liste, p.coches, p.aujourdhui),
		...deLectures(p.coches)
	].sort((a, b) => b.date.localeCompare(a.date));
}

/** Une quête commencée et encore sans faute : la couronne qui attend. */
export interface EnCours {
	id: string;
	genre: Genre;
	titre: string;
	quete: string;
	fait: number;
	total: number;
}

/** Quêtes en cours : séries sans jour manqué, mois commencé, Évangiles entamés. Un jour manqué l'efface. */
export const quetesEnCours = (h: Historique): EnCours[] => calculerEnCours(ranger(h));

function calculerEnCours(p: Donnees): EnCours[] {
	const out: EnCours[] = [];
	const { aujourdhui } = p;
	for (const pr of p.pratiques) {
		if (pr.supprimeLe || pr.type === 'roue') continue;
		const faits = new Set(p.faits.get(pr.id)?.keys());
		if (!faits.size) continue;
		const e = etat(pr, aujourdhui, faits);
		const passes = e.serie.filter((o) => o.date < aujourdhui);
		if (e.phase !== 'en_cours' || e.faites === e.serie.length || passes.some((o) => !faits.has(o.date))) continue;
		const m = SERIES.find((x) => x.re.test(pr.titre)) ?? SERIES[SERIES.length - 1];
		out.push({ id: pr.id, genre: 'serie', titre: titreAu(m.titre, aujourdhui), quete: pr.titre, fait: e.faites, total: e.serie.length });
	}
	const parLigne = p.coches;
	const [an, mo, jour] = aujourdhui.split('-').map(Number);
	// l'ancienne ligne et la nouvelle suivent le même mois : la mieux tenue compte, une seule fois
	let suivis = 0;
	for (const e of p.liste.filter((x) => x.titre?.startsWith('Dévotion du mois'))) {
		const jours = parLigne.get(e.id);
		const du = (j: number) => !!jours?.has(`${aujourdhui.slice(0, 7)}-${String(j).padStart(2, '0')}`);
		let n = 0;
		while (n < jour && du(n + 1)) n++;
		if (n >= jour - 1) suivis = Math.max(suivis, n);
	}
	if (suivis)
		out.push({
			id: 'mois',
			genre: 'mois',
			titre: titreAu(MOIS[mo][0], aujourdhui),
			quete: MOIS_DEVOTION[mo]?.nom ?? 'Dévotion du mois',
			fait: suivis,
			total: new Date(an, mo, 0).getDate()
		});
	for (const [abr, titre] of EVANGILES) {
		const total = LIVRES[abr]?.chapitres ?? 0;
		const fait = Array.from({ length: total }, (_, i) => parLigne.get(`lecture:${abr} ${i + 1}`)?.size).filter(Boolean).length;
		if (fait && fait < total) out.push({ id: `lecture:${abr}`, genre: 'lecture', titre, quete: LIVRES[abr].nom, fait, total });
	}
	return out.sort((a, b) => b.fait / b.total - a.fait / a.total);
}

/** Toutes les couronnes, d'après la base locale. */
export async function couronnesDeLaBase(aujourdhui: string): Promise<Couronne[]> {
	const d = await donneesDeLaBase(aujourdhui);
	// la Triple Couronne n'est plus une ligne de chaque jour (31 déc. 2026) : les couronnes de constance déjà gagnées restent
	const quittee = { id: 'prog:triple-couronne', titre: "Triple Couronne d'or du Sacré-Cœur", jours: Array(7).fill(true) } as ElementListe;
	return calculer({ ...d, liste: [...d.liste, quittee] });
}
export async function enCoursDeLaBase(aujourdhui: string): Promise<EnCours[]> {
	return calculerEnCours(await donneesDeLaBase(aujourdhui));
}

/** L'historique lu une seule fois par ouverture de l'app, puis tenu à jour (couronnes-memoire.ts). */
let memoire: Promise<{ faits: () => Promise<JoursParCle>; coches: () => Promise<JoursParCle> }> | undefined;
async function ouvrirMemoire() {
	const [{ db }, { memoireDesJours }] = await Promise.all([import('./db.ts'), import('./couronnes-memoire.ts')]);
	return { faits: memoireDesJours(db.faits, (f) => f.pratiqueId), coches: memoireDesJours(db.coches, (c) => c.elementId) };
}
async function donneesDeLaBase(aujourdhui: string): Promise<Donnees> {
	const { db } = await import('./db.ts');
	const tenue = await (memoire ??= ouvrirMemoire().catch((e) => ((memoire = undefined), Promise.reject(e))));
	const { lirePratiques } = await import('./jardin.ts');
	const { chargerProgramme } = await import('./programme/charger.ts');
	const [pratiques, faits, ancienne, coches, programme, reglages] = await Promise.all([
		lirePratiques(),
		tenue.faits(),
		db.liste.toArray(),
		tenue.coches(),
		chargerProgramme(),
		db.programme.toArray()
	]);
	// lignes du programme unique (les coches anciennes restent sur l'ancienne liste : leurs couronnes gardent leur nom)
	const TOUS = [true, true, true, true, true, true, true];
	const ligne = (id: string, titre: string, quotidienne: boolean): ElementListe =>
		({ id, titre, jours: quotidienne ? TOUS : TOUS.map(() => false), actif: true }) as ElementListe;
	const entrees = [...(programme?.entrees ?? []), ...reglages.flatMap((r) => (r.entree ? [r.entree] : []))];
	const nouvelles = [
		...entrees.filter((e) => e.page).map((e) => ligne(e.id, e.titre, !e.quand)),
		// le mois se suit désormais par la méditation du jour, lue chaque jour du mois
		ligne('lec:meditation', 'Dévotion du mois : méditation du jour', true)
	];
	return { pratiques, faits, liste: [...ancienne, ...nouvelles], coches, aujourdhui };
}

/** Couronnes déjà montrées (sur cet appareil). */
export async function vues(): Promise<Set<string>> {
	const { db } = await import('./db.ts');
	return new Set(((await db.meta.get('couronnes-vues'))?.valeur as string[] | undefined) ?? []);
}
export async function marquerVue(id: string): Promise<void> {
	const { db } = await import('./db.ts');
	const v = await vues();
	v.add(id);
	await db.meta.put({ cle: 'couronnes-vues', valeur: [...v] });
}
