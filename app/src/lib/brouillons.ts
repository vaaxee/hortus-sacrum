/**
 * Enregistrer une note, sans la perdre si la page se recharge ou se ferme à cet instant : la base s'écrit en différé, et une page
 * qui s'en va interrompt l'écriture. Le texte attend donc dans `localStorage`, écrit aussitôt, jusqu'à ce que la base l'ait ;
 * sinon il est repris à l'ouverture suivante.
 */
import { get, writable } from 'svelte/store';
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

// ------------------------------------------------------------------ l'intention tapée et pas encore ajoutée
const ATTENTE = 'intention-attente';
const gardee = (): string => {
	try {
		return localStorage.getItem(ATTENTE) ?? '';
	} catch {
		return '';
	}
};
const attente = writable(gardee());
/** Ce qui est dans le champ de « Mes intentions » ; il revient si le téléphone ferme l'app. */
export const intentionEnAttente = { subscribe: attente.subscribe };
export function poserIntentionEnAttente(texte: string): void {
	attente.set(texte);
	try {
		if (texte) localStorage.setItem(ATTENTE, texte);
		else localStorage.removeItem(ATTENTE);
	} catch {
		/* stockage indisponible : le champ seul */
	}
}

const INTENTION_DE_COTE = 'sync-intention:';
/** Au changement de compte, elle part avec l'ancien. À appeler dans la transaction ; le champ se vide ensuite. */
export async function mettreIntentionDeCote(compte: string): Promise<void> {
	const texte = gardee() || get(attente);
	if (texte.trim()) await db.meta.put({ cle: INTENTION_DE_COTE + compte, valeur: texte });
}
/** Ce compte revient : son texte aussi. Un champ déjà occupé reste ; l'autre texte attend qu'il soit libre. */
export async function reprendreIntentionDeCote(compte: string): Promise<void> {
	const cle = INTENTION_DE_COTE + compte;
	const texte = (await db.meta.get(cle))?.valeur as string | undefined;
	if (!texte || gardee() || get(attente)) return;
	poserIntentionEnAttente(texte);
	await db.meta.delete(cle);
}
