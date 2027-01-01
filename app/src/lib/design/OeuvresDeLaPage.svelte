<script lang="ts">
	/** Au pied d'une galerie : le titre, l'auteur et la source de chaque œuvre montrée au-dessus. */
	import Icone from './Icone.svelte';
	import { credit, type Oeuvre } from '../illustrations.ts';

	let { oeuvres }: { oeuvres: (Oeuvre | null | undefined)[] } = $props();
	const liste = $derived([...new Map(oeuvres.flatMap((o) => (o ? [[o.id, o] as const] : []))).values()]);
</script>

{#if liste.length}
	<details class="oeuvres">
		<summary>Les œuvres de cette page<Icone nom="chevron" taille={18} /></summary>
		<ul>
			{#each liste as o (o.id)}
				<li><a href={o.page} target="_blank" rel="noopener"><em>{o.titre}</em>, {credit(o)}</a></li>
			{/each}
		</ul>
	</details>
{/if}

<style>
	.oeuvres {
		margin-top: var(--hs-e6);
		text-align: center;
		color: var(--hs-encre-douce);
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 44px;
	}
	summary :global(svg) {
		flex: none;
		transform: rotate(90deg);
	}
	details[open] > summary :global(svg) {
		transform: rotate(-90deg);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.9375rem;
	}
	a {
		display: block;
		padding: 10px 0;
		line-height: 1.5;
		color: inherit;
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
	@media print {
		.oeuvres {
			display: none;
		}
	}
	:global(:root[data-eglise]) .oeuvres {
		display: none;
	}
</style>
