/**
 * L'avancée d'aujourd'hui, pour la barre du bas. L'écran Aujourd'hui, qui la calcule déjà, la donne (`poser`) ; ailleurs, elle
 * n'est recalculée que si une coche a changé depuis, ou si rien ne l'a encore donnée.
 */
import { liveQuery } from 'dexie';
import { avanceeDuJour, empreinteDuJour, type Avancee } from './programme/avancee.ts';

let connue = $state.raw<(Avancee & { date: string; empreinte: string }) | null>(null);
/** Ce que dit la base à l'instant : un écran encore en train de lire ses coches ne fait pas retomber les perles. */
let vive = $state.raw<{ date: string; empreinte: string } | null>(null);

export const avancee = {
	du: (date: string): Avancee | null => (connue?.date === date ? connue : null),
	poser(date: string, empreinte: string, a: Avancee) {
		if (vive?.date !== date || vive.empreinte !== empreinte) return;
		if (connue?.date === date && connue.empreinte === empreinte && connue.faits === a.faits && connue.total === a.total) return;
		connue = { ...a, date, empreinte };
	},
	/** `patience` : le temps (ms) laissé à l'écran affiché pour donner lui-même le compte. */
	suivre(date: string, patience: () => number): () => void {
		let minuterie: ReturnType<typeof setTimeout> | undefined;
		let fini = false;
		const abo = liveQuery(() => empreinteDuJour(date)).subscribe({
			next: (empreinte) => {
				vive = { date, empreinte };
				clearTimeout(minuterie);
				const encore = () => !fini && vive?.empreinte === empreinte && !(connue?.date === date && connue.empreinte === empreinte);
				minuterie = setTimeout(async () => {
					if (!encore()) return;
					const a = await avanceeDuJour(date).catch((e) => void console.error(e));
					if (a && encore()) connue = { ...a, date, empreinte };
				}, patience());
			},
			error: (e) => console.error(e)
		});
		return () => {
			fini = true;
			clearTimeout(minuterie);
			abo.unsubscribe();
		};
	}
};
