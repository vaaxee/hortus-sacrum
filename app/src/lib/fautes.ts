/**
 * « Signaler une faute » : rien ne part sans un toucher sur « Envoyer la remarque ». Partent la prière (son identifiant livré), le passage
 * et la remarque ; ni nom, ni courriel, ni compte, ni identifiant d'appareil, même si l'on est connecté : la demande porte la
 * seule clé publique de l'app. La table n'accepte que des ajouts (supabase/migrations/20270101100000_fautes_signalees.sql).
 */
import { SUPABASE_CLE, SUPABASE_URL } from './config.ts';

export const PASSAGE_MAX = 600;
export const REMARQUE_MAX = 1000;

export interface Faute {
	texteId: string;
	passage: string;
	remarque: string;
}

export const corpsDeLaFaute = (f: Faute) => ({
	texte_id: f.texteId,
	passage: f.passage.trim().slice(0, PASSAGE_MAX),
	remarque: f.remarque.trim().slice(0, REMARQUE_MAX)
});

export async function signalerFaute(f: Faute): Promise<void> {
	const r = await fetch(`${SUPABASE_URL}/rest/v1/fautes_signalees`, {
		method: 'POST',
		headers: { apikey: SUPABASE_CLE, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
		body: JSON.stringify(corpsDeLaFaute(f)),
		credentials: 'omit',
		referrerPolicy: 'no-referrer'
	});
	if (!r.ok) throw new Error(`signalement : ${r.status}`);
}
