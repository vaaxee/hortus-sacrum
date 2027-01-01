<script lang="ts">
	import { creer, mettreALaCorbeille, nouvelId } from '#lib/db.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import type { FetePerso } from '#lib/types.ts';
	import { CROIX, nomDuDefunt } from '#lib/anniversaires.ts';
	import { dateFr, depuis, duProfil, fetesVivantes } from './fetes-profil.ts';

	/**
	 * Une rubrique du profil spirituel : consécrations, saint patron, saints aimés, défunts. Chaque ligne est une fête personnelle
	 * (même table que /fetes) : anniversaire rappelé, saint rappelé la veille.
	 */
	type Cle = 'consecration' | 'patron' | 'saint' | 'defunt';
	let { cle, titre = '' }: { cle: Cle; titre?: string } = $props();
	const AIDES: Record<Cle, [string, string]> = {
		consecration: ['Ex. : consécration à Jésus par Marie, cordon de saint Joseph, scapulaire…', 'Date de la consécration'],
		patron: ['Le saint dont vous portez le nom : un rappel la veille de sa fête.', 'Jour de sa fête (l’année ne compte pas)'],
		defunt: ['Ce jour-là, leur nom et une prière pour leur âme se montrent dans Aujourd’hui.', 'Date de la mort'],
		saint: ['Un rappel la veille de leur fête.', 'Jour de sa fête (l’année ne compte pas)']
	};
	const fetes = fetesVivantes();
	const quand = (f: FetePerso) =>
		[dateFr(f), depuis(f, jourCourant.date), f.rappelVeille && 'rappel la veille'].filter(Boolean).join(' · ');
	const lignes = $derived(duProfil($fetes, cle));

	const NOMS: Record<Cle, string> = { consecration: 'Consécration', patron: 'Saint', saint: 'Saint', defunt: 'Nom' };
	const vide = () => ({ titre: '', date: '', sansAnnee: false });
	let nouveau = $state<ReturnType<typeof vide> | null>(null);
	async function valider() {
		if (!nouveau || !nouveau.titre.trim() || !nouveau.date) return;
		const [a, m, j] = nouveau.date.split('-').map(Number);
		const saint = cle === 'patron' || cle === 'saint';
		await creer<FetePerso>('fetes', {
			id: nouvelId(),
			origine: 'personnel',
			titre: (cle === 'defunt' ? CROIX : '') + nouveau.titre.trim(),
			genre: saint ? 'saint' : 'anniversaire',
			mois: m,
			jour: j,
			...(saint || nouveau.sansAnnee ? {} : { annee: a }),
			rappelVeille: true,
			notes: '',
			profil: cle
		});
		nouveau = null;
	}
</script>

<section>
	{#if titre}<h2>{titre}</h2>{/if}
	<p class="aide">{AIDES[cle][0]}</p>
	<ul>
		{#each lignes as f (f.id)}
			<li>
				<span class="nom">{nomDuDefunt(f)}</span>
				<span class="quand">{quand(f)}</span>
				<button class="discret" onclick={() => mettreALaCorbeille('fetes', f.id)} aria-label="Retirer {nomDuDefunt(f)}">retirer</button>
			</li>
		{/each}
	</ul>
	{#if nouveau}
		<div class="ajout">
			<label><span>{NOMS[cle]}</span><input type="text" bind:value={nouveau.titre} /></label>
			<label><span>{AIDES[cle][1]}</span><input type="date" bind:value={nouveau.date} /></label>
			{#if cle === 'defunt'}
				<label class="case"><input type="checkbox" bind:checked={nouveau.sansAnnee} /> L’année n’est pas sûre : ne garder que le jour</label
				>
			{/if}
			<div class="rangee">
				<button class="principal" onclick={valider}>Ajouter</button><button class="discret" onclick={() => (nouveau = null)}>Annuler</button
				>
			</div>
		</div>
	{:else}
		<button onclick={() => (nouveau = vide())}>Ajouter</button>
	{/if}
</section>

<style>
	section {
		margin-top: var(--hs-e6);
	}
	h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e2);
	}
	ul {
		list-style: none;
		padding: 0;
		margin: 0 0 var(--hs-e3);
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 12px;
		padding: 8px 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.nom {
		flex: 1 1 12rem;
	}
	.quand {
		color: var(--hs-encre-douce);
		font-style: italic;
		font-size: 1rem;
	}
	.ajout {
		display: grid;
		gap: var(--hs-e3);
		margin: var(--hs-e3) 0;
	}
</style>
