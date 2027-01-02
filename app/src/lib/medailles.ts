/**
 * Le catalogue des médailles (docs/conception/COURONNES_2027-01.md, § 2 et § 9) : pour chaque dévotion, ce qui se compte, ses
 * paliers, son titre, son verset et son tableau. Tout se déduit des coches déjà enregistrées ; fonctions pures.
 * Les longues durées comptent les jours priés au total : un jour sans prière n'ajoute rien et n'enlève rien. Les neuvaines, les
 * octaves et les temps liturgiques se mènent entiers.
 * Les titres sont des mots de mise en page. Une médaille cachée ne s'annonce nulle part avant d'être reçue.
 */
import type { JourDeLAnnee } from './calendrier.ts';
import type { Couronne, EnCours, Forme, Genre } from './couronnes.ts';
import type { JoursParCle } from './couronnes-memoire.ts';
import { LIVRES } from './livres-bible.ts';
import { vaut } from './programme/quand.ts';
import type { Quand } from './programme/types.ts';

/** Des jours à tenir ensemble (une neuvaine, un Carême) ; `assez` : combien suffisent, quand ce n'est pas tous. */
export interface Groupe {
	dates: string[];
	assez?: number;
}
/** Ce que le calendrier et le programme disent des jours à tenir, année par année (`reperesDe`). */
export type Reperes = Record<string, string[][]>;

export type Email = 'rubis' | 'lapis' | 'vert' | 'ame';

interface Commun {
	cle: string;
	/** La dévotion, dite en clair. */
	devotion: string;
	titre: string;
	forme: Forme;
	verset: string;
	tableau: string;
	/** Médaille : à qui va la prière. */
	email?: Email;
	cachee?: true;
	/** Parole attachée à la prière par le livre d'où elle vient, montrée au dernier palier. */
	promesse?: string;
}
/** Un compte : la date de chaque unité, dans l'ordre (un jour prié, un chapelet, un chapitre) ; un palier en demande tant. */
interface ACompter extends Commun {
	unites: (h: Histoire) => string[];
	paliers: number[];
	/** Ce que l'on compte, au pluriel ; rien pour une chose faite une seule fois. */
	mots?: string;
}
/** Une suite de jours à mener entière, et que l'on peut refaire : chaque fois donne la même image. */
interface AMener extends Commun {
	groupes: (h: Histoire) => Groupe[];
	tient: (h: Histoire, date: string) => boolean;
}
export type Medaille = ACompter | AMener;

const J = 86400000;
export const plus = (d: string, n: number) => new Date(Date.parse(d + 'T12:00:00Z') + n * J).toISOString().slice(0, 10);
const jourSemaine = (d: string) => new Date(d + 'T12:00:00Z').getUTCDay();

/** L'historique, tel que le catalogue l'interroge. */
export class Histoire {
	private priere?: { dates: string[]; jours: Set<string> };
	constructor(
		private coches: JoursParCle,
		private faits: JoursParCle,
		readonly reperes: Reperes,
		/** Neuvaines du plan et mois entiers déjà achevés (couronnes.ts). */
		readonly achevees: Couronne[],
		readonly aujourdhui: string
	) {}
	fait(cle: string, date: string, fois = 1): boolean {
		return (this.coches.get(cle)?.get(date)?.n ?? 0) >= fois;
	}
	/** Jours distincts où l'une de ces lignes est cochée. */
	jours(...cles: string[]): string[] {
		const s = new Set(cles.flatMap((c) => [...(this.coches.get(c)?.keys() ?? [])]));
		return [...s].filter((d) => d <= this.aujourdhui).sort();
	}
	/** Chaque coche compte : deux chapelets le même jour font deux. */
	chaque(convient: (cle: string) => boolean): string[] {
		const out: string[] = [];
		for (const [cle, jours] of this.coches) {
			if (!convient(cle)) continue;
			for (const d of jours.keys()) if (d <= this.aujourdhui) for (let i = jours.get(d)!.n; i > 0; i--) out.push(d);
		}
		return out.sort();
	}
	/** Jours où quelque chose a été prié ou lu. */
	prie(): string[] {
		return this.tous().dates;
	}
	aPrie(date: string): boolean {
		return this.tous().jours.has(date);
	}
	private tous() {
		if (!this.priere) {
			const jours = new Set<string>();
			for (const m of [this.coches, this.faits])
				for (const j of m.values()) for (const d of j.keys()) if (d <= this.aujourdhui) jours.add(d);
			this.priere = { dates: [...jours].sort(), jours };
		}
		return this.priere;
	}
}

// ---- ce qui se compte ----

const lignes =
	(...cles: string[]) =>
	(h: Histoire) =>
		h.jours(...cles);
/** Un seul jour par mois, ou par année. */
const unPar = (dates: string[], longueur: 4 | 7) => dates.filter((d, i) => !i || dates[i - 1].slice(0, longueur) !== d.slice(0, longueur));

/** Ajouté à la clé des Matines dites entre minuit et quatre heures (`clesDe`, couronnes.ts). */
export const NUIT = '#nuit';
const HEURES = ['matines', 'laudes', 'prime', 'tierce', 'sexte', 'none', 'vepres', 'complies'];
const OFFICES = ['lec:office', 'lec:parvum', 'lec:romain'];
/** Jours où les huit heures d'un office sont dites. */
const officeEntier = (h: Histoire, office: string) =>
	h.jours(`${office}:matines`).filter((d) => HEURES.every((x) => h.fait(`${office}:${x}`, d)));
