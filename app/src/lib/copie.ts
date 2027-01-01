/** Une copie de toutes les données, dans un fichier que l'utilisateur garde lui-même. */
import { exporter } from './db.ts';
import { livrerLaSuite } from './seed.ts';

/**
 * Sur iPhone, l'app de l'écran d'accueil ne télécharge pas toujours : la feuille de partage (« Enregistrer dans Fichiers ») est
 * la voie sûre. Ailleurs, un téléchargement. Faux si l'utilisateur a refermé la feuille sans rien garder.
 */
export async function enregistrerUneCopie(): Promise<boolean> {
	// une copie entière ; si des textes livrés n'arrivent pas, elle part sans eux et dit lesquels (meta « sources ») : l'app les livre
	// de nouveau après la restauration, et rien de ce que l'utilisateur a écrit n'attend le réseau
	await livrerLaSuite().catch((e) => console.error('textes', e));
	const s = await exporter();
	const nom = `hebdomada-${s.date.slice(0, 10)}.json`;
	const fichier = new File([JSON.stringify(s, null, 1)], nom, { type: 'application/json' });
	if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({ files: [fichier] })) {
		try {
			await navigator.share({ files: [fichier] });
			return true;
		} catch (e) {
			if ((e as Error).name === 'AbortError') return false;
			// un téléchargement se perdrait sans rien dire : l'app propose de recommencer
			throw e;
		}
	}
	const url = URL.createObjectURL(fichier);
	const a = document.createElement('a');
	a.href = url;
	a.download = nom;
	a.click();
	// Safari lit l'adresse après le geste
	setTimeout(() => URL.revokeObjectURL(url), 60_000);
	return true;
}
