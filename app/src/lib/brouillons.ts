/**
 * Enregistrer une note, sans la perdre si la page se recharge ou se ferme à cet instant : la base s'écrit en différé, et une page
 * qui s'en va interrompt l'écriture. Le texte attend donc dans `localStorage`, écrit aussitôt, jusqu'à ce que la base l'ait ;
 * sinon il est repris à l'ouverture suivante.
 */
import { creer, db, enregistrer } from './db.ts';
import { reprendreMarques } from './livres.ts';
import { fondre } from './notes-libres.ts';
import type { NoteJour } from './types.ts';

const PREFIXE = 'note-attente:';
interface Brouillon {
	jour: string;
	/** Le texte d'où l'on est parti. */
	depuis: string;
	ici: string;
}

export async function garderNote(cle: string, b: Brouillon): Promise<void> {
	const attente = JSON.stringify(b);
	try {
		localStorage.setItem(PREFIXE + cle, attente);
	} catch {
		/* stockage indisponible : la base seule */
	}
	await db.transaction('rw', db.notes, db.versions, async () => {
		const existante = await db.notes.get(cle);
		const la = existante?.corps ?? '';
		const corps = la === b.depuis ? b.ici : fondre(la, b.ici, b.depuis);
		if (existante) {
			if (corps !== la) await enregistrer('notes', { ...existante, corps });
		} else if (corps.trim()) await creer<NoteJour>('notes', { id: cle, origine: 'personnel', date: b.jour, corps });
	});
	// une frappe plus récente attend peut-être à son tour
	try {
		if (localStorage.getItem(PREFIXE + cle) === attente) localStorage.removeItem(PREFIXE + cle);
	} catch {
		/* stockage indisponible */
	}
}

/** Les notes et le marque-page que la dernière page n'a pas eu le temps d'enregistrer. */
export async function reprendreBrouillons(): Promise<void> {
	let cles: string[];
	try {
		cles = Object.keys(localStorage).filter((k) => k.startsWith(PREFIXE));
	} catch {
		return;
	}
	for (const k of cles) {
		const lu = localStorage.getItem(k);
		if (!lu) continue;
		let b: Brouillon;
		try {
			b = JSON.parse(lu) as Brouillon;
		} catch {
			localStorage.removeItem(k);
			continue;
		}
		await garderNote(k.slice(PREFIXE.length), b);
	}
	await reprendreMarques();
}