/** Suites de sept jours, du dimanche au samedi ; datées du samedi. */
const semaines = (dimanches: string[], tient: (date: string, jour: number) => boolean) =>
	dimanches.filter((d) => jourSemaine(d) === 0 && HEURES.slice(1).every((_, i) => tient(plus(d, i), i))).map((d) => plus(d, 6));

/** Les chapitres d'un ou de plusieurs livres, chacun au jour où il a été lu d'abord. */
const ABR = Object.keys(LIVRES);
const duAu = (a: string, b: string) => ABR.slice(ABR.indexOf(a), ABR.indexOf(b) + 1);
const chapitres = (livres: string[]) => livres.reduce((n, l) => n + LIVRES[l].chapitres, 0);
const lus = (livres: string[]) => (h: Histoire) =>
	livres.flatMap((l) => Array.from({ length: LIVRES[l].chapitres }, (_, i) => h.jours(`lecture:${l} ${i + 1}`).slice(0, 1)).flat()).sort();

/** Les jours où l'on a prié sept fois, après trente jours sans rien. */
function retours(h: Histoire): string[] {
	const p = h.prie();
	const i = p.findIndex((d, k) => k > 0 && plus(p[k - 1], 30) < d);
	return i > 0 && p[i + 6] ? [p[i + 6]] : [];
}

const QUOTIDIENNES = ['prog:priere-du-matin', 'prog:angelus', 'prog:chapelet', 'prog:priere-du-soir'];
const DEVOTIONS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'].map((j) => `prog:devotion-${j}`);

// ---- les jours à tenir ----

const repere =
	(nom: string, assez?: number) =>
	(h: Histoire): Groupe[] =>
		(h.reperes[nom] ?? []).map((dates) => ({ dates, assez }));
const prier = (h: Histoire, d: string) => h.aPrie(d);
const matinEtSoir = (h: Histoire, d: string) => h.fait(QUOTIDIENNES[0], d) && h.fait(QUOTIDIENNES[3], d);
/** Les mêmes jours de chaque année civile. */
const chaqueAnnee =
	(premier: string, n: number) =>
	(h: Histoire): Groupe[] =>
		unPar(h.prie(), 4).map((d) => ({ dates: Array.from({ length: n }, (_, i) => plus(`${d.slice(0, 4)}-${premier}`, i)) }));

const JOURS = 'jours';
const ANNEES = 'années';
/** Cent jours, un an, trois ans, sept ans : toujours des jours priés, au total. */
const LONGS = [100, 365, 1095, 2555];
/** Un trimestre, un an, trois ans. */
const SEMAINES = [12, 52, 156];

type Sans<T> = Omit<T, 'cle' | 'devotion' | 'titre' | 'verset' | 'tableau' | 'forme'>;
type Ligne = [cle: string, devotion: string, titre: string, verset: string, tableau: string];
const faire =
	(forme: Forme) =>
	<T extends Sans<ACompter> | Sans<AMener>>([cle, devotion, titre, verset, tableau]: Ligne, reste: T) =>
		({ cle, devotion, titre, verset, tableau, forme, ...reste }) as Medaille;
const medaille = faire('medaille');
const retable = faire('retable');
const image = faire('image');
const enluminure = faire('enluminure');
const couronne = faire('couronne');

const livre = (l: Ligne, livres: string[], cachee?: true) => enluminure(l, { unites: lus(livres), paliers: [chapitres(livres)], cachee });
const neuvaine = (l: Ligne, entree: string, assez?: number, forme = image, cachee?: true) =>
	forme(l, { groupes: repere(entree, assez), tient: (h: Histoire, d: string) => h.fait(entree, d), cachee });

