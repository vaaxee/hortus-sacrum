/** Libellés de l'examen particulier, partagés par la page /examen et les insertions du jour. Module pur. */
import type { Tendance } from './carnet.ts';

/** Moins de chutes : c'est le progrès que l'examen cherche (deuxième, troisième et quatrième additions). */
export function enClair(t: Tendance): string {
	switch (t) {
		case 'baisse':
			return 'moins de chutes';
		case 'hausse':
			return 'plus de chutes';
		case 'stable':
			return 'autant de chutes';
		default:
			return '';
	}
}

export const dateLongue = (d: string) =>
	new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
export const dateCourte = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
