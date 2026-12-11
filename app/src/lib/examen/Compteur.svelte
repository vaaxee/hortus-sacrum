<script lang="ts">
	/** Compte des chutes d'un moment (midi ou soir) : − nombre +, grands boutons (mode église). */
	let { valeur, libelle, onplus, onmoins }: { valeur: number | null; libelle: string; onplus: () => void; onmoins: () => void } = $props();
</script>

<div class="compteur interface" role="group" aria-label={libelle}>
	<button type="button" class="pas" aria-label="Une chute de moins" disabled={!valeur} onclick={onmoins}>−</button>
	<output aria-live="polite" aria-label="{libelle} : {valeur ?? 'rien noté'}">{valeur ?? '—'}</output>
	<button type="button" class="pas" aria-label="Une chute de plus" onclick={onplus}>+</button>
</div>

<style>
	.compteur {
		display: inline-flex;
		align-items: center;
		gap: var(--hs-e3);
	}
	.pas {
		width: 48px;
		height: 48px;
		font-size: 1.5rem;
		line-height: 1;
		color: var(--hs-lapis);
		background: var(--hs-fond);
		border: var(--hs-trait, 1.5px) solid var(--hs-lapis);
		border-radius: 0;
		cursor: pointer;
	}
	.pas:disabled {
		color: var(--hs-filet);
		border-color: var(--hs-filet);
		cursor: default;
	}
	output {
		min-width: 2.5ch;
		text-align: center;
		font-family: var(--hs-titre);
		font-size: var(--hs-t3);
		color: var(--hs-encre);
	}
</style>
