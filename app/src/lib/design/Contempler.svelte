<script lang="ts">
	import { tick } from 'svelte';
	import { credit, derriere, fichier, srcset, type Oeuvre } from '../illustrations.ts';

	/**
	 * Une œuvre en plein écran, pour la contempler : entière d'abord, agrandie si on la touche ; titre, auteur, date et musée.
	 * Échap, « Fermer » et le bouton retour du téléphone la referment (l'appelant tient l'entrée d'historique).
	 */
	let { oeuvre, fermer }: { oeuvre: Oeuvre; fermer: () => void } = $props();
	let grande = $state(false);
	let toile: HTMLElement | undefined = $state();

	function montrer(el: HTMLDialogElement) {
		el.showModal();
		return () => el.close();
	}
	async function agrandir(ev: MouseEvent) {
		// le point touché reste sous le doigt ; au clavier, le milieu
		const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
		const x = ev.detail ? (ev.clientX - r.left) / r.width : 0.5;
		const y = ev.detail ? (ev.clientY - r.top) / r.height : 0.4;
		grande = !grande;
		await tick();
		if (grande && toile) toile.scrollTo(x * toile.scrollWidth - toile.clientWidth / 2, y * toile.scrollHeight - toile.clientHeight / 2);
	}
</script>

<dialog
	class="contempler"
	aria-label="{oeuvre.titre}, {credit(oeuvre)}"
	{@attach montrer}
	oncancel={(ev) => {
		ev.preventDefault();
		ev.stopPropagation();
		fermer();
	}}
>
	<button class="discret sortir" autofocus onclick={fermer}>Fermer</button>
	<div class="toile" class:grande bind:this={toile} style="--rapport: {oeuvre.l / oeuvre.h}">
		<button class="brut vue" onclick={agrandir} aria-pressed={grande} aria-label={grande ? 'Voir l’œuvre entière' : 'Agrandir l’œuvre'}>
			<img
				src={fichier(oeuvre)}
				srcset={srcset(oeuvre)}
				sizes={grande ? '1200px' : '100vw'}
				alt="{oeuvre.titre} ({oeuvre.genre})"
				width={oeuvre.l}
				height={oeuvre.h}
				style="background: {derriere(oeuvre)} url({fichier(oeuvre)}) center / 100% 100%"
			/>
		</button>
	</div>
	<p class="notice">
		<em>{oeuvre.titre}</em><br />{credit(oeuvre)}<br />
		<a href={oeuvre.page} target="_blank" rel="noopener">{oeuvre.musee}</a>
	</p>
</dialog>

<style>
	.contempler {
		/* une salle sombre dans les deux moments : seule l'œuvre éclaire */
		--salle: #1a080d;
		--clair: #f3e9dc;
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom);
		border: 0;
		background: var(--salle);
		color: var(--clair);
		overflow: hidden;
	}
	:global(:root[data-da='grecque']) .contempler {
		--salle: #0a0934;
	}
	:global(:root[data-da='francaise']) .contempler {
		--salle: #080a15;
	}
	.contempler[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
	}
	.sortir {
		justify-self: end;
		color: var(--clair);
	}
	.toile {
		overflow: auto;
		overscroll-behavior: contain;
		display: grid;
		place-items: safe center;
	}
	.vue {
		display: block;
		padding: 0;
		border: 0;
		background: none;
		line-height: 0;
		min-height: 0;
		cursor: zoom-in;
		/* l'œuvre entière, dans la place qui reste */
		width: min(100vw, calc((100dvh - 11rem) * var(--rapport)));
	}
	.grande .vue {
		width: max(180vw, calc(180dvh * var(--rapport)));
		max-width: 1600px;
		cursor: zoom-out;
	}
	.vue:focus-visible {
		outline-offset: -4px;
	}
	.vue img {
		width: 100%;
		height: auto;
		max-width: none;
	}
	.notice {
		margin: 0;
		padding: var(--hs-e3) var(--hs-marge-mobile) var(--hs-e4);
		text-align: center;
		font-size: 1rem;
		line-height: 1.35;
	}
	.notice a {
		color: #ecd08a;
	}
</style>
