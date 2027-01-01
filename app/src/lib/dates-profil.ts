/**
 * Dates du profil spirituel (sacrements reçus) : une seule ligne par sacrement dans `db.fetes`, écrite par le Profil et par
 * le parcours de première ouverture. Seuls le jour et le mois comptent pour l'anniversaire ; l'année est facultative.
 */
import { creer, db, enregistrer, mettreALaCorbeille, nouvelId } from './db.ts';
import type { FetePerso } from './types.ts';

export const SACREMENTS: [string, string][] = [
	['bapteme', 'Baptême'],
	['ceremonies-bapteme', 'Cérémonies du baptême suppléées'],
	['confirmation', 'Confirmation'],
	['communion', 'Première communion'],
	['communion-solennelle', 'Communion solennelle'],
	['mariage', 'Mariage'],
	['ordre', 'Ordination ou profession religieuse']
];
/** Clés des sacrements : une ligne chacune (fusion au compte, anniversaires). */
export const CLES_DES_SACREMENTS = SACREMENTS.map(([cle]) => cle);

const TITRES: Record<string, string> = {
	bapteme: 'Anniversaire de mon baptême',
	'ceremonies-bapteme': 'Anniversaire des cérémonies de mon baptême',
	confirmation: 'Anniversaire de ma confirmation',
	communion: 'Anniversaire de ma première communion',
	'communion-solennelle': 'Anniversaire de ma communion solennelle',
	mariage: 'Anniversaire de mon mariage',
	ordre: 'Anniversaire de mon ordination ou de ma profession'
};

/** Le quantième d'un anniversaire, à la suite du titre ; le mot « anniversaire » n'est pas redit quand le titre le porte. */
export function quantieme(f: Pick<FetePerso, 'titre' | 'annee'>, annee: number): string {
	if (!f.annee || annee <= f.annee) return '';
	const n = annee - f.annee;
	const rang = `${n}${n === 1 ? 'er' : 'e'}`;
	return /anniversaire/i.test(f.titre) ? ` (le ${rang})` : `, ${rang} anniversaire`;
}

export interface DateDuProfil {
	jour: number;
	mois: number;
	annee?: number;
}

const JOURS_DU_MOIS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** Un jour qui existe (le 29 février sans année est admis) ; l'année, si elle est dite, ni future ni d'avant 1900. */
export function dateValide(d: DateDuProfil, aujourdhui = new Date()): boolean {
	if (!Number.isInteger(d.jour) || !Number.isInteger(d.mois) || d.mois < 1 || d.mois > 12 || d.jour < 1) return false;
	if (d.jour > JOURS_DU_MOIS[d.mois - 1]) return false;
	if (d.annee === undefined) return true;
	if (!Number.isInteger(d.annee) || d.annee < 1900) return false;
	const date = new Date(d.annee, d.mois - 1, d.jour);
	return date.getMonth() === d.mois - 1 && date.getTime() <= aujourdhui.getTime();
}

/** La ligne d'un sacrement, s'il a sa date. */
export async function dateDuProfil(cle: string): Promise<FetePerso | undefined> {
	const lignes = await db.fetes.filter((f) => f.profil === cle && !f.supprimeLe).toArray();
	return lignes.sort((a, b) => a.mois - b.mois || a.jour - b.jour)[0];
}

/**
 * Enregistre la date d'un sacrement (une seule ligne par sacrement) ; `null` l'ôte. Sans changement, rien n'est écrit. Une
 * transaction : le jour, le mois et l'année se tapent vite, et chaque écriture doit voir la ligne posée par la précédente.
 */
export const poserDate = (cle: string, d: DateDuProfil | null): Promise<void> =>
	db.transaction('rw', db.fetes, db.versions, () => ecrireDate(cle, d));
async function ecrireDate(cle: string, d: DateDuProfil | null): Promise<void> {
	const existant = await dateDuProfil(cle);
	if (!d) {
		if (existant) await mettreALaCorbeille('fetes', existant.id);
		return;
	}
	if (existant) {
		if (existant.jour === d.jour && existant.mois === d.mois && existant.annee === d.annee) return;
		const { annee: _a, ...reste } = existant;
		await enregistrer<FetePerso>('fetes', { ...reste, mois: d.mois, jour: d.jour, ...(d.annee !== undefined && { annee: d.annee }) });
		return;
	}
	const [, nom] = SACREMENTS.find(([c]) => c === cle) ?? [cle, cle];
	await creer<FetePerso>('fetes', {
		id: nouvelId(),
		origine: 'personnel',
		titre: TITRES[cle] ?? `Anniversaire : ${nom}`,
		genre: 'anniversaire',
		mois: d.mois,
		jour: d.jour,
		...(d.annee !== undefined && { annee: d.annee }),
		rappelVeille: true,
		notes: '',
		profil: cle
	});
}
