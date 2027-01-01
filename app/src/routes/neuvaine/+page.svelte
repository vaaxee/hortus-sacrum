<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { creer, db, enregistrer } from '#lib/db.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { identifiant, joursRestants, lireLien, livrees, pratiqueDe } from '#lib/neuvaine-a-plusieurs.ts';
	import { toutEstLa } from '#lib/seed.ts';
	import type { Pratique, Texte } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';

	/** Neuvaine à plusieurs, reçue par un lien : rien n'est gardé ni envoyé tant que la personne ne la suit pas. */
	let colle = $state('');
	const neuvaine = $derived(lireLien(colle || page.url.hash));
	const aujourdhui = $derived(jourCourant.date);
	type Lu = { textes: Texte[]; suivie?: Pratique; pret: boolean };
	const lu = vivantSelon(
		() => {
			const n = neuvaine;
			return async (): Promise<Lu> => {
				if (!n) return { textes: [], pret: true };
				const trouves = await db.textes.bulkGet(n.prieres);
				// une prière du lien manque : elle est peut-être encore en route
				const pret = trouves.every((t) => !!t) || (await toutEstLa());
				return { textes: pret ? livrees(trouves) : [], suivie: await db.pratiques.get(identifiant(n)), pret };
			};
		},
		{ textes: [], pret: false } as Lu
	);
	const reste = $derived(neuvaine ? joursRestants(neuvaine, aujourdhui) : []);
	const jour = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

	async function suivre() {
		if (!neuvaine) return;
		const deja = lu.v.suivie;
		const p = pratiqueDe(neuvaine, $state.snapshot(lu.v.textes) as Texte[], aujourdhui);
		if (!p) return;
		if (!deja) await creer<Pratique>('pratiques', p);
		else if (deja.supprimeLe || !deja.active) {
			const { supprimeLe: _, ...garde } = deja;
			await enregistrer<Pratique>('pratiques', { ...garde, regle: p.regle, active: true });
		}
		await goto(`/devotions/${encodeURIComponent(p.id)}`);
	}
</script>

<svelte:head><title>Neuvaine à plusieurs — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<a class="retour" href="/devotions"><Icone nom="retour" taille={16} /> Dévotions</a>
	<div class="tete-page">
		<h1>Neuvaine à plusieurs</h1>
		<Ornement nom="fleuron" />
	</div>
	{#if neuvaine && lu.v.textes.length}
		<p class="centre">Chacun prie chez soi, les mêmes jours.</p>
		<ul class="reglee">
			{#each lu.v.textes as t (t.id)}
				<li><a href="/prieres/{encodeURIComponent(t.id)}">{t.titre}</a></li>
			{/each}
		</ul>
		{#if !reste.length}
			<p class="centre">Cette neuvaine est finie. La prière reste là.</p>
		{:else}
			<p class="centre">
				{#if reste.length === 9}Du {jour(reste[0].date)} au {jour(reste[8].date)}.
				{:else if reste.length === 1}C’est le dernier jour.
				{:else}C’est le {reste[0].rang}<sup>e</sup> jour. Elle finit le {jour(reste[reste.length - 1].date)}.{/if}
			</p>
			<p class="centre">
				{#if lu.v.suivie && !lu.v.suivie.supprimeLe && lu.v.suivie.active}
					<a class="bouton principal" href="/devotions/{encodeURIComponent(lu.v.suivie.id)}">Vous la suivez : l’ouvrir</a>
				{:else}
					<button class="principal" onclick={suivre}>{reste.length === 9 ? 'La suivre' : 'La rejoindre aujourd’hui'}</button>
				{/if}
			</p>
			<p class="petit centre">Personne ne saura que vous la suivez. Aucun nom n’est demandé.</p>
		{/if}
	{:else if neuvaine && !lu.v.pret}
		<p class="centre" role="status">Les prières arrivent…</p>
	{:else}
		{#if neuvaine || page.url.hash || colle}<p class="centre" role="alert">Ce lien n’est pas entier : demandez-le de nouveau.</p>{/if}
		<label><span>Collez ici le lien reçu</span><input type="url" autocomplete="off" bind:value={colle} /></label>
		<p class="petit">
			Utile si le lien s’est ouvert dans le navigateur, et non dans l’application installée&nbsp;: copiez-le, puis collez-le ici.
		</p>
	{/if}
</main>

<style>
	.centre {
		text-align: center;
	}
</style>
