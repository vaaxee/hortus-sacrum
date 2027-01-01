let dire = () => {};
/** Tenue quand l'attente s'est retirée : le premier écran est là. */
export const premierEcran = new Promise<void>((r) => (dire = r));

/** L'attente écrite dans app.html (le nom, un filet d'or, une phrase) se retire quand la page a de quoi se montrer. */
export function leverLAttente(): void {
	document.getElementById('attente')?.remove();
	dire();
}