export const CATALOGUE: Medaille[] = [
	// prières de chaque jour
	medaille(['matin', 'Prière du matin', 'Sentinelle du matin', 'Ps 5, 4 | 5, 4-5', 'bon-pasteur-murillo'], {
		unites: lignes('prog:priere-du-matin'),
		paliers: LONGS,
		mots: JOURS
	}),
	medaille(['soir', 'Prière du soir', 'Hôte d’Emmaüs', 'Lc 24, 29', 'emmaus-velazquez'], {
		unites: lignes('prog:priere-du-soir'),
		paliers: LONGS,
		mots: JOURS,
		email: 'vert'
	}),
	medaille(['angelus', 'Angélus, trois fois le jour', 'Écho de l’Ange', 'Lc 1, 38', 'annonciation-murillo'], {
		unites: (h) => h.jours('prog:angelus').filter((d) => h.fait('prog:angelus', d, 3)),
		paliers: LONGS,
		mots: JOURS,
		email: 'lapis'
	}),
	medaille(['chapelet', 'Chapelet', 'Fidèle du Rosaire', 'Lc 1, 42', 'rosaire-murillo'], {
		unites: (h) => h.chaque((c) => c === 'prog:chapelet'),
		paliers: [100, 1000, 3000, 7000],
		mots: 'fois',
		email: 'lapis'
	}),
	medaille(['petite-couronne', 'Petite couronne de la sainte Vierge', 'Au service de la Reine', 'Ap 12, 1', 'vierge-bouguereau'], {
		unites: lignes('prog:petite-couronne'),
		paliers: LONGS,
		mots: JOURS,
		email: 'lapis'
	}),
	medaille(['saint-michel', 'Chapelet de saint Michel', 'Sous l’étendard de saint Michel', 'Ap 12, 7-8', 'michel-reni'], {
		unites: lignes('prog:couronne-angelique'),
		paliers: LONGS,
		mots: JOURS,
		email: 'vert'
	}),
	// ni promesse, ni palier d'un an : monitum du Saint-Office, 28 janvier 1954
	medaille(['brigitte', 'Quinze oraisons de sainte Brigitte', 'Au pied du Crucifié', 'Is 53, 4', 'crucifixion-velazquez'], {
		unites: lignes('prog:brigitte'),
		paliers: [100, 500, 1095],
		mots: JOURS
	}),
	medaille(['plaies', 'Salut à toutes les plaies de Jésus', 'Les roses des saintes Plaies', 'Is 53, 5', 'resurrection-seghers'], {
		unites: (h) => h.chaque((c) => c === 'prog:salut-plaies'),
		// 5 466 : le nombre que donne le livre (cinq fois par jour pendant trois ans)
		paliers: [500, 1825, 5466],
		mots: 'saluts',
		promesse:
			'« La bienheureuse Gertrude, ayant récité 5466 fois la prière suivante, pour saluer chacune des plaies du corps adorable de Jésus, Jésus lui apparut, ayant sur chacune de ses plaies une fleur qui brillait de l’éclat de l’or, et il dit à la Sainte : C’est en ce ravissant état que je t’apparaîtrai à l’heure de la mort, c’est de cette gloire dont tu as revêtu mes plaies, en les saluant, que je couvrirai toutes les souillures de tes péchés et que je les effacerai. J’en userai de même envers tous ceux qui salueront, avec le même amour et la même dévotion, chacune de mes plaies, en récitant cette prière ou une autre semblable. » (Prières de sainte Gertrude, trad. Denis, 11e éd., Paris, Lethielleux, p. 120-122.)'
	}),
	medaille(['cordon', 'À saint Joseph, pour la pureté', 'Le lis de saint Joseph', 'Mt 5, 8', 'joseph-kupelwieser'], {
		unites: lignes('prog:cordon-gloria', 'prog:purete-saint-joseph', 'prog:devotion-mercredi'),
		paliers: LONGS,
		mots: JOURS,
		email: 'vert'
	}),
	medaille(['journee', 'Matin, Angélus, chapelet et soir', 'Du matin jusqu’au soir', 'Ps 113, 3 | 112, 3', 'couronnement-velazquez'], {
		unites: (h) => h.jours('prog:priere-du-matin').filter((d) => QUOTIDIENNES.every((l) => h.fait(l, d, l === 'prog:angelus' ? 3 : 1))),
		paliers: [1, 40, 365, 1000],
		mots: 'jours entiers'
	}),
	medaille(['priere', 'Jours de prière', 'Vers la sainte montagne', 'Ps 84, 6 | 83, 6', 'fuite-maratta'], {
		unites: (h) => h.prie(),
		paliers: [100, 1000, 2500, 5000],
		mots: JOURS
	}),
	medaille(['jaculatoires', 'Oraisons jaculatoires', 'Priez sans cesse', '1 Th 5, 17', 'therese-rubens'], {
		unites: (h) => h.chaque((c) => c.startsWith('jac:')),
		paliers: [100, 1000, 10000],
		mots: 'fois'
	}),

	// chaque semaine
	...(
		[
			['dimanche', 'Dévotion du dimanche : la très sainte Trinité', 'Gloire à la Trinité', '2 Co 13, 13', 'trinite-ribera', 'rubis'],
			['lundi', 'Dévotion du lundi : les âmes du purgatoire', 'Secours des âmes souffrantes', 'Jb 19, 21', 'carmel-aguilera', 'ame'],
			[
				'mardi',
				'Dévotion du mardi : les saints Anges',
				'Sous la garde des saints Anges',
				'Ps 91, 11 | 90, 11',
				'ange-gardien-murillo',
				'vert'
			],
			['mercredi', 'Dévotion du mercredi : saint Joseph', 'À l’atelier de Nazareth', 'Mt 13, 55', 'joseph-reni', 'vert'],
			['jeudi', 'Dévotion du jeudi : le Saint-Sacrement', 'Lampe du Tabernacle', 'Jn 6, 35', 'hostie-ingres', 'rubis'],
			['vendredi', 'Dévotion du vendredi : la Passion', 'Sur le chemin du Calvaire', 'Ga 6, 14', 'descente-rubens', 'rubis'],
			['samedi', 'Dévotion du samedi : la sainte Vierge', 'Fidèle du samedi', 'Pr 8, 34-35', 'vierge-raphael-2', 'lapis']
		] as [...Ligne, Email][]
	).map(([jour, devotion, titre, verset, tableau, email]) =>
		medaille([jour, devotion, titre, verset, tableau], {
			unites: lignes(`prog:devotion-${jour}`),
			paliers: SEMAINES,
			mots: `${jour}s`,
			email
		})
	),
	medaille(['semaine', 'Les sept dévotions d’une même semaine', 'La semaine sanctifiée', 'Ps 118, 24 | 117, 24', 'trinite-balen-2'], {
		unites: (h) => semaines(h.jours(DEVOTIONS[0]), (d, j) => h.fait(DEVOTIONS[j], d)),
		paliers: [1, 12, 52],
		mots: 'semaines'
	}),
	medaille(['heure-sainte', 'Heure sainte', 'Veille à Gethsémani', 'Mt 26, 40-41', 'agonie-chasseriau'], {
		unites: lignes('prog:heure-sainte'),
		paliers: [1, 12, 52],
		mots: 'fois'
	}),
	medaille(['recollection', 'Récollection du mois', 'Le silence du désert', 'Mc 6, 31', 'madeleine-la-tour'], {
		unites: (h) => unPar(h.jours('prog:recollection'), 7),
		paliers: [1, 12, 36],
		mots: 'mois'
	}),

	// offices
	...(
		[
			['office', 'Petit bréviaire du Sacré-Cœur', 'Cantique du Cœur de Jésus', 'Ps 119, 164 | 118, 164', 'cecile-raphael', 'rubis'],
			['parvum', 'Petit office de la sainte Vierge', 'Choriste de Notre-Dame', 'Ps 95, 2 | 94, 2', 'vierge-sixtine-raphael', 'lapis'],
			['romain', 'Bréviaire romain', 'Voix de l’Église', 'Ps 150, 6', 'benoit-zurbaran', 'rubis']
		] as [...Ligne, Email][]
	).map(([office, devotion, titre, verset, tableau, email]) =>
		medaille([office, `${devotion}, les huit heures`, titre, verset, tableau], {
			unites: (h) => officeEntier(h, `lec:${office}`),
			paliers: [1, 30, 100, 365],
			mots: JOURS,
			email
		})
	),
	medaille(['semaine-office', 'Un office entier, du dimanche au samedi', 'Semaine de louange', 'Ps 104, 33 | 103, 33', 'lucie-zurbaran'], {
		unites: (h) => OFFICES.flatMap((o) => semaines(officeEntier(h, o), (d) => HEURES.every((x) => h.fait(`${o}:${x}`, d)))).sort(),
		paliers: [1, 12],
		mots: 'semaines',
		email: 'vert'
	}),
	medaille(['complies', 'Complies', 'Dans la paix du soir', 'Ps 4, 9 | 4, 9-10', 'dormition-saraceni'], {
		unites: lignes(...OFFICES.map((o) => `${o}:complies`)),
		paliers: [40, 365],
		mots: 'soirs',
		email: 'vert'
	}),

	// lectures
	enluminure(['meditation', 'Méditation du jour', 'Arbre planté près des eaux', 'Ps 1, 3', 'vierge-sassoferrato'], {
		unites: lignes('lec:meditation'),
		paliers: LONGS,
		mots: JOURS
	}),
	enluminure(['evangile', 'Évangile du jour', 'La Parole gardée', 'Lc 11, 28', 'visitation-champaigne'], {
		unites: lignes('lec:ecriture'),
		paliers: LONGS,
		mots: JOURS
	}),
	enluminure(['somme', 'Somme théologique', 'À l’école de saint Thomas', 'Sg 7, 7', 'thomas-aquin-zurbaran'], {
		unites: lignes('lec:doctrine'),
		paliers: [40, 365, 1000, 3000],
		mots: JOURS
	}),
	enluminure(['saint', 'Office et vie du saint', 'Dans la nuée des témoins', 'He 12, 1-2', 'basile-subleyras'], {
		unites: lignes('lec:saint'),
		paliers: LONGS,
		mots: JOURS
	}),
	livre(['actes', 'Les Actes des Apôtres', 'Témoin des premiers jours', 'Ac 2, 42', 'pentecote-maino'], ['Ac']),
	livre(['paul', 'Les quatorze épîtres de saint Paul', 'Élève de saint Paul', '2 Tm 4, 7-8', 'paul-caravage'], duAu('Rm', 'He')),
	livre(['nouveau-testament', 'Le Nouveau Testament', 'Scribe du Royaume', 'Mt 13, 52', 'pierre-reni'], duAu('Mt', 'Ap')),
	livre(['psaumes', 'Les cent cinquante psaumes', 'Harpe de David', 'Ps 108, 3 | 107, 3', 'cecile-gentileschi'], ['Ps']),
	livre(['loi', 'Les cinq livres de Moïse', 'Lampe devant mes pas', 'Ps 119, 105 | 118, 105', 'docteurs-ingres'], duAu('Gn', 'Dt')),
	livre(['sagesse', 'Les sept livres de la Sagesse', 'En quête de la Sagesse', 'Sg 6, 12 | 6, 13', 'mages-tiepolo'], duAu('Jb', 'Si')),
	livre(['prophetes', 'Les prophètes', 'À l’écoute des prophètes', 'Lc 24, 27', 'transfiguration-raphael'], duAu('Is', 'Ml')),
	livre(['bible', 'La Bible entière', 'Trésor de l’Écriture', '2 Tm 3, 16-17', 'augustin-coello'], ABR),
	livre(['job', 'Le livre de Job', 'Sur la cendre avec Job', 'Jb 1, 20-21', 'vallee-dore'], ['Jb'], true),
	livre(['tobie', 'Le livre de Tobie', 'En route avec Raphaël', 'Tb 12, 15', 'ange-gardien-murillo'], ['Tb'], true),
	livre(['cantique', 'Le Cantique des cantiques', 'Jardin fermé', 'Ct 4, 12', 'immaculee-reni'], ['Ct'], true),
	livre(['jonas', 'Le livre de Jonas', 'Trois jours dans l’abîme', 'Jon 2, 3', 'deploration-dominiquin'], ['Jon'], true),
	livre(
		['machabees', 'Les deux livres des Machabées', 'Pour les lois de nos pères', '2 M 7, 2', 'innocents-cogniet'],
		['1 M', '2 M'],
		true
	),
	livre(['apocalypse', 'L’Apocalypse', 'Venez, Seigneur Jésus', 'Ap 22, 20', 'immaculee-murillo'], ['Ap'], true),

	// séries du programme (celles du plan : couronnes.ts)
	neuvaine(
		['berchmans', 'Cinq dimanches de saint Jean Berchmans', 'Fidèle dans les petites choses', 'Lc 16, 10', 'docteurs-ingres'],
		'prog:cinq-dimanches-berchmans',
		undefined,
		retable
	),
	neuvaine(
		['stanislas', 'Dix dimanches de saint Stanislas Kostka', 'Vers les choses d’en haut', 'Col 3, 1-4', 'assomption-reni'],
		'prog:dix-dimanches-stanislas',
		undefined,
		retable
	),
	neuvaine(
		['trentaine', 'Trente jours à la sainte Vierge, en mai', 'Trente jours avec Marie', 'Jn 2, 5', 'vierge-bouguereau'],
		'prog:trentaine-sainte-vierge',
		30,
		couronne
	),
	neuvaine(
		['mois-joseph', 'Mois de saint Joseph', 'Maison de saint Joseph', 'Gn 41, 55', 'joseph-kupelwieser'],
		'prog:mois-saint-joseph',
		undefined,
		couronne
	),

	// neuvaines et octaves du programme
	neuvaine(
		['neuvaine-esprit', 'Neuvaine au Saint-Esprit', 'Temple de l’Esprit-Saint', '1 Co 6, 19', 'pentecote-maino'],
		'prog:neuvaine-saint-esprit',
		9
	),
	neuvaine(
		['neuvaine-face', 'Neuvaine de la sainte Face', 'Le voile de Véronique', 'Ps 27, 8 | 26, 8', 'face-fetti'],
		'prog:neuvaine-sainte-face'
	),
	neuvaine(
		['neuvaine-fete-dieu', 'Neuvaine avant la Fête-Dieu', 'Convive du Cénacle', 'Lc 22, 19', 'cene-champaigne'],
		'prog:neuvaine-fete-dieu'
	),
	neuvaine(
		['neuvaine-anne', 'Neuvaine à sainte Anne', 'À l’école de sainte Anne', 'Pr 1, 8-9', 'anne-murillo'],
		'prog:neuvaine-sainte-anne'
	),
	neuvaine(
		['neuvaine-xavier', 'Neuvaine à saint François-Xavier', 'Jusqu’aux extrémités de la terre', 'Ac 1, 8', 'ascension-dore'],
		'prog:neuvaine-saint-francois-xavier'
	),
	neuvaine(
		['neuvaine-assise', 'Neuvaine à saint François d’Assise', 'Pauvre avec saint François', 'Mt 5, 3', 'francois-carracci'],
		'prog:neuvaine-saint-francois'
	),
	neuvaine(
		['neuvaine-purification', 'Neuvaine de la Purification', 'Cierge de la Chandeleur', 'Lc 2, 32', 'presentation-champaigne'],
		'prog:neuvaine-purification'
	),
	neuvaine(
		['neuvaine-annonciation', 'Neuvaine de l’Annonciation', 'Témoin du Fiat', 'Is 7, 14', 'annonciation-gentileschi'],
		'prog:neuvaine-annonciation'
	),
	neuvaine(
		['octave-immaculee', 'Octave de l’Immaculée Conception', 'Huit jours d’action de grâces', 'Ct 4, 7', 'immaculee-murillo'],
		'prog:octave-immaculee-conception'
	),
	image(['neuvaine-vendredi', 'Neuvaine avant le premier vendredi', 'Préparer les voies', 'Lc 3, 4', 'thomas-caravage'], {
		unites: (h) => menes(h, repere('prog:neuvaine-premier-vendredi')(h), (d) => h.fait('prog:neuvaine-premier-vendredi', d)),
		paliers: [1, 9],
		mots: 'neuvaines'
	}),
	neuvaine(
		[
			'auxiliaires',
			'Les neuvaines aux saints Auxiliaires, toutes la même année',
			'L’escorte des Auxiliaires',
			'He 13, 7',
			'georges-raphael'
		],
		'prog:neuvaine-saints-auxiliaires',
		undefined,
		image,
		true
	),
	image(['neuvaines', 'Neuvaines différentes menées jusqu’au bout', 'Persévérance au Cénacle', 'Ac 1, 14', 'assomption-poussin'], {
		unites: neuvainesDifferentes,
		paliers: [9, 18],
		mots: 'neuvaines'
	}),

	// mois et temps liturgiques
	couronne(['annee', 'Les douze mois de dévotion', 'Couronne de l’année', 'Ps 65, 12 | 64, 12', 'couronnement-velazquez'], {
		unites: (h) =>
			[
				...new Map(
					h.achevees
						.filter((c) => c.genre === 'mois')
						.sort((a, b) => b.date.localeCompare(a.date))
						.map((c) => [c.date.slice(5, 7), c.date])
				).values()
			].sort(),
		paliers: [12],
		mots: 'mois'
	}),
	retable(['avent', 'L’Avent, matin et soir', 'Veille de l’Avent', 'Rm 13, 11', 'nativite-barocci'], {
		groupes: repere('avent'),
		tient: matinEtSoir
	}),
	retable(['careme', 'Le Carême, des Cendres au Samedi saint', 'Quarante jours au désert', 'Jl 2, 12', 'jean-baptiste-murillo'], {
		groupes: repere('careme'),
		tient: prier
	}),
	retable(['triduum', 'Jeudi, Vendredi et Samedi saints, matin et soir', 'Veille au tombeau', 'Mt 27, 61', 'tombeau-ciseri'], {
		groupes: repere('triduum'),
		tient: matinEtSoir
	}),
	image(['octave-paques', 'L’octave de Pâques', 'Témoin du matin de Pâques', 'Mc 16, 6', 'saintes-femmes-bouguereau'], {
		groupes: repere('octave-paques'),
		tient: prier
	}),
	retable(['temps-pascal', 'Le Regina cæli, tout le Temps pascal', 'Cinquante jours de joie', 'Ph 4, 4', 'ascension-dore'], {
		groupes: repere('temps-pascal'),
		tient: (h, d) => h.fait('prog:angelus', d)
	}),
	image(['defunts', 'La prière du soir, du 1er au 8 novembre', 'Lumière des défunts', '2 M 12, 45-46', 'carmel-aguilera'], {
		groupes: chaqueAnnee('11-01', 8),
		tient: (h, d) => h.fait('prog:priere-du-soir', d)
	}),
	retable(['quatre-temps', 'Les douze jours des Quatre-Temps', 'Les quatre saisons offertes', 'Mt 9, 38', 'andre-batoni'], {
		groupes: repere('quatre-temps'),
		tient: prier,
		cachee: true
	}),
	image(['rogations', 'Les trois jours des Rogations', 'Les semailles des Rogations', 'Ps 126, 5 | 125, 5', 'repos-poerson'], {
		groupes: repere('rogations'),
		tient: prier,
		cachee: true
	}),
	image(['noel', 'Le jour de Noël', 'Avec les bergers de Bethléem', 'Lc 2, 20', 'bergers-murillo'], {
		unites: (h) => h.prie().filter((d) => d.endsWith('-12-25')),
		paliers: [3, 7],
		mots: ANNEES,
		cachee: true
	}),

	// cachées
	image(['nuit', 'Matines dans la nuit', 'Au milieu de la nuit', 'Ps 119, 62 | 118, 62', 'nouveau-ne-la-tour'], {
		unites: lignes(...OFFICES.map((o) => `${o}:matines${NUIT}`)),
		paliers: [1, 9],
		mots: 'nuits',
		cachee: true
	}),
	image(['triple-tresse', 'Les trois chapelets le même jour', 'Triple tresse', 'Qo 4, 12', 'rosaire-tiepolo-2'], {
		unites: (h) => h.jours('prog:chapelet').filter((d) => h.fait('prog:petite-couronne', d) && h.fait('prog:couronne-angelique', d)),
		paliers: [1, 33],
		mots: JOURS,
		cachee: true
	}),
	image(
		['passage', 'Te Deum du 31 décembre, Veni Creator du 1er janvier', 'D’une année à l’autre', 'Ps 90, 1 | 89, 1', 'trinite-balen-2'],
		{
			unites: (h) => h.jours('prog:veni-creator-1er-janvier').filter((d) => h.fait('prog:te-deum-31-decembre', plus(d, -1))),
			paliers: [1, 7],
			mots: ANNEES,
			cachee: true
		}
	),
	image(['bissexte', 'Une prière le 29 février', 'Le jour donné en plus', 'Ep 5, 15-16', 'mages-tiepolo'], {
		unites: (h) => h.prie().filter((d) => d.endsWith('-02-29')),
		paliers: [1],
		cachee: true
	}),
	// la carte ne dit ni l'absence ni sa durée
	image(['retour', 'Sept jours de prière', 'Dans la maison du Père', 'Lc 15, 20', 'prodigue-batoni'], {
		unites: retours,
		paliers: [1],
		cachee: true
	}),
	image(['bapteme', 'Anniversaire du baptême', 'La robe du baptême', 'Ga 3, 27', 'bapteme-reni'], {
		unites: (h) => unPar(h.jours('prog:ceremonies-bapteme-anniversaire'), 4),
		paliers: [1, 3, 7],
		mots: ANNEES,
		cachee: true
	}),
	retable(['supplique', 'Supplique du 27', 'Rayons des mains de Marie', 'He 4, 16', 'immaculee-murillo-prado'], {
		unites: (h) => unPar(h.jours('prog:supplique-medaille-miraculeuse'), 7),
		paliers: [12],
		mots: 'mois',
		cachee: true
	}),
	image(['apotres', 'Une prière à chaque fête d’apôtre, toute une année', 'Sur les douze fondations', 'Ap 21, 14', 'pierre-reni'], {
		groupes: repere('apotres'),
		tient: prier,
		cachee: true
	}),
	image(['jeudi-saint', 'L’heure sainte du Jeudi saint', 'Une heure avec moi', 'Lc 22, 43-44', 'agonie-delacroix'], {
		unites: (h) => (h.reperes['jeudi-saint'] ?? []).flat().filter((d) => h.fait('prog:heure-sainte', d)),
		paliers: [1, 3],
		mots: ANNEES,
		cachee: true
	}),
	image(['antiennes', 'Les Vêpres, du 17 au 23 décembre', 'Les sept appels', 'Is 45, 8', 'nativite-lotto'], {
		groupes: chaqueAnnee('12-17', 7),
		tient: (h, d) => OFFICES.some((o) => h.fait(`${o}:vepres`, d)),
		cachee: true
	}),

	// saints de France (propre-de-france.ts)
	image(
		[
			'jeanne',
			'La fête de sainte Jeanne d’Arc, patronne de la France',
			'Sous la bannière de sainte Jeanne d’Arc',
			'Ps 20, 6 | 19, 6-7',
			'jeanne-matejko'
		],
		{
			// sa fête, même remise, ou sa solennité : une année compte une fois
			unites: (h) => (h.reperes.jeanne ?? []).flatMap((an) => an.filter((d) => h.fait('lec:saint', d)).slice(0, 1)),
			paliers: [1, 3, 7],
			mots: ANNEES
		}
	),
	image(['martin', 'La fête de saint Martin, évêque de Tours', 'La moitié du manteau', 'Mt 25, 40', 'martin-van-dyck'], {
		unites: (h) => h.jours('lec:saint').filter((d) => d.endsWith('-11-11')),
		paliers: [1, 3, 7],
		mots: ANNEES,
		cachee: true
	}),
	retable(['france', 'Les fêtes de la France, une même année', 'Heureuse la nation', 'Ps 33, 12 | 32, 12', 'louis-signol'], {
		groupes: repere('france'),
		tient: (h, d) => h.fait('lec:saint', d)
	})
];

