import { readdirSync, statSync } from 'node:fs';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

// Poids des grandes images, mesuré à la construction : Réglages l'annonce avant de les télécharger.
const oeuvres = new URL('./static/oeuvres/', import.meta.url);
const poidsGrandes = readdirSync(oeuvres).reduce((total, f) => total + statSync(new URL(f, oeuvres)).size, 0);

export default defineConfig({
	define: { __POIDS_GRANDES_IMAGES__: poidsGrandes },
	plugins: [
		sveltekit({
			// App entièrement statique (PWA) : les données vivent dans le navigateur.
			adapter: adapter({ fallback: 'index.html' }),
			// chemins absolus (/_app/…) : la page unique gardée hors ligne par le service worker sert toutes les adresses,
			// /lecture/doctrine comme /, et ne doit pas chercher ses fichiers dans /lecture/_app/
			paths: { relative: false },
			// enregistré par la mise en page (lib/hors-ligne.ts) : à la première visite, une fois l'app ouverte
			serviceWorker: { register: false }
		})
	],
	test: { include: ['src/**/*.test.ts'] }
});
