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
	{#if m.horsChapelet}<p class="livre hors">Texte ancien non écrit pour le chapelet.</p>{/if}
	<p class="livre">{@html m.livre}</p>
	{#if m.tout}
		<button type="button" class="brut lire" aria-expanded={ouvert} onclick={() => (ouvert = !ouvert)}
			>{ouvert ? 'Replier le texte' : 'Lire tout le texte'}</button
		>
	{/if}
</div>

<style>
	.meditation {
		margin: var(--hs-e4) 0;
		padding: var(--hs-e3) 0;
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
	.meditation .livre {
		margin: var(--hs-e3) 0 0;
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--hs-encre-douce);
	}
	.meditation .hors {
		font-style: italic;
	}
	.meditation .hors + .livre {
		margin-top: 2px;
	}
	.meditation button.brut.lire {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-bottom: calc(-1 * var(--hs-e2));
		padding: 0;
		border: 0;
		background: none;
		font-family: var(--hs-interface);
		font-size: 0.9375rem;
		color: var(--hs-lapis);
		text-decoration: underline;
		text-decoration-color: var(--hs-or-trait);
		text-underline-offset: 4px;
		cursor: pointer;
	}
</style>