/** Lignes qui ont leur médaille : les paliers communs (couronnes.ts, `deConstance`) ne s'y ajoutent plus. */
export const LIGNES_A_MEDAILLE = new Set([
	...QUOTIDIENNES,
	'prog:petite-couronne',
	'prog:couronne-angelique',
	'prog:brigitte',
	'prog:salut-plaies',
	'prog:cordon-gloria',
	'prog:purete-saint-joseph',
	'lec:meditation'
]);

// ---- calcul ----

/** La date où un groupe est tenu, ou rien. */
function tenu(g: Groupe, tient: (d: string) => boolean): string | undefined {
	const faits = g.dates.filter(tient);
	return g.dates.length && faits.length >= (g.assez ?? g.dates.length) ? faits[(g.assez ?? g.dates.length) - 1] : undefined;
}
const menes = (h: Histoire, groupes: Groupe[], tient: (d: string) => boolean) =>
	groupes.flatMap((g) => tenu(g, tient) ?? []).filter((d) => d <= h.aujourdhui);

/** Chaque neuvaine une seule fois, au jour où elle s'est achevée d'abord : celles du programme et celles du plan. */
function neuvainesDifferentes(h: Histoire): string[] {
	const premieres = new Map<string, string>();
	const poser = (cle: string, date: string) => {
		if (!(premieres.get(cle)! <= date)) premieres.set(cle, date);
	};
	for (const m of CATALOGUE)
		if (m.cle.startsWith('neuvaine-') && 'groupes' in m) for (const d of menes(h, m.groupes(h), (x) => m.tient(h, x))) poser(m.titre, d);
	for (const c of h.achevees)
		if (c.genre === 'serie' && /^neuvaine/i.test(c.quete)) poser(c.titre === 'Temple de l’Esprit-Saint' ? c.titre : c.quete, c.date);
	return [...premieres.values()].sort();
}

