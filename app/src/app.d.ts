declare global {
	/** Octets de static/oeuvres, mesurés à la construction (vite.config.ts). */
	const __POIDS_GRANDES_IMAGES__: number;
	namespace App {
		interface PageState {
			/** Carte de communion ouverte sur Aujourd'hui (`/`). */
			carte?: 'communion' | 'spirituelle';
			/** Illustration ouverte en plein écran (Illustration.svelte). */
			contempler?: string;
			/** Couronne ouverte sur la page « Mes couronnes ». */
			couronne?: string;
			/** Chapelet dit grain à grain (ChapeletGrains.svelte). */
			grains?: true;
			/** Écran du parcours de première ouverture (Ouverture.svelte), et combien d'écrans sont empilés derrière lui. */
			ouverture?: { ecran: string; pas: number };
		}
	}
}
export {};
