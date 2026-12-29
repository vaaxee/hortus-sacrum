/**
 * MAQUETTES de la direction « française » (lot 12, docs/conception/DIRECTION_FRANCAISE_2026-12-28.md) : trois partis à
 * comparer dans l'app réelle, avant tout choix. Ce n'est pas une direction : ni réglage, ni valeur de `hs-da`, rien
 * d'écrit sur l'appareil hors de l'onglet ouvert.
 *
 *   ?apercu=fa | fb | fc   habille l'onglet (gardé pour la session de l'onglet) ; ?apercu=non le retire
 *   &arche=cintre          en sombre, garde le plein cintre au lieu de l'arc brisé (partis A et B)
 *   &oeuvres=fr            montre, sur Aujourd'hui et sur la page d'une prière, l'œuvre française retenue pour la maquette
 *
 * Sans le paramètre, ni la feuille de style, ni les polices, ni les images ne sont demandées. L'habillage se pose sur la
 * direction latine (jetons et ornements) : en direction grecque, il ne fait rien.
 */
const PARTIS = ['fa', 'fb', 'fc'];
const CLE = 'hs-apercu';

function lireLaSession(): string | null {
	try {
		return sessionStorage.getItem(CLE);
	} catch {
		return null;
	}
}
function garderPourLaSession(parti: string | null) {
	try {
		if (parti) sessionStorage.setItem(CLE, parti);
		else sessionStorage.removeItem(CLE);
	} catch {
		/* rien à garder */
	}
}

export async function apercuFrancais() {
	const q = new URLSearchParams(location.search);
	const demande = q.get('apercu');
	if (demande === 'non') garderPourLaSession(null);
	const parti = demande ?? lireLaSession();
	if (!parti || !PARTIS.includes(parti)) return;
	garderPourLaSession(parti);
	await import('./francaise.css');

	const html = document.documentElement;
	const sombre = matchMedia('(prefers-color-scheme: dark)');
	const poser = () => {
		if (html.dataset.da === 'grecque') {
			delete html.dataset.apercu;
			return;
		}
		html.dataset.apercu = parti;
		// le thème résolu (réglage, sinon celui de l'appareil) : la maquette n'écrit ses jetons qu'une fois par thème
		html.dataset.apercuTheme = html.dataset.theme ?? (sombre.matches ? 'nuit' : 'jour');
		const barre = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
		if (barre) barre.content = getComputedStyle(document.body).backgroundColor;
	};
	if (q.get('arche') === 'cintre') html.dataset.apercuArche = 'cintre';
	if (q.get('oeuvres') === 'fr') html.dataset.apercuOeuvres = 'fr';
	poser();
	sombre.addEventListener('change', poser);
	new MutationObserver(poser).observe(html, { attributes: true, attributeFilter: ['data-theme', 'data-da'] });
}
