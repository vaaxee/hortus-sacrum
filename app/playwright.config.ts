// Tests de bout en bout (plan général : rôle « Qualité »). Lancer, après `npm run build` : npm run test:e2e
// Trois projets : bureau en clair, bureau en sombre (prefers-color-scheme), téléphone.
// Le navigateur est le Chromium installé avec Playwright ; la version de @playwright/test est fixée pour lui répondre.
import { defineConfig, devices } from '@playwright/test';

// HS_PORT : un autre port, quand plusieurs copies de travail lancent leurs tests en même temps.
const PORT = Number(process.env.HS_PORT ?? 4180);
const ORIGINE = `http://localhost:${PORT}`;
/**
 * La bascule clair/sombre selon l'heure est allumée d'office dans l'app : laissée telle, le thème des tests dépendrait de
 * l'heure où on les lance. Les trois projets l'éteignent donc (leur thème est celui de `colorScheme`) ; theme-heure.spec.ts
 * la rallume, horloge figée.
 */
export const BASCULE_ETEINTE = { cookies: [], origins: [{ origin: ORIGINE, localStorage: [{ name: 'hs-theme-heure', value: 'non' }] }] };

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: 0,
	reporter: [['list']],
	use: {
		baseURL: ORIGINE,
		storageState: BASCULE_ETEINTE,
		locale: 'fr-FR',
		timezoneId: 'Europe/Paris',
		trace: 'off'
	},
	projects: [
		{ name: 'bureau-clair', use: { ...devices['Desktop Chrome'], colorScheme: 'light' } },
		{ name: 'bureau-sombre', use: { ...devices['Desktop Chrome'], colorScheme: 'dark' } },
		{ name: 'telephone', use: { ...devices['Pixel 7'] } }
	],
	webServer: {
		command: `npx vite preview --port ${PORT} --strictPort`,
		port: PORT,
		reuseExistingServer: !process.env.CI,
		timeout: 60_000
	}
});
