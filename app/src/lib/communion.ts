/**
 * Cartes de communion et de communion spirituelle (docs/conception/CARTE_COMMUNION_2026-12-24.md) : les intentions du
 * jour, réunies pour s'en souvenir avant de communier. Fonctions pures : même date, même contexte → même carte.
 * La carte décrit la journée (journee(), calendrier, pratiques) ; elle n'y ajoute ni n'en retire rien. Les prières sont
 * des extraits de textes livrés (data/programme/communion.json), jamais des textes écrits pour elle.
 */
import { iso, RANG, type Jour } from './calendrier.ts';
import { mentionDuTexte } from './indulgences.ts';
import { occurrenceDu } from './pratiques.ts';
import { themeDeLaSemaine } from './programme/contexte.ts';
import { datesDuProfil, vaut, type JourDuProgramme } from './programme/quand.ts';
import { extraire } from './programme/texte.ts';
import type { Cycles, Extrait, Journee, Programme, Quand } from './programme/types.ts';
import { pas } from './roues-calcul.ts';
import type { FetePerso, Pratique, Texte } from './types.ts';

export type GenreDeCarte = 'communion' | 'spirituelle';

/**
 * Les cartes offertes ce jour-là, et la règle dite sur la page quand la communion est restreinte (Code de 1917, can. 867 ;
 * Missel typique de 1920, p. 206 et 228 : le Jeudi saint, on ne garde d'hosties que « pro infirmis », et le Vendredi saint
 * le célébrant seul communie). Vendredi saint : pas de carte de communion. Samedi saint : rien n'est retiré.
 */
export function cartesDuJour(j: Pick<Jour, 'tempora'>): { cartes: GenreDeCarte[]; regle?: string } {
	if (j.tempora === 'Quad6-5')
		return {
			cartes: ['spirituelle'],
			regle: 'Vendredi saint : la communion n’est portée qu’aux malades, en viatique (Code de 1917, can. 867, § 2).'
		};
	const cartes: GenreDeCarte[] = ['communion', 'spirituelle'];
	if (j.tempora === 'Quad6-6')
		return { cartes, regle: 'Samedi saint : la communion se donne pendant la messe, ou aussitôt après (Code de 1917, can. 867, § 3).' };
	return { cartes };
}

export interface PriereDeCarte {
	id: string;
	titre: string;
	auteur: string;
	/** Texte de la bibliothèque, ou entrée d'un recueil livré (`recueil` + `cle`). */
	texte?: string;
	recueil?: string;
	cle?: string;
	extrait?: Extrait;
	/** Jours où elle passe avant les autres (samedi : à la sainte Vierge…). */
	quand?: Quand;
}
interface Citation {
	texte: string;
	phrase: string;
}
/** Ce pour quoi l'on adore, remercie, répare… un jour donné. */
export interface MotifDeFin extends Citation {
	id: string;
	/** Titre de l'application, distinct de la phrase citée. */
	libelle: string;
	quand?: Quand;
	/** Ne vaut que le Siège apostolique étant vacant, ou occupé (siege-vacant.ts) ; sans mention, toujours. */
	siege?: 'vacant' | 'occupe';
	/** Tourne aussi les jours sans motif propre (d'office quand il n'a pas de `quand`). */
	roulement?: boolean;
	/** Péché dont on dit aussi de qui il est. */
	de_qui?: boolean;
	/** Extrait ouvert au toucher ; à défaut, le paragraphe qui contient la phrase. */
	passage?: Extrait;
}
export interface DonneesCommunion {
	communion: PriereDeCarte[];
	spirituelle: PriereDeCarte[];
	exergue: Citation;
	/** Fin → ses motifs (docs/conception/MOTIFS_DE_COMMUNION_2026-12-24.md). */
	motifs: Record<string, MotifDeFin[]>;
	/** Temps assez longs pour que leur motif n'y vienne qu'un jour sur deux. */
	temps_alternes: string[];
	/** « De qui » sont les péchés réparés : la liste vient de la phrase citée. */
	de_qui: Citation & { valeurs: string[] };
	intentions: Citation;
	indulgence_spirituelle: string;
	conditions: { etat: string; ordinaires: string[]; source: string };
}

let donnees: Promise<DonneesCommunion | null> | undefined;
export function chargerCommunion(fetchFn: typeof fetch = fetch): Promise<DonneesCommunion | null> {
	donnees ??= fetchFn('/data/programme/communion.json')
		.then((r) => (r.ok ? (r.json() as Promise<DonneesCommunion>) : null))
		.catch(() => null)
		.then((d) => {
			if (!d) donnees = undefined; // hors ligne au premier lancement : on réessaiera
			return d;
		});
	return donnees;
}

