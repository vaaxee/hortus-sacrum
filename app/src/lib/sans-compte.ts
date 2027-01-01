import { iso } from './calendrier.ts';
import { db } from './db.ts';
import { intentionsDepuis } from './intentions.ts';

/** L'app sert depuis sept jours, quelque chose y est noté, et aucun compte ne l'a jamais gardé. */
export async function sansCompteDepuisUneSemaine(maintenant: Date): Promise<boolean> {
	const fermes = await db.meta.bulkGet(['sync-proprietaire', 'sync-avis-compte', 'sync-avis-jour']);
	if (fermes.some((m) => m?.valeur)) return false;
	const limite = new Date(maintenant);
	limite.setDate(limite.getDate() - 7);
	// l'heure de la coche, et non son jour : on peut cocher un jour passé
	if (await db.coches.filter((c) => c.horodatage <= limite.toISOString() && c.date <= iso(maintenant)).first()) return true;
	const intentions = await intentionsDepuis();
	if (intentions && intentions <= limite.toISOString()) return true;
	const ancien = (o: { creeLe: string; supprimeLe?: string }) => !o.supprimeLe && o.creeLe <= limite.toISOString();
	return !!((await db.notes.filter(ancien).first()) ?? (await db.fetes.filter(ancien).first()));
}
