<script lang="ts">
	import type { Couronne } from '#lib/couronnes.ts';
	import { objetsDe } from '#lib/couronnes.ts';
	import Ornement from './Ornement.svelte';
	import Recompense from './Recompense.svelte';

	/** Une seule carte pour tout ce que les prières passées ont déjà donné, le jour où les médailles arrivent dans l'app. */
	let { recues, fermer }: { recues: Couronne[]; fermer: () => void } = $props();
	const objets = $derived(objetsDe(recues));
</script>

<article class="resume">
	<h2>Ce que vous avez reçu</h2>
	<p>Chaque dévotion a maintenant sa médaille ou son image. Vos prières passées sont comptées.</p>
	<Ornement nom="fleuron" />
	<ul>
		{#each objets as c (c.id)}
			<li>
				<span class="objet {c.forme}"><Recompense {c} /></span>
				<b>{c.titre}</b>
				<span class="quete">{c.quete}</span>
			</li>
		{/each}
	</ul>
	<div class="actions">
		<a class="bouton" href="/profil/prieres/couronnes" onclick={fermer}>Mes couronnes</a>
		<button class="principal" onclick={fermer}>Deo gratias</button>
	</div>
</article>

<style>
	.resume {
		width: 100%;
		max-width: 30rem;
		margin: 0 auto;
		padding: var(--hs-e5) var(--hs-e4);
		background: var(--hs-fond);
		border: 1px solid var(--hs-or-trait);
		text-align: center;
		overflow-wrap: break-word;
	}
	h2 {
		margin: 0 0 var(--hs-e2);
		font: 500 1.75rem/1.2 var(--hs-titre);
		text-wrap: balance;
	}
	p {
		margin: 0 0 var(--hs-e3);
		text-wrap: balance;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--hs-e5) var(--hs-e3);
		list-style: none;
		margin: var(--hs-e4) 0 0;
		padding: 0;
	}
	li {
		display: flex;
		flex-direction: column;
		align-items: center;
		flex: 0 1 calc((100% - var(--hs-e3)) / 2);
		min-width: min(7.5rem, 100%);
		max-width: 12rem;
	}
	.objet {
		display: grid;
		place-items: center;
		width: 100%;
		max-width: 112px;
		height: 132px;
		margin-bottom: var(--hs-e2);
	}
	.objet.retable {
		max-width: 86px;
	}
	.objet.image,
	.objet.enluminure {
		max-width: 89px;
	}
	b {
		font-size: 1.0625rem;
		font-weight: 500;
		line-height: 1.2;
		text-wrap: balance;
	}
	.quete {
		margin-top: 2px;
		font-size: 0.9375rem;
		line-height: 1.3;
		color: var(--hs-encre-douce);
		text-wrap: balance;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--hs-e3);
		margin-top: var(--hs-e5);
	}
	.actions > * {
		flex: 1 1 8rem;
		min-height: 48px;
	}
</style>