const GENRES: Record<Forme, Genre> = { medaille: 'constance', retable: 'serie', image: 'serie', enluminure: 'lecture', couronne: 'mois' };
const ANS: Record<number, string> = { 1095: ' (trois ans)', 2555: ' (sept ans)' };
export const nombre = (n: number) => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0');
/** « 1 095 jours (trois ans) » ; rien la première fois : le nom suffit. */
export const palierEnClair = (m: Medaille, n: number): string =>
	'mots' in m && m.mots && n > 1 ? `${nombre(n)} ${m.mots}${ANS[n] ?? ''}` : '';

/** Toutes les médailles du catalogue reçues, un objet par palier ou par fois. */
export function medaillesRecues(h: Histoire): Couronne[] {
	const out: Couronne[] = [];
	for (const m of CATALOGUE) {
		const commun = {
			genre: GENRES[m.forme],
			forme: m.forme,
			tableau: m.tableau,
			titre: m.titre,
			verset: m.verset,
			objet: `medaille:${m.cle}`,
			...(m.email && { email: m.email }),
			...(m.cachee && { cachee: true as const })
		};
		if ('unites' in m) {
			const u = m.unites(h);
			m.paliers.forEach((n, i) => {
				if (u.length < n) return;
				const dernier = i === m.paliers.length - 1;
				const combien = palierEnClair(m, n);
				out.push({
					...commun,
					id: `medaille:${m.cle}:${n}`,
					quete: combien ? `${m.devotion}, ${combien}` : m.devotion,
					...(combien && { palier: combien }),
					date: u[n - 1],
					fois: 1,
					// une seule marche : l'objet est entier d'emblée
					niveau: m.paliers.length === 1 ? undefined : i + 1,
					...(dernier && m.promesse && { promesse: m.promesse })
				});
			});
		} else {
			let fois = 0;
			for (const g of m.groupes(h)) {
				const date = tenu(g, (d) => m.tient(h, d));
				if (!date || date > h.aujourdhui) continue;
				// la même neuvaine, suivie aussi par le plan, a déjà son image
				if (h.achevees.some((c) => c.genre === 'serie' && c.titre === m.titre && Math.abs(Date.parse(c.date) - Date.parse(date)) < 4 * J))
					continue;
				out.push({ ...commun, id: `medaille:${m.cle}:${g.dates[0]}`, quete: m.devotion, debut: g.dates[0], date, fois: ++fois });
			}
		}
	}
	return out;
}

