/** L'attente écrite dans app.html (le nom, un filet d'or, une phrase) se retire quand la page a de quoi se montrer. */
export function leverLAttente(): void {
	document.getElementById('attente')?.remove();
}
