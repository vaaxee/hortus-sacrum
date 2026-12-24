declare global {
	namespace App {
		interface PageState {
			/** Carte de communion ouverte sur Aujourd'hui (`/`). */
			carte?: 'communion' | 'spirituelle';
		}
	}
}
export {};