/** Les motifs tels qu'ils valent selon le réglage « Siège apostolique vacant » : l'un prend la place de l'autre. */
export const pourLeSiege = (d: DonneesCommunion, vacant: boolean): DonneesCommunion => ({
	...d,
	motifs: Object.fromEntries(
		Object.entries(d.motifs).map(([fin, l]) => [fin, l.filter((m) => !m.siege || (m.siege === 'vacant') === vacant)])
	)
});

// ------------------------------------------------------------------ prière du jour

/**
 * Les prières de la carte, celle du jour en tête : les prières propres au jour (`quand`) d'abord, sinon une autre chaque
 * jour, dans l'ordre. Les suivantes servent si la première manque (texte supprimé, recueil non chargé hors ligne).
 */
export function prieresDuJour(liste: PriereDeCarte[], j: JourDuProgramme): PriereDeCarte[] {
	const tourner = (l: PriereDeCarte[]) => {
		const k = l.length ? pas(j.date, 'jour') % l.length : 0;
		return [...l.slice(k), ...l.slice(0, k)];
	};
	return [...tourner(liste.filter((p) => p.quand && vaut(p.quand, j))), ...tourner(liste.filter((p) => !p.quand))];
}

/** Le corps d'une prière de la carte, mot pour mot ; null si le texte ou l'ancre manque. */
export function corpsDeLaPriere(p: PriereDeCarte, corps: string | undefined): string | null {
	return corps ? extraire(corps, p.extrait) : null;
}

// ------------------------------------------------------------------ fins du jour

/** Du plus propre au plus général : fête, octave ou date ; temps ; jour de la semaine ; roulement. */
const [FETE, TEMPS, SEMAINE, ROULEMENT] = [0, 1, 2, 3];

/** Ce qui rend la règle vraie ce jour-là, au plus propre ; `sansTemps` écarte le temps liturgique. */
function niveau(q: Quand, j: JourDuProgramme, sansTemps: boolean): number {
	if (!vaut(q, j)) return ROULEMENT;
	if (q.ou) return Math.min(...q.ou.map((x) => niveau(x, j, sansTemps)));
	if (q.tempora) return sansTemps ? ROULEMENT : TEMPS;
	return q.jours_semaine ? SEMAINE : FETE;
}

export interface FinDuJour {
	fin: string;
	motif: MotifDeFin;
	deQui?: string;
	niveau: number;
}

/**
 * Le motif de chaque fin ce jour-là : la fête, l'octave ou la date ; sinon le temps ; sinon le jour de la semaine ; sinon
 * un autre chaque jour, dans l'ordre. Dans les longs temps (`temps_alternes`), le motif du temps vient un jour sur deux,
 * décalé d'une fin à l'autre. Même date → mêmes motifs.
 */
export function finsDuJour(d: DonneesCommunion, fins: string[], j: JourDuProgramme): FinDuJour[] {
	const k = pas(j.date, 'jour');
	const alterne = !!j.temps && d.temps_alternes.includes(j.temps);
	return fins.flatMap((fin, i) => {
		const liste = d.motifs[fin] ?? [];
		const sansTemps = alterne && (k + i) % 2 === 1;
		let choisi: MotifDeFin | undefined;
		let n = ROULEMENT;
		for (const m of liste) {
			const nm = m.quand ? niveau(m.quand, j, sansTemps) : ROULEMENT;
			if (nm < n) [choisi, n] = [m, nm];
		}
		const tour = liste.filter((m) => !m.quand || m.roulement);
		choisi ??= tour[k % tour.length];
		if (!choisi) return [];
		const deQui = choisi.de_qui ? d.de_qui.valeurs[k % d.de_qui.valeurs.length] : undefined;
		return [{ fin, motif: choisi, niveau: n, ...(deQui && { deQui }) }];
	});
}

/** La fin dont le passage s'ouvre d'abord : le motif le plus propre ; à égalité, une fin que demande le jour, puis à tour de rôle. */
export function finPrincipale(fins: FinDuJour[], demandees: ReadonlySet<string>, date: string): string | undefined {
	const n = Math.min(...fins.map((f) => f.niveau));
	const propres = fins.filter((f) => f.niveau === n);
	const voulues = propres.filter((f) => demandees.has(f.fin));
	const l = voulues.length ? voulues : propres;
	return l[pas(date, 'jour') % l.length]?.fin;
}