/** Celles qui approchent : au moins un dixième du palier suivant. Une médaille cachée n'y est jamais. */
export function medaillesEnCours(h: Histoire): EnCours[] {
	const out: EnCours[] = [];
	for (const m of CATALOGUE) {
		if (m.cachee) continue;
		const commun = { id: `medaille:${m.cle}`, genre: GENRES[m.forme], titre: m.titre, quete: m.devotion };
		if ('unites' in m) {
			const fait = m.unites(h).length;
			const total = m.paliers.find((n) => n > fait);
			if (total && fait && fait * 10 >= total) out.push({ ...commun, fait, total });
		} else {
			const g = m.groupes(h).find((x) => x.dates[0] <= h.aujourdhui && x.dates.at(-1)! >= h.aujourdhui);
			if (!g) continue;
			const total = g.assez ?? g.dates.length;
			const passes = g.dates.filter((d) => d < h.aujourdhui);
			const fait = g.dates.filter((d) => d <= h.aujourdhui && m.tient(h, d)).length;
			const manques = passes.filter((d) => !m.tient(h, d)).length;
			if (fait && fait < total && manques <= g.dates.length - total) out.push({ ...commun, fait, total });
		}
	}
	return out;
}

// ---- repères du calendrier ----

const TEMPS: [nom: string, re: RegExp][] = [
	['avent', /^Adv/],
	['careme', /^(Quadp3-[3-6]|Quad\d)/],
	['triduum', /^Quad6-[456]$/],
	['jeudi-saint', /^Quad6-4$/],
	['octave-paques', /^Pasc0-/],
	['temps-pascal', /^Pasc\d/],
	['rogations', /^Pasc5-[123]$/]
];
const APOTRES = /Apôtre/;
const PAS_UNE_FETE = /Vigile|[Oo]ctave|Chaire|Conversion|Commémoraison/;

