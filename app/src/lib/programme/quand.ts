/** Évaluation des conditions `quand` du programme. Fonction pure. */
import { JOURS, MOIS } from './contexte.ts';
import type { AncreMensuelle, CasPourquoi, Pourquoi, Quand } from './types.ts';
import { anneeConvient } from '../pratiques.ts';
import type { FetePerso } from '../types.ts';

/** Ce que le programme sait du jour : la date, et le jour liturgique s'il est calculé (data/calendar). */
export interface JourDuProgramme {
	date: string;
	temps?: string;
	office?: string;
	est_fete_sanctorale?: boolean;
	/** Code du jour dans le temporal (« Quadp3-2 »). */
	tempora?: string | null;
	/** Dates du profil spirituel (rubrique → « MM-JJ »), fournies par le contexte (`Contexte.profil`, `datesDuProfil`). */
	profil?: Record<string, string>;
	/** Clé d'office → dates où la fête est célébrée (`avecFetes`, calendrier.ts), pour les ancres `{ fete }`. */
	fetes?: Record<string, string[]>;
	/** Un combat d'examen particulier est en cours (`Contexte.examenActif`). */
	examen_actif?: boolean;
	/** Réponses du profil qui valent ce jour-là (`Contexte.reponses`, `reponsesDu`) : clé → valeur. */
	reponses?: Record<string, string>;
}

/** Dates du profil spirituel de l'utilisateur (table `fetes`, champ `profil`) : rubrique → « MM-JJ » ; la première l'emporte. */
export function datesDuProfil(fetes: FetePerso[]): Record<string, string> {
	const out: Record<string, string> = {};
	for (const f of fetes) {
		if (!f.profil || f.supprimeLe || out[f.profil]) continue;
		out[f.profil] = `${String(f.mois).padStart(2, '0')}-${String(f.jour).padStart(2, '0')}`;
	}
	return out;
}

export function vaut(q: Quand | undefined, j: JourDuProgramme): boolean {
	if (!q) return true;
	const d = new Date(j.date + 'T12:00:00');
	if (q.jours_semaine && !q.jours_semaine.includes(d.getDay())) return false;
	if (q.semaines_du_mois && !q.semaines_du_mois.includes(Math.ceil(d.getDate() / 7))) return false;
	if (q.mois && !q.mois.includes(d.getMonth() + 1)) return false;
	if (!anneeConvient(d.getFullYear(), q.annees)) return false;
	if (q.tempora && !(j.temps && q.tempora.includes(j.temps))) return false;
	if (q.dates && !q.dates.some((x) => x === j.date || x === j.date.slice(5))) return false;
	if (q.code_tempora && !(j.tempora && q.code_tempora.includes(j.tempora))) return false;
	if (q.autour && !ancreDe(q.autour, j)) return false;
	if (q.office !== undefined && !(j.office && new RegExp(q.office, 'u').test(j.office))) return false;
	if (q.examen_actif !== undefined && !!j.examen_actif !== q.examen_actif) return false;
	if (q.reponses) {
		for (const [k, v] of Object.entries(q.reponses)) {
			const r = j.reponses?.[k];
			if (r === undefined || !(Array.isArray(v) ? v.includes(r) : v === r)) return false;
		}
	}
	if (q.ou && !q.ou.some((x) => vaut(x, j))) return false;
	if (q.sauf && vaut(q.sauf, j)) return false;
	return true;
}

const JOUR = 86400000;

/** Jour d'ancrage d'un mois (mois de 1 à 12 ; débordement admis : 0 = décembre de l'année d'avant). */
function ancreDuMois(an: number, mois: number, a: AncreMensuelle): Date {
	if ('jour' in a) return new Date(an, mois - 1, a.jour, 12);
	const premier = new Date(an, mois - 1, 1, 12);
	return new Date(an, mois - 1, 1 + ((a.jour_semaine - premier.getDay() + 7) % 7) + 7 * (a.rang - 1), 12);
}

/** L'ancre dont la fenêtre contient la date (entre ancre + de et ancre + a, compris), et l'écart en jours ; sinon rien. */
function ancreDe(f: NonNullable<Quand['autour']>, j: JourDuProgramme): { ancre: Date; ecart: number } | undefined {
	const d = new Date(j.date + 'T12:00:00');
	const ancres: Date[] = [];
	const a = f.ancre;
	if (typeof a === 'object' && 'fete' in a) {
		// fête au jour où le calendrier la célèbre, transférée ou non
		for (const x of j.fetes?.[a.fete] ?? []) ancres.push(new Date(x + 'T12:00:00'));
	} else if (typeof a === 'string' || 'profil' in a) {
		// date du profil (baptême…) : sans elle, la fenêtre n'existe pas
		const fixe = typeof a === 'string' ? a : j.profil?.[a.profil];
		if (!fixe) return undefined;
		const [m, jj] = fixe.split('-').map(Number);
		// un 29, 30 ou 31 absent du mois passe au dernier jour de ce mois (jour 0 du mois suivant)
		const auMois = (an: number, mois: number) => new Date(an, mois, Math.min(jj, new Date(an, mois + 1, 0).getDate()), 12);
		if (typeof a === 'object' && a.chaque_mois) for (let k = -2; k <= 2; k++) ancres.push(auMois(d.getFullYear(), d.getMonth() + k));
		else for (let an = d.getFullYear() - 1; an <= d.getFullYear() + 1; an++) ancres.push(auMois(an, m - 1));
	} else {
		// fenêtres mensuelles de quelques semaines au plus : deux mois de part et d'autre suffisent
		for (let k = -2; k <= 2; k++) ancres.push(ancreDuMois(d.getFullYear(), d.getMonth() + 1 + k, a));
	}
	return ancres
		.map((ancre) => ({ ancre, ecart: Math.round((d.getTime() - ancre.getTime()) / JOUR) }))
		.find((x) => x.ecart >= f.de && x.ecart <= f.a);
}