/** Le passage du livre d'où vient la phrase, mot pour mot ; null si le texte ou l'ancre manque. */
export function passageDuMotif(m: MotifDeFin, corps: string | undefined): string | null {
	if (!corps) return null;
	if (m.passage) return extraire(corps, m.passage);
	return corps.split(/\n\s*\n/).find((p) => p.includes(m.phrase)) ?? null;
}

// ------------------------------------------------------------------ motifs du jour

export interface Motif {
	genre: string;
	texte: string;
	/** « 3e jour », « double de 1re classe »… */
	detail?: string;
}

const MOTS_VIDES = new Set(
	(
		'a au aux avant d de des du en et l la le les pour par s se son sa ses dans sur un une saint sainte saints saintes ss ste tres ' +
		'neuvaine octave fete jour jours mois honneur preparer actions graces'
	).split(' ')
);
const mots = (s: string) =>
	new Set(
		s
			.normalize('NFD')
			.replace(/[̀-ͯ]/g, '')
			.toLowerCase()
			.replace(/œ/g, 'oe')
			.split(/[^a-z]+/)
			.filter((m) => m && !MOTS_VIDES.has(m))
	);
const seRecoupent = (a: string, b: string) => {
	const x = mots(a);
	return [...mots(b)].some((m) => x.has(m));
};

export const ordinal = (n: number) => (n === 1 ? '1er' : `${n}e`);
export const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Titre d'une dévotion sans son mot de genre ni son rang : « Neuvaine de Noël — 9e jour » → « Neuvaine de Noël ». */
const sansRang = (s: string) => s.replace(/\s+—\s+(\d+\s*\/\s*\d+|\d+(er|e) jour)$/, '');

/**
 * Jour d'une neuvaine du programme (1 à 9), d'après sa règle ; rien si la règle ne couvre pas exactement neuf jours (une
 * neuvaine livrée avec un jour d'ouverture ou de clôture ne se compte pas ici, plutôt que de se compter mal).
 */
function jourDeNeuvaine(regle: Quand | undefined, j: JourDuProgramme): number | undefined {
	const q = regle?.ou?.find((x) => vaut(x, j)) ?? regle;
	const place = (l: string[], v: string | null | undefined) => (l.length === 9 && v ? l.indexOf(v) + 1 || undefined : undefined);
	if (q?.code_tempora) return place(q.code_tempora, j.tempora);
	if (q?.dates) return place(q.dates, j.date.slice(5));
	if (q?.autour && q.autour.a - q.autour.de === 8) {
		const d = new Date(j.date + 'T12:00:00');
		for (let n = 1; n <= 9; n++) {
			d.setDate(d.getDate() - 1);
			if (!vaut({ autour: q.autour }, { date: iso(d), profil: j.profil, fetes: j.fetes })) return n;
		}
	}
	return undefined;
}

export interface EntreesDesMotifs {
	jour: Jour;
	jr?: Journee | null;
	programme?: Pick<Programme, 'entrees'> | null;
	pratiques?: Pratique[];
	cycles?: Cycles | null;
	/** Fêtes et anniversaires de l'utilisateur (tous : le jour est cherché ici ; le baptême ancre une neuvaine). */
	fetes?: FetePerso[];
}

/**
 * Les motifs d'une communion ce jour-là, du plus propre au plus général : la fête, l'octave, les mémoires, les neuvaines et
 * séries en cours, les anniversaires de l'utilisateur, le temps, le jour de la semaine, le mois.
 */
