/** Règles de l'envoi (fonction Supabase envoyer-rappels) : un échec passager se réessaie, un rappel parti ne repart pas. */
import { describe, expect, it } from 'vitest';
import { lireReponse, suite } from '../../../supabase/functions/envoyer-rappels/regles.ts';

describe('réponse du service d’envoi', () => {
	it('abonnement mort, échec passager, refus', () => {
		expect([404, 410].map(lireReponse)).toEqual(['mort', 'mort']);
		expect([undefined, 408, 429, 500, 503].map(lireReponse)).toEqual(Array(5).fill('passager'));
		expect([400, 403, 413].map(lireReponse)).toEqual(Array(3).fill('refus'));
	});
	it('reçu une fois : envoyé, même si un autre abonnement a échoué', () => {
		expect(suite(['passager', 'envoye'])).toEqual({ envoye: true });
	});
	it('jamais « envoyé » quand rien n’est parti', () => {
		expect(suite(['passager', 'mort'])).toEqual({ reprendre: true });
		expect(suite(['mort'])).toEqual({ echec: 'aucun abonnement' });
		expect(suite([])).toEqual({ echec: 'aucun abonnement' });
		expect(suite(['refus'])).toEqual({ echec: 'refusé par le service d’envoi'.replace('’', "'") });
	});
});
