<script lang="ts">
	/** Titre où « Notre-Seigneur », « Notre-Dame » et « Jésus-Christ » ne se coupent pas au trait d'union ; le texte reste celui de la donnée. */
	let { texte }: { texte: string } = $props();
	const morceaux = $derived(texte.split(/(Notre-(?:Seigneur|Dame)|Jésus-Christ)/));
</script>

{#each morceaux as m, i (i)}{#if i % 2}<span>{m}</span>{:else}{m}{/if}{/each}

<style>
	span {
		/* d'un seul tenant tant qu'il tient sur la ligne ; sur un écran très étroit, il se coupe plutôt que de déborder */
		display: inline-block;
		max-width: 100%;
	}
</style>
