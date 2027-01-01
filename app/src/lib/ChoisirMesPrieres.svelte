<script lang="ts">
	/**
	 * « Choisir mes prières », au Profil : le temps, puis les mêmes cases qu'à la première ouverture, écrites par les mêmes
	 * chemins (choix-vivants.svelte.ts). Sans temps choisi, la journée reste ce qu'elle était ; rien ici ne l'impose.
	 */
	import { CHOIX, GROUPES, NIVEAUX } from './choix.ts';
	import { choixVivants } from './choix-vivants.svelte.ts';
	import { enMinutes } from './durees.ts';
	import { jourCourant } from './jour.svelte.ts';
	import ListeDesChoix from './ListeDesChoix.svelte';
	import { journeeVivante } from './programme/vivant.svelte.ts';

	const choix = choixVivants(journeeVivante(() => jourCourant.date));
</script>

<section id="prieres">
	<h2>Choisir mes prières</h2>
	<div class="niveaux" role="radiogroup" aria-label="Combien de temps voulez-vous donner à la prière ?">
		{#each NIVEAUX as n (n.id)}
			<label class:choisi={choix.niveau === n.id}>
				<input type="radio" name="temps-profil" value={n.id} checked={choix.niveau === n.id} onchange={() => choix.choisirNiveau(n.id)} />
				<span>{n.nom}</span>
				{#if choix.journee}<small>{enMinutes(choix.minutesDuNiveau(n.id))}</small>{/if}
			</label>
		{/each}
	</div>
	<p class="aide">
		Un temps coche ses prières ; vous ajoutez ou retirez ensuite. Toujours là : la prière du matin, l’Angélus, le chapelet et la prière du
		soir.
	</p>
	{#each GROUPES as g (g.id)}
		<h3>{g.nom}</h3>
		<ListeDesChoix lignes={CHOIX.filter((c) => c.groupe === g.id)} pris={choix.pris} dit={choix.dit} cocher={choix.cocher} />
	{/each}
	{#if choix.journee}
		<p class="total" role="status">Aujourd’hui : environ {enMinutes(choix.minutes)}, sans les lectures.</p>
	{/if}
</section>

<style>
	section {
		margin-top: var(--hs-e6);
		scroll-margin-top: var(--hs-e5);
	}
	h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e3);
	}
	h3 {
		margin: var(--hs-e5) 0 var(--hs-e2);
		font-size: var(--hs-t1);
		text-align: start;
	}
	.niveaux {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		border: var(--hs-trait) solid var(--hs-filet);
	}
	.niveaux label {
		position: relative;
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 2px;
		min-height: 60px;
		margin: 0;
		padding: var(--hs-e2) 4px;
		text-align: center;
		cursor: pointer;
		transition: background-color var(--hs-duree-vive) var(--hs-courbe);
	}
	.niveaux label + label {
		border-inline-start: var(--hs-trait) solid var(--hs-filet);
	}
	.niveaux .choisi {
		background: color-mix(in srgb, var(--hs-or) 12%, var(--hs-fond));
		box-shadow:
			inset 0 0 0 2px var(--hs-fond),
			inset 0 0 0 2.75px var(--hs-or-trait);
	}
	.niveaux label:has(:focus-visible) {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 2px;
	}
	.niveaux input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.niveaux span {
		margin: 0;
		font: inherit;
		font-size: 1.125rem;
		font-variant-caps: normal;
		letter-spacing: 0;
		line-height: 1.2;
		color: var(--hs-encre);
	}
	.niveaux small {
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		font-variant-caps: normal;
		letter-spacing: var(--hs-chasse-interface);
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--hs-encre-douce);
	}
	.aide {
		margin: var(--hs-e3) 0 0;
	}
	.total {
		margin: var(--hs-e4) 0 0;
		font-style: italic;
	}
</style>
