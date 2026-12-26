/**
 * Textes des rappels (SPEC § 7). Les paroles de prière sont les premiers mots exacts d'un texte livré, coupés à une limite
 * naturelle ; rien n'est reformulé. Le reste est utilitaire : la date, l'office, le jeûne, le compte du soir. Fonctions pures.
 */

/** Ce que l'écran verrouillé d'un iPhone montre sans déplier : environ trois lignes. */
export const LONGUEUR = 120;
/** Ce qu'une phrase peut prendre de plus pour ne pas s'arrêter au milieu d'une incise. */
export const DEBORD = 40;
/** Un titre tient sur une ligne. */
const LONGUEUR_TITRE = 38;

/** Le jour suivant de `n` jours, par le calendrier (et non par 24 heures : l'heure change deux fois par an). */
export function plusJours(date: string, n: number): string {
	const [y, m, d] = date.split('-').map(Number);
	const x = new Date(Date.UTC(y, m - 1, d + n));
	return x.toISOString().slice(0, 10);
}

/** « vendredi 1er janvier ». */
export const longue = (date: string) =>
	new Date(date + 'T12:00:00')
		.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
		.replace(/(?<=\s)1(?=\s)/, '1er');

export const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Titre d'une dévotion, réduit à ce qui précède les deux-points quand il ne tient pas sur une ligne. */
export const titreCourt = (titre: string) => (titre.length > LONGUEUR_TITRE ? titre.split(/\s:\s/)[0] : titre);

/**
 * Les premiers mots d'une prière : sans rubriques, titres ni balisage, et sans les formules communes (signe de la croix).
 * Une phrase entière si elle tient, sinon jusqu'à la dernière ponctuation, puis « … ». Vide si rien ne se coupe bien.
 */
export function premiersMots(corps: string | undefined, formules: string[] = [], max = LONGUEUR): string {
	const paragraphe = (corps ?? '')
		.replace(/\r\n?/g, '\n')
		.replace(/\[r\][\s\S]*?\[\/r\]/g, '')
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.find((p) => p && !/^#/.test(p) && !/^\*[^*]*\*$/.test(p) && !formules.includes(p));
	if (!paragraphe) return '';
	const t = paragraphe
		.replace(/[*_]/g, '')
		.replace(/^[ \t]*[℣℟]\.?[ \t]*/gm, '')
		.replace(/[ \t]+/g, ' ');
	const phrase = /^[\s\S]*?[.!?](?=\s|$)/.exec(t)?.[0];
	// une exclamation très courte (« Ô Jésus ! ») appelle la suite
	const deux = phrase && phrase.length < 25 ? /^[\s\S]*?[.!?]\s[\s\S]*?[.!?](?=\s|$)/.exec(t)?.[0] : undefined;
	for (const p of [deux, phrase]) if (p && p.length <= max) return p.trim();
	if (!phrase && t.length <= max) return /[:;,]$/.test(t) ? `${t.replace(/\s*[:;,]$/, '')}…` : t.trim();
	const debut = t.slice(0, max);
	const forte = Math.max(debut.lastIndexOf(' ;'), debut.lastIndexOf(' :'));
	const coupe = forte >= 30 ? forte : debut.lastIndexOf(',');
	// une incise au début (« qui, nous le savons, ») : aller jusqu'à la ponctuation suivante, si elle n'est pas loin
	if (coupe < 60) {
		const suivante = t.slice(max).search(/\s?[;:,]/);
		if (suivante >= 0 && suivante <= DEBORD) return `${t.slice(0, max + suivante).trim()}…`;
	}
	return coupe >= 20 ? `${debut.slice(0, coupe).trim()}…` : '';
}

/** « 1re cl. » → « 1re classe ». */
export const rangEnClair = (rang: string) => rang.replace(/\bdim\. /, '').replace(/\bcl\.$/, 'classe');

/** Une énumération courte : les `n` premiers, puis « et 3 autres ». */
export function enumerer(xs: string[], n = 2): string {
	if (xs.length <= n + 1) return xs.join(' · ');
	return `${xs.slice(0, n).join(' · ')} · et ${xs.length - n} autres`;
}

/** Le rappel du soir : la formule générale (premiers mots de la prière du soir), ou le nombre de dévotions qui restent. */
export function texteDuSoir(priere: string, reste?: number): { titre: string; corps: string } {
	if (reste === undefined) return { titre: 'Prière du soir', corps: priere || 'Prière du soir et examen de conscience.' };
	if (reste <= 0) return { titre: 'Ce soir', corps: 'Toutes les dévotions du jour sont faites.' };
	return { titre: 'Prière du soir', corps: reste === 1 ? 'Il reste une dévotion.' : `Il reste ${reste} dévotions.` };
}

/** Le dernier jour préparé. */
export const TEXTE_FIN = { titre: 'Les rappels s’arrêtent ce soir', corps: 'Ouvrez Hortus Sacrum pour qu’ils continuent.' };
