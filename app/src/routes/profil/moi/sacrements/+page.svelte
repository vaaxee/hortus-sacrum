<script lang="ts">
	import { goto } from '$app/navigation';
	import AvisCompte from '#lib/AvisCompte.svelte';
	import { poserDate, SACREMENTS } from '#lib/dates-profil.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import { dateFr, depuis, duProfil, fetesVivantes } from '#lib/profil/fetes-profil.ts';
	import type { FetePerso } from '#lib/types.ts';

	/** Sacrements reçus : les dates données se montrent ; les autres attendent derrière « Ajouter une date ». */
	const fetes = fetesVivantes();
	const versDate = (f: FetePerso) => (f.annee ? `${f.annee}-${String(f.mois).padStart(2, '0')}-${String(f.jour).padStart(2, '0')}` : '');
	/** Enregistre la date d'un sacrement (une seule ligne par sacrement). */
	function sacrement(cle: string, valeur: string) {
		const [annee, mois, jour] = valeur.split('-').map(Number);
		return poserDate(cle, valeur ? { jour, mois, annee } : null);
	}
	let toutes = $state(false);
	const donnees = $derived(new Set(SACREMENTS.map(([cle]) => cle).filter((cle) => duProfil($fetes, cle).length)));
	const montres = $derived(SACREMENTS.filter(([cle]) => toutes || donnees.has(cle)));
</script>

<PageProfil
	titre="Mes sacrements"
	note="Leurs anniversaires reviennent dans la journée et dans les rappels."
	retour={['/profil/moi', 'Moi']}
>
	{#each montres as [cle, nom] (cle)}
		{@const f = duProfil($fetes, cle)[0]}
		<div class="ligne">
			<label
				><span>{nom}</span><input
					type="date"
					value={f ? versDate(f) : ''}
					onchange={(ev) => sacrement(cle, ev.currentTarget.value)}
				/></label
			>
			{#if f}<p class="depuis">{f.annee ? depuis(f, jourCourant.date) : `le ${dateFr(f)} (année non dite)`}</p>{/if}
			{#if cle === 'ceremonies-bapteme'}
				<p class="aide">
					Si les exorcismes et les onctions ont été ajoutés après un baptême reçu sans eux : une page revient chaque mois à ce jour, une
					autre, solennelle, à l’anniversaire.
				</p>
			{/if}
		</div>
	{/each}
	{#if !toutes && montres.length < SACREMENTS.length}
		<button onclick={() => (toutes = true)}>Ajouter une date</button>
	{/if}
	{#if $fetes.some((f) => f.profil)}<AvisCompte creer={() => goto('/profil/application/compte?compte=creer')} />{/if}
</PageProfil>

<style>
	.ligne {
		display: flex;
		align-items: flex-end;
		gap: var(--hs-e3);
		flex-wrap: wrap;
		margin: var(--hs-e2) 0 var(--hs-e4);
	}
	.ligne label {
		flex: 1 1 14rem;
	}
	.depuis {
		margin: 0 0 8px;
		font-style: italic;
		color: var(--hs-encre-douce);
	}
</style>