export function motifsDuJour({ jour, jr, programme, pratiques = [], cycles, fetes = [] }: EntreesDesMotifs): Motif[] {
	const out: Motif[] = [];
	const rang = RANG[jour.rang] ?? jour.rang;
	const octave = (s: string) => /octave/i.test(s);
	const ferie = /^fér/i.test(jour.rang) || /^Férie/.test(jour.office);
	if (octave(jour.office)) out.push({ genre: 'Octave', texte: jour.office });
	else if (!ferie) {
		const genre = /^vigile/i.test(rang) ? 'Vigile' : /^dim/.test(jour.rang) ? 'Dimanche' : 'Fête';
		// « Vigile · de 1re classe », et non « Vigile · vigile de 1re classe »
		const detail = rang.toLowerCase().startsWith(genre.toLowerCase()) ? rang.slice(genre.length).trim() : rang;
		out.push({ genre, texte: jour.office, ...(detail && { detail }) });
	}
	for (const c of jour.commemoraisons) if (octave(c)) out.push({ genre: 'Octave', texte: majuscule(c) });
	for (const c of jour.commemoraisons) if (!octave(c) && !/^Férie/.test(c)) out.push({ genre: 'Mémoire', texte: c });

	// neuvaines et octaves du programme en cours ce jour-là (lignes, ou insérées dans une page)
	const devotions: Motif[] = [];
	const dejaOctave = out.filter((m) => m.genre === 'Octave').map((m) => m.texte);
	if (jr && programme) {
		const actives = new Set([...jr.lignes, ...jr.lectures].flatMap((l) => [l.id, ...l.invites]));
		for (const ids of jr.textes.values()) for (const id of ids) actives.add(id);
		for (const e of programme.entrees) {
			if (!actives.has(e.id) || !/^(neuvaine|octave)/i.test(e.titre)) continue;
			if (octave(e.titre) && dejaOctave.some((t) => seRecoupent(t, e.titre))) continue;
			const n = jourDeNeuvaine(e.quand, { ...jour, profil: datesDuProfil(fetes) });
			devotions.push({ genre: 'Neuvaine', texte: e.titre, ...(n && { detail: `${ordinal(n)} jour` }) });
		}
	}
	// séries du plan de l'utilisateur, puis premiers vendredi et samedi du calendrier
	const neuvaine = (s: string) => /^neuvaine/i.test(s);
	const ajouter = (texte: string, detail?: string) => {
		const meme = devotions.find((d) => seRecoupent(d.texte, texte));
		if (meme) meme.detail ??= detail;
		else devotions.push({ genre: neuvaine(texte) ? 'Neuvaine' : 'Dévotion', texte, ...(detail && { detail }) });
	};
	for (const p of pratiques) {
		if (!p.active || p.supprimeLe || p.type === 'roue' || p.type === 'mois' || p.type === 'jour_semaine') continue;
		const o = occurrenceDu(p, jour.date);
		if (o && (o.total || p.regle.genre === 'mensuel'))
			ajouter(p.titre, !o.total ? undefined : neuvaine(p.titre) ? `${ordinal(o.rang)} jour` : `${o.rang} / ${o.total}`);
	}
	for (const d of jour.devotions) {
		const serie = d.cle === 'vendredi1' ? /premiers? vendredis?/i : d.cle === 'samedi1' ? /premiers? samedis?/i : null;
		if (serie && !devotions.some((x) => x.genre === 'Dévotion' && serie.test(x.texte)))
			devotions.push({ genre: 'Dévotion', texte: sansRang(d.libelle) });
	}
	out.push(...devotions);

	const [mm, jj] = [Number(jour.date.slice(5, 7)), Number(jour.date.slice(8))];
	for (const f of fetes) if (!f.supprimeLe && f.mois === mm && f.jour === jj) out.push({ genre: 'Anniversaire', texte: f.titre });

	const d = new Date(jour.date + 'T12:00:00');
	out.push({ genre: 'Temps', texte: jour.temps });
	const semaine = themeDeLaSemaine(jour, cycles)?.note;
	if (semaine) out.push({ genre: 'Semaine', texte: majuscule(semaine) });
	const mois = cycles?.mois[String(d.getMonth() + 1)]?.note;
	if (mois) out.push({ genre: 'Mois', texte: majuscule(mois) });
	return out;
}

// ------------------------------------------------------------------ indulgences plénières

export interface Pleniere {
	id: string;
	titre: string;
	mention: string;
}

/**
 * Indulgences plénières attachées aux prières du jour (la communion en est une condition) : la part de la mention qui
 * parle de la plénière, telle qu'elle est imprimée sous le texte ; seulement l'Enchiridion de 1952 (mentionDuTexte).
 */
export function plenieresDuJour(ids: Iterable<string>, textes: ReadonlyMap<string, Texte>): Pleniere[] {
	const out: Pleniere[] = [];
	for (const id of ids) {
		const t = textes.get(id);
		const m = t && mentionDuTexte(t);
		if (!t || !m) continue;
		const mention = m
			.split(/\s+—\s+/)
			.filter((x) => /pl[ée]ni[èe]re/i.test(x))
			.join(' — ');
		if (mention) out.push({ id, titre: t.titre, mention });
	}
	return out;
}
