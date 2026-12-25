declare global {
	namespace App {
		interface PageState {
			/** Carte de communion ouverte sur Aujourd'hui (`/`). */
			carte?: 'communion' | 'spirituelle';
			/** Illustration ouverte en plein écran (Illustration.svelte). */
			contempler?: string;
			/** Chapelet dit grain à grain (ChapeletGrains.svelte). */
			grains?: true;
		}
	}
}
export {};
