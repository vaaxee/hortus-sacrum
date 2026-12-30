<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { MOIS_DEVOTION } from '#lib/calendrier.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Illustration from '#lib/design/Illustration.svelte';
	import { chargerIllustrations, illustrationDuMois, selonDirection, type DonneesIllustrations } from '#lib/illustrations.ts';
	import Ornement from '#lib/design/Ornement.svelte';
	import PasEncoreLa from '#lib/PasEncoreLa.svelte';
	import { rendreLecture } from '#lib/markup.ts';
	import { chargerRecueil, NOM_COURT, recueilDuMois as livreDuMois, type EntreeRecueil, type Recueil } from '#lib/meditations.ts';

	/** Dévotion du mois : son nom, son indulgence (Ench. 1952), et la page du jour du recueil du mois s'il y en a un. */
	const laDate = dateDeLaPage();
	const date = $derived(laDate.date);
	const mois = $derived(Number(date.slice(5, 7)));
	const jourDuMois = $derived(Number(date.slice(8, 10)));
	const dev = $derived(MOIS_DEVOTION[mois]);
	let illustrationsLivrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (illustrationsLivrees = d));
	const illustrations = $derived(illustrationsLivrees && selonDirection(illustrationsLivrees, $direction));
	const oeuvre = $derived(illustrations && illustrationDuMois(illustrations, Number(date.slice(0, 4)), mois));
	let recueil = $state<Recueil | null>(null);
	let manque = $state(false);
	let essai = $state(0);
	$effect(() => {
		const id = livreDuMois(date);
		void essai;
		recueil = null;
		manque = false;
		if (id)
			chargerRecueil(id).then((r) => {
				if (id !== livreDuMois(date)) return;
				recueil = r;
				manque = !r;
			});
	});
	const entree = $derived<EntreeRecueil | undefined>(recueil?.entrees.find((e) => e.cle === `J:${jourDuMois}`));
	/** Prière, exemple et conseils pratiques du jour, quand le recueil les donne (Berlioux, mois des âmes). */
	const pratique = $derived.by(() => {
		if (!entree) return '';
		const ps = entree.corps.split('\n\n');
		const i = ps.findIndex(
			(p) => /^\W*(PRIÈRE|PRIERE|CONSEILS PRATIQUES|PRATIQUE|RÉSOLUTION)\b/.test(p) || /^### (Pratique|Prière)$/.test(p)
		);
		return i >= 0 ? ps.slice(i).join('\n\n') : '';
	});
</script>

<svelte:head><title>{dev?.nom ?? 'Dévotion du mois'} — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<a class="retour interface" href="/{laDate.suffixe}"><Icone nom="retour" taille={16} /> Aujourd’hui</a>
	<div class="tete-page">
		<h1>{dev?.nom}</h1>
		<Ornement nom="fleuron" />
	</div>
	<Illustration {oeuvre} attendre={false} />
	<p class="petit">Indulgence : {dev?.reference}.</p>
	{#if entree}
		<p>Aujourd’hui, {NOM_COURT[recueil?.id ?? ''] ?? ''} : <a href="/meditation{laDate.suffixe}">{entree.titre}</a></p>
		{#if pratique}
			<h2>Pour la pratique de ce jour</h2>
			<div class="lecture">{@html rendreLecture(pratique)}</div>
			<p class="petit source">{recueil?.auteur}, <em>{recueil?.titre}</em>, {recueil?.editions['1']}.</p>
		{/if}
	{:else if manque}
		<PasEncoreLa quoi="Le livre du mois" reessayer={() => essai++} />
	{:else if !livreDuMois(date)}
		<p class="petit">Pas encore de recueil ancien pour ce mois dans l’app : la méditation du jour suit Hamon ou Chaignon.</p>
	{/if}
</main>

<style>
	.retour {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		text-decoration: none;
		color: var(--hs-encre-douce);
		min-height: 44px;
	}
	.lecture :global(p) {
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.source {
		color: var(--hs-encre-douce);
	}
</style>
