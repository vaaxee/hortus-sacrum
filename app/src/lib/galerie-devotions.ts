/**
 * Les dévotions en galerie (docs/conception/LECTURE_ET_DEVOTIONS_2027-01-01.md) : les trois plus proches d'abord, puis un rayon par
 * mois pour ce mois-ci et les deux suivants. Le reste est dans « Toutes les dévotions ». Rien n'y est dit en retard.
 */
import { suitLeJardin } from './choix.ts';
import { oeuvreDePriere, sujetsDeLaDevotion, type DonneesIllustrations, type JourIllustre, type Oeuvre } from './illustrations.ts';
import type { Etat } from './pratiques.ts';
import { cleDuPlan } from './programme/journee.ts';
import type { Pratique, Texte } from './types.ts';

export interface Ligne {
	p: Pratique;
	e: Etat;
}

const EN_CE_MOMENT = 3;
const MOIS_MONTRES = 3;

/** Le mois (AAAA-MM) qui vient n mois après celui-ci. */
const moisApres = (mois: string, n: number) => {
	const k = Number(mois.slice(0, 4)) * 12 + Number(mois.slice(5, 7)) - 1 + n;
	return `${Math.floor(k / 12)}-${String((k % 12) + 1).padStart(2, '0')}`;
};

/** Les rayons, à partir des lignes rangées par prochain jour. Une dévotion inscrite pour deux années n'y est qu'une fois. */
export function rayons(lignes: Ligne[], aujourdhui: string): { moment: Ligne[]; mois: [string, Ligne[]][] } {
	const vues = new Set<string>();
	const fin = moisApres(aujourdhui.slice(0, 7), MOIS_MONTRES);
	const proches = lignes.filter(({ p, e }) => {
		if (!e.prochaine || e.prochaine.date >= fin || vues.has(cleDuPlan(p.id))) return false;
		vues.add(cleDuPlan(p.id));
		return true;
	});
	const mois = new Map<string, Ligne[]>();
	for (const l of proches.slice(EN_CE_MOMENT)) {
		const m = l.e.prochaine!.date.slice(0, 7);
		mois.set(m, [...(mois.get(m) ?? []), l]);
	}
	return { moment: proches.slice(0, EN_CE_MOMENT), mois: [...mois] };
}

/** Le titre tel qu'on le lit sous une arche : « Neuvaine à S. Joseph » → « Neuvaine à saint Joseph ». La fiche garde le sien. */
export const titreCourt = (t: string) =>
	t
		.replace(/\s*\([^)]*\)/g, '')
		.replace(/\s*;.*$/, '')
		.replace(/\s*:\s*/, ', ')
		.replace(/\bSte\.?\s+/g, 'sainte ')
		.replace(/\bS\.\s*/g, 'saint ')
		.replace(/\bN\.-D\.\s*/g, 'Notre-Dame ')
		.trim();

/** Une série laissée en route : on y invite, sans compter les jours manqués. Les dates du jardin ne se recommencent pas. */
export const laissee = ({ p, e }: Ligne) => e.faites > 0 && e.manquees.length > 0 && !suitLeJardin(p.id);

/** Ce qu'on lit dessous : le prochain jour, et le compte d'une série dès qu'elle est commencée. */
export function sousTitre(l: Ligne, aujourdhui: string): string {
	const { e } = l;
	const d = e.prochaine?.date;
	const jour = !d
		? ''
		: d === aujourdhui
			? 'aujourd’hui'
			: new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');
	return e.faites ? `${jour} · ${e.faites} sur ${e.serie.length}${laissee(l) ? ', à recommencer si vous voulez' : ''}` : jour;
}

/** Une œuvre par dévotion, d'après ses sujets comme sur sa fiche, sans reprendre celles déjà montrées au-dessus. */
export function oeuvresDesRayons(d: DonneesIllustrations, j: JourIllustre, lignes: Ligne[], textes: Texte[]): Map<string, Oeuvre | null> {
	const par = new Map(textes.map((t) => [t.id, t]));
	const prises = new Set<Oeuvre>();
	return new Map(
		lignes.map(({ p }) => {
			const premiere = p.textes.map((t) => par.get(t)).find((t) => !!t);
			const sujets = sujetsDeLaDevotion(d, p, premiere);
			const reste = { ...d, oeuvres: d.oeuvres.filter((o) => !prises.has(o)) };
			const propre = reste.oeuvres.some((o) => o.sujets.some((s) => sujets.includes(s)));
			const o = oeuvreDePriere(propre ? reste : d, sujets, p.id, j);
			if (o) prises.add(o);
			return [p.id, o];
		})
	);
}