/**
 * Les jours à tenir, d'après les années liturgiques lues et les conditions du programme. Une suite coupée par le bord des
 * années lues n'est pas donnée : on ne saurait dire si elle est entière.
 */
export function reperesDe(annees: JourDeLAnnee[][], conditions: Record<string, Quand | undefined>): Reperes {
	const out: Reperes = {};
	const ajouter = (nom: string, dates: string[]) => dates.length && (out[nom] ??= []).push(dates);
	const dans = (a: JourDeLAnnee[], f: (j: JourDeLAnnee) => unknown) => a.filter(f).map((j) => j.date);
	for (const a of annees) {
		for (const [nom, re] of TEMPS)
			ajouter(
				nom,
				dans(a, (j) => re.test(j.tempora ?? ''))
			);
		ajouter(
			'apotres',
			dans(a, (j) => APOTRES.test(j.office) && !PAS_UNE_FETE.test(j.office))
		);
		ajouter(
			'france',
			dans(a, (j) => j.fete_propre)
		);
		ajouter(
			'jeanne',
			dans(a, (j) => j.fete_propre === 'France/05-30' || j.mentions?.some((m) => m.fete === 'France/solennite-jeanne-d-arc'))
		);
		// les Quatre-Temps de septembre suivent l'Exaltation de la sainte Croix
		const croix = a.find((j) => j.date.endsWith('-09-14'))?.date;
		const septembre = croix ? plus(croix, ((3 - jourSemaine(croix) + 6) % 7) + 1) : '';
		ajouter('quatre-temps', [
			...dans(a, (j) => /^(Adv3|Quad1|Pasc7)-[356]$/.test(j.tempora ?? '')),
			...(croix ? [septembre, plus(septembre, 2), plus(septembre, 3)] : [])
		]);
	}
	const jours = [...annees].sort((a, b) => a[0].date.localeCompare(b[0].date)).flat();
	const lus = new Set(jours.map((j) => j.date));
	for (const [id, quand] of Object.entries(conditions)) {
		if (!quand) continue;
		const pas = quand.jours_semaine ? 7 : 1;
		const suites: string[][] = [];
		for (const j of jours) {
			if (!vaut(quand, j)) continue;
			const s = suites.at(-1);
			if (s && plus(s.at(-1)!, pas) === j.date) s.push(j.date);
			else suites.push([j.date]);
		}
		const entieres = suites.filter((s) => lus.has(plus(s[0], -pas)) && lus.has(plus(s.at(-1)!, pas)));
		if (id === 'prog:neuvaine-saints-auxiliaires') {
			// quatorze fêtes : toutes les neuvaines d'une année civile lue en entier
			for (const an of new Set(jours.map((j) => j.date.slice(0, 4))))
				if (lus.has(`${an}-01-01`) && lus.has(`${an}-12-31`))
					ajouter(
						id,
						suites.flat().filter((d) => d.startsWith(an))
					);
		} else for (const s of entieres) ajouter(id, s);
	}
	return out;
}
/** Entrées du programme dont les jours se lisent dans leur condition `quand`. */
export const SUITES_DU_PROGRAMME = [
	'prog:cinq-dimanches-berchmans',
	'prog:dix-dimanches-stanislas',
	'prog:trentaine-sainte-vierge',
	'prog:mois-saint-joseph',
	'prog:neuvaine-saint-esprit',
	'prog:neuvaine-sainte-face',
	'prog:neuvaine-fete-dieu',
	'prog:neuvaine-sainte-anne',
	'prog:neuvaine-saint-francois-xavier',
	'prog:neuvaine-saint-francois',
	'prog:neuvaine-purification',
	'prog:neuvaine-annonciation',
	'prog:octave-immaculee-conception',
	'prog:neuvaine-premier-vendredi',
	'prog:neuvaine-saints-auxiliaires'
];
