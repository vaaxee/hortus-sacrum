<script lang="ts" module>
	/** La méditation d'un mystère, déjà rendue par la page. */
	export interface Meditation {
		fruit?: string;
		debut: string;
		/** Le texte entier, quand le début ne dit pas tout. */
		tout?: string;
		livre: string;
		horsChapelet?: boolean;
	}
</script>

<script lang="ts">
	/** Avant la dizaine : une ou deux phrases d'un livre ancien, le texte entier sous un bouton, et le nom du livre. */
	let { m }: { m: Meditation } = $props();
	let ouvert = $state(false);
</script>

<div class="meditation">
	<div class="lecture">
		{#if ouvert && m.tout}{@html m.tout}{:else}{#if m.fruit}<div class="fruit">{@html m.fruit}</div>{/if}{@html m.debut}{/if}
	</div>
	<p class="livre">
		{#if m.horsChapelet}Texte ancien non écrit pour le chapelet.
		{/if}{@html m.livre}
	</p>
	{#if m.tout}
		<button type="button" class="brut interface" aria-expanded={ouvert} onclick={() => (ouvert = !ouvert)}
			>{ouvert ? 'Replier le texte' : 'Lire tout le texte'}</button
		>
	{/if}
</div>

<style>
	.meditation {
		margin: var(--hs-e4) 0;
		padding: var(--hs-e3) 0 var(--hs-e1);
		border-block: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.meditation :global(.lecture > :first-child) {
		margin-top: 0;
	}
	.meditation :global(.lecture > :last-child) {
		margin-bottom: 0;
	}
	.meditation .lecture {
		max-width: none;
	}
	.livre {
		margin: var(--hs-e2) 0 0;
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--hs-encre-douce);
	}
	button {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		font-size: var(--hs-t0);
		color: var(--hs-lapis);
		cursor: pointer;
	}
</style>
