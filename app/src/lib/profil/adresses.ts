/**
 * Anciennes adresses du Profil et des Réglages, quand tout tenait sur une page : chacune mène à la page qui porte maintenant
 * ce qu'elle montrait. La requête et le fragment du lien de connexion par courriel sont gardés (sync.ts les lit).
 */
const ANCRES: Record<string, string> = {
	'#reponses': '/profil/moi/reponses',
	'#temperament': '/profil/moi/temperament',
	'#prieres': '/profil/prieres/choisir',
	'#couronnes': '/profil/prieres/couronnes',
	'#reglages': '/profil/application',
	'#compte': '/profil/application/compte'
};

export function ancienneAdresse(search: string, hash: string): string | null {
	const q = new URLSearchParams(search);
	const duCourriel = /(access_token|error|type)=/.test(hash) || q.has('code') || q.has('token_hash') || q.has('error');
	if (duCourriel || q.has('compte')) return `/profil/application/compte${search}${duCourriel ? hash : ''}`;
	return Object.hasOwn(ANCRES, hash) ? ANCRES[hash] : null;
}
