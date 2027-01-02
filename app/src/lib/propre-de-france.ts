/**
 * Propre de France par-dessus le calendrier romain universel (docs/conception/PROPRE_DE_FRANCE.md). Le moteur a tout calculé
 * (engine/hebdo/propres.py) ; scripts/seed.mjs joint à chaque jour ce que la France y change (`france`). Ici : le réglage, et
 * ce que l'app peut dire d'un jour changé quand un texte lui manque encore.
 */
import { writable } from 'svelte/store';
import type { Jour, JourDeLAnnee } from './calendrier.ts';
import type { FetePerso } from './types.ts';

const CLE_REGLAGE = 'calendrier-france';
function lire(): boolean {
	try {
		return localStorage.getItem(CLE_REGLAGE) !== 'non';
	} catch {
		return true;
	}
}
/** Réglage « Fêtes propres à la France » : allumé d'office ; éteint, l'app suit le calendrier romain universel. */
export const franceActive = writable(lire());
export function reglerFrance(actif: boolean) {
	franceActive.set(actif);
	try {
		localStorage.setItem(CLE_REGLAGE, actif ? 'oui' : 'non');
	} catch {
		/* rien à garder */
	}
}

/** Pose sur chaque jour ce que la France y change, ou l'ôte ; le jour garde alors ce que l'universel y célébrait. */
export function avecFrance<J extends JourDeLAnnee>(annee: J[], actif: boolean): J[] {
	return annee.map((jour) => {
		const { france, ...j } = jour;
		if (!france || !actif) return j as J;
		const change = ['office', 'rang', 'commemoraisons'].some((k) => k in france);
		const universel = { office: j.office, rang: j.rang, commemoraisons: j.commemoraisons };
		return { ...j, ...france, ...(change && { universel }) } as unknown as J;
	});
}

const quantieme = (md: string) =>
	new Date(`2000-${md}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');

/** Une fête de France remise à un autre jour le dit en une ligne ; en 2027, l'ordre avec Marie Reine reste une interprétation. */
export function noteDeRemise(j: Pick<Jour, 'date' | 'fete_propre'>): string | null {
	const md = /^France\/(\d\d-\d\d)$/.exec(j.fete_propre ?? '')?.[1];
	if (!md || j.date.slice(5) === md) return null;
	if (j.date === '2027-06-07') return 'Fête du 30 mai, remise après Marie Reine ; cet ordre n’est pas certain.';
	return `Fête du ${quantieme(md)}, remise au premier jour libre.`;
}

type Change = Pick<Jour, 'office' | 'rang' | 'commemoraisons' | 'universel'>;

/** L'office de ce jour n'est pas celui de l'universel, ou n'y était qu'un simple : celles de l'universel ne valent pas. */
export const officeAVenir = (j: Change | undefined): boolean =>
	!!j?.universel && (j.office !== j.universel.office || (j.rang !== j.universel.rang && j.universel.rang === 'simple'));

/** Les mémoires que la France ajoute à un jour dont l'office reste celui de l'universel. */
export const memoiresDeFrance = (j: Change | undefined): string[] =>
	j?.universel && j.office === j.universel.office ? j.commemoraisons.filter((c) => !j.universel!.commemoraisons.includes(c)) : [];

/**
 * Ce que les heures livrées du Bréviaire romain, calculées sur le calendrier universel, n'ont pas ce jour-là en France :
 * un rang plus élevé, une mémoire, les vêpres de la veille d'une fête. `posees` : les mémoires et les offices déjà mis d'après un livre.
 */
export function manquesDuBreviaire(
	j: Change | undefined,
	demain: Change | undefined,
	rang: (r: string) => string,
	posees: string[] = []
): string[] {
	const out: string[] = [];
	if (j?.universel && !officeAVenir(j)) {
		if (j.rang !== j.universel.rang)
			out.push(`En France, cette fête est ${rang(j.rang)}. Les heures ci-dessous gardent son rang du calendrier universel.`);
		for (const c of memoiresDeFrance(j))
			if (!posees.includes(c)) out.push(`La mémoire de la France n’est pas encore dans ces heures : ${c}.`);
	}
	if (demain?.universel && !posees.includes(demain.office) && (officeAVenir(demain) || demain.rang !== demain.universel.rang))
		out.push(
			`Demain, fête propre à la France : ${demain.office}. Les vêpres de ce soir peuvent changer ; celles d’ici suivent le calendrier universel.`
		);
	for (const c of memoiresDeFrance(demain))
		if (!posees.includes(c))
			out.push(`Demain, la France fait mémoire : ${c}. Cette mémoire peut s’ajouter dès les vêpres de ce soir ; elle n’y est pas encore.`);
	return out;
}

const mots = (s: string) =>
	s
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.split(/[^a-z]+/)
		.filter((m) => m && !/^(s|st|ss|ste|saint|sainte|saints|de|d|du|la|le|l|a)$/.test(m));

/**
 * Fêtes personnelles à montrer un jour donné : celle que l'utilisateur avait ajoutée pour un saint que la France célèbre ce
 * jour-là ne fait pas une seconde ligne. Rien n'est effacé ; les dates du profil (sacrements, patrons, défunts) restent.
 */
export function sansDoublon<F extends Pick<FetePerso, 'titre' | 'profil'>>(
	fetes: F[],
	jour: (Pick<Jour, 'office'> & { fete_propre?: string }) | undefined
): F[] {
	if (!jour?.fete_propre) return fetes;
	const nom = mots(jour.office.split(',')[0]);
	return fetes.filter((f) => {
		const titre = mots(f.titre);
		return !!f.profil || !nom.every((m) => titre.includes(m));
	});
}