/**
 * Rang du jour dans la série que décrit la condition (3e jour de la neuvaine, 2e des cinq dimanches), et jour d'ancrage
 * de la fenêtre. Même calcul que `vaut` ; rien quand la condition ne décrit pas une série de jours.
 */
export function rangDu(q: Quand | undefined, j: JourDuProgramme): { rang: number; ancre?: Date } | undefined {
	if (!q || !vaut(q, j)) return undefined;
	const d = new Date(j.date + 'T12:00:00');
	if (q.autour) {
		const { ancre, ecart } = ancreDe(q.autour, j)!;
		let rang = 0;
		for (let k = q.autour.de; k <= ecart; k++) {
			const x = new Date(ancre.getFullYear(), ancre.getMonth(), ancre.getDate() + k, 12);
			if (!q.jours_semaine || q.jours_semaine.includes(x.getDay())) rang++;
		}
		return { rang, ancre };
	}
	if (q.dates) return { rang: q.dates.findIndex((x) => x === j.date || x === j.date.slice(5)) + 1 };
	if (q.code_tempora) return { rang: q.code_tempora.indexOf(j.tempora!) + 1 };
	if (q.mois?.length === 1 && !q.jours_semaine && !q.semaines_du_mois) return { rang: d.getDate() };
	return (
		q.ou &&
		rangDu(
			q.ou.find((x) => vaut(x, j)),
			j
		)
	);
}

const ORDINAUX = (
	'premier deuxième troisième quatrième cinquième sixième septième huitième neuvième dixième onzième douzième treizième ' +
	'quatorzième quinzième seizième dix-septième dix-huitième dix-neuvième vingtième vingt-et-unième vingt-deuxième ' +
	'vingt-troisième vingt-quatrième vingt-cinquième vingt-sixième vingt-septième vingt-huitième vingt-neuvième trentième ' +
	'trente-et-unième trente-deuxième trente-troisième'
).split(' ');
const TITRES: Record<string, string> = { 'S.': 'saint', Ste: 'sainte', 'SS.': 'les saints', 'Ss.': 'les saints', Stes: 'les saintes' };

/** « S. André, Apôtre » → « saint André, Apôtre » ; rien pour une fête qui ne nomme pas d'abord un saint. */
function saintDe(office: string): string | undefined {
	const m = /^(S\.|Ste|SS\.|Ss\.|Stes)\s+(\p{L}.*)$/u.exec(office.trim());
	return m ? `${TITRES[m[1]]} ${m[2]}` : undefined;
}

/**
 * « Pourquoi aujourd'hui ? » : la phrase du jour et sa source, d'après les cas déclarés et la règle vraiment active.
 * `quand` : condition de l'entrée, pour le rang quand le cas n'en donne pas ; `rang` : rang d'une pratique du plan ;
 * `dits` : textes que l'entrée dit ce jour-là.
 */
export function pourquoiDu(
	cas: CasPourquoi[],
	j: JourDuProgramme,
	{ quand, rang, dits }: { quand?: Quand; rang?: number; dits?: Set<string> } = {}
): Pourquoi | undefined {
	const remplir = (c: CasPourquoi): Pourquoi | undefined => {
		const r = rangDu(c.quand, j) ?? rangDu(quand, j);
		const n = rang || r?.rang;
		if (!vaut(c.quand, j)) return undefined;
		if (c.dit && !c.dit.some((t) => dits?.has(t))) return undefined;
		if (c.rangs && !(n && n >= c.rangs[0] && n <= c.rangs[1])) return undefined;
		const a = r?.ancre;
		const ordinal = n ? ORDINAUX[n - 1] : undefined;
		const valeurs: Record<string, string | undefined> = {
			rang: ordinal,
			rang_f: n === 1 ? 'première' : ordinal,
			jour: JOURS[new Date(j.date + 'T12:00:00').getDay()],
			date_fete: a && `${a.getDate() === 1 ? '1er' : a.getDate()} ${MOIS[a.getMonth() + 1]}`,
			saint: j.est_fete_sanctorale && j.office ? saintDe(j.office) : undefined,
			office: j.office,
			valeur: n ? c.valeurs?.[n - 1] : undefined
		};
		let manque = false;
		const texte = c.texte.replace(/\{(\w+)\}/g, (_, k: string) => valeurs[k] ?? ((manque = true), '')).replace(/\bde les /gu, 'des ');
		return manque ? undefined : { texte: texte[0].toLocaleUpperCase('fr') + texte.slice(1), source: c.source };
	};
	const trouves: Pourquoi[] = [];
	for (const c of cas) {
		if (!c.ajout && trouves.length) continue;
		const p = remplir(c);
		if (p) trouves.push(p);
	}
	if (!trouves.length) return undefined;
	return {
		texte: trouves.map((p) => p.texte).join(' '),
		source: [...new Set(trouves.flatMap((p) => p.source.split(' ; ')).filter(Boolean))].join(' ; ')
	};
}
