/**
 * Envoyer une prière (mission 14, choix 9 A) : le lien de sa page, par la feuille de partage du téléphone, sinon dans le
 * presse-papiers. Le lien ne porte que l'identifiant livré : ni date, ni réglage, ni rien de la personne.
 */
import type { Texte } from './types.ts';

/** Ce qui s'envoie ; null pour un ajout personnel, qui n'existe que dans cet appareil : son lien n'ouvrirait rien ailleurs. */
export function envoiDe(t: Pick<Texte, 'id' | 'origine' | 'original' | 'titre'>, site: string): { title: string; url: string } | null {
	if (t.origine === 'personnel') return null;
	// le titre livré, et non celui que l'utilisateur a pu écrire
	let title = t.titre;
	if (t.original) title = (JSON.parse(t.original) as { titre?: string }).titre ?? 'Prière';
	return { title, url: `${site}/prieres/${encodeURIComponent(t.id)}` };
}

export type Suite = 'partage' | 'copie' | 'annule' | 'echec';

export async function envoyer(
	envoi: { title: string; url: string },
	nav: { share?: (d: ShareData) => Promise<void>; clipboard?: Pick<Clipboard, 'writeText'> } = navigator
): Promise<Suite> {
	if (nav.share) {
		try {
			await nav.share(envoi);
			return 'partage';
		} catch (e) {
			// feuille refermée sans envoyer : rien d'autre à faire
			if ((e as Error)?.name === 'AbortError') return 'annule';
		}
	}
	try {
		if (!nav.clipboard) return 'echec';
		await nav.clipboard.writeText(envoi.url);
		return 'copie';
	} catch {
		return 'echec';
	}
}
