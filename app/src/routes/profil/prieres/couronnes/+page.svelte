<script lang="ts">
	import { couronnesDeLaBase, dateFr, enCoursDeLaBase, type Couronne, type EnCours } from '#lib/couronnes.ts';
	import CarteCouronne from '#lib/design/CarteCouronne.svelte';
	import Embleme from '#lib/design/Couronne.svelte';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';

	/** Les couronnes reçues seules se montrent ; ce qui est en chemin, et la règle, s'ouvrent d'un toucher. */
	let tresor = $state<Couronne[] | null>(null);
	let enCours = $state<EnCours[]>([]);
	$effect(() => {
		couronnesDeLaBase(jourCourant.date).then((c) => (tresor = c));
		enCoursDeLaBase(jourCourant.date).then((q) => (enCours = q));
	});
	let ouverte = $state('');
</script>

<PageProfil titre="Mes couronnes" retour={['/profil/prieres', 'Mes prières']}>
	<section id="couronnes">
		{#if tresor?.length}
			<ul>
				{#each tresor as c (c.id)}
					<li>
						<button class="brut ligne" onclick={() => (ouverte = ouverte === c.id ? '' : c.id)} aria-expanded={ouverte === c.id}>
							<Embleme {c} />
							<span class="mots">
								<span class="nom"
									>{c.titre}{#if c.fois > 1}&nbsp;<span class="fois">({c.fois}e fois)</span>{/if}</span
								>
								<span class="quand">{c.quete}</span>
								<span class="quand date">{dateFr(c.date)}</span>
							</span>
						</button>
						{#if ouverte === c.id}<CarteCouronne {c} />{/if}
					</li>
				{/each}
			</ul>
		{:else if tresor}
			<p class="vide">La première viendra avec la première série menée jusqu’au bout : une neuvaine, un mois, un Évangile.</p>
		{/if}
		{#if enCours.length}
			<details>
				<summary><b>En chemin</b><i aria-hidden="true"></i></summary>
				<ul>
					{#each enCours as q (q.id)}
						<li>
							<div class="ligne">
								<Embleme c={q} esquisse />
								<span class="mots">
									<span class="nom">{q.quete}</span>
									<span class="quand">{q.fait} sur {q.total}</span>
								</span>
							</div>
						</li>
					{/each}
				</ul>
			</details>
		{/if}
		<details>
			<summary><b>Comment on les reçoit</b><i aria-hidden="true"></i></summary>
			<p>
				Une couronne vient d’une série menée jusqu’au bout sans manquer de jour : séries à jours comptés, mois entiers, constance, lectures.
				Un jour manqué fait recommencer la série.
			</p>
		</details>
	</section>
</PageProfil>

<style>
	ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	li {
		padding: 8px 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.ligne {
		background: none;
		border: 0;
		color: inherit;
		font: inherit;
		display: flex;
		gap: var(--hs-e4);
		align-items: center;
		width: 100%;
		text-align: left;
		padding: 4px 0;
	}
	button.ligne {
		cursor: pointer;
	}
	.mots {
		display: grid;
		flex: 1;
		min-width: 0;
		line-height: 1.35;
	}
	.nom {
		font-size: 1.1875rem;
	}
	.quand {
		color: var(--hs-encre-douce);
		font-style: italic;
		font-size: 1rem;
	}
	.date {
		font-style: normal;
	}
	.fois {
		color: var(--hs-encre-douce);
		font-size: 0.9em;
	}
	.vide {
		font-style: italic;
		text-align: center;
		text-wrap: balance;
		color: var(--hs-encre-douce);
		margin: 0 0 var(--hs-e5);
	}
	details {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	details li:last-child {
		border-bottom: 0;
	}
	summary {
		list-style: none;
		display: grid;
		grid-template-columns: minmax(0, 1fr) 14px;
		align-items: center;
		min-height: 56px;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:focus-visible,
	.ligne:focus-visible {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 3px;
	}
	summary b {
		font: italic 500 1.375rem/1.25 var(--hs-titre);
	}
	summary i {
		width: 8px;
		height: 8px;
		border: solid var(--hs-or-texte);
		border-width: 0 1px 1px 0;
		transform: rotate(45deg) translate(-2px, -2px);
	}
	details[open] summary i {
		transform: rotate(225deg);
	}
	details p {
		margin: 0 0 var(--hs-e4);
	}
</style>
