<script lang="ts">
	/** L'oraison latine de la messe du saint, à déplier sous la prière au saint du jour (priere-du-saint.ts). */
	import BoutonLangue from './BoutonLangue.svelte';
	import { depliees } from './langues.ts';
	import { rendre } from './markup.ts';

	let { latin }: { latin: string } = $props();
	const CLE = 'oraison-du-saint';
</script>

<BoutonLangue cle={CLE} />
<div class="autre-langue lecture" data-autre={CLE} lang="la" hidden={!$depliees.has(CLE)}>{@html rendre(latin)}</div>

<style>
	.lecture :global(p) {
		margin-top: 0;
		font-size: 1.0625rem;
	}
</style>
