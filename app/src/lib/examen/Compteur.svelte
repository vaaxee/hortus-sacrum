<script lang="ts">
	/**
	 * Compte des chutes d'un temps de l'examen (midi ou soir) : − et + assez grands pour le mode église, la valeur au
	 * milieu. Rien de noté : un tiret, pas zéro (Temperamentum : « pas encore noté » n'est pas « aucune chute »).
	 */
	let { libelle, valeur, onpas }: { libelle: string; valeur: number | null | undefined; onpas: (pas: 1 | -1) => void } = $props();
</script>

<div class="compteur" role="group" aria-label={libelle}>
	<span class="libelle interface">{libelle}</span>
	<button class="brut moins" aria-label="{libelle} : une de moins" disabled={!valeur} onclick={() => onpas(-1)}>−</button>
	<output class="valeur chiffres-alignes" aria-live="polite">{valeur ?? '—'}</output>
	<button class="brut plus" aria-label="{libelle} : une de plus" onclick={() => onpas(1)}>+</button>
</div>

<style>
	.compteur {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: var(--hs-e3) 0;
	}
	.libelle {
		flex: 1;
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
	}
	button {
		width: 48px;
		height: 48px;
		display: grid;
		place-items: center;
		font-size: 1.5rem;
		line-height: 1;
		cursor: pointer;
		background: var(--hs-fond);
		color: var(--hs-lapis);
		border: var(--hs-trait) solid var(--hs-lapis);
		box-shadow:
			inset 0 0 0 2px var(--hs-fond),
			inset 0 0 0 2.75px var(--hs-or-trait);
	}
	button:disabled {
		opacity: 0.4;
		cursor: default;
	}
	button:focus-visible {
		outline: 2px solid var(--hs-lapis);
		outline-offset: 2px;
	}
	.valeur {
		min-width: 2.5ch;
		text-align: center;
		font-size: var(--hs-t3, 1.5rem);
	}
</style>
