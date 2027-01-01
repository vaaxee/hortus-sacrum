<script lang="ts">
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { db } from '#lib/db.ts';
	import Ornement from '#lib/design/Ornement.svelte';
	import type { CombatExamen } from '#lib/examen/carnet.ts';
	import { confessionFaite, depuisLaConfession, garderNotes, lireDerniere, lireNotes } from '#lib/examen/confession.ts';
	import { chargerExamens, type ExamenLivre } from '#lib/examen/donnees.ts';
	import { dateLongue } from '#lib/examen/textes.ts';
	import { rendre } from '#lib/markup.ts';
	import type { Texte } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';

	/** Préparer sa confession : le combat du carnet, des notes qui ne quittent pas l'appareil, les prières d'avant et d'après. */
	const PRIERES = [
		'liguori1841:confession',
		'eudes1906:confession-et-communion',
		'alcantara1867:avant-la-confession',
		'alcantara1867:apres-la-confession'
	];
	const laDate = dateDeLaPage({ priere: true });
	let livres = $state.raw<ExamenLivre[]>([]);
	chargerExamens().then((x) => (livres = x?.examens ?? []));
	const combats = vivantSelon(() => () => db.examens.toArray(), [] as CombatExamen[]);
	const textes = vivantSelon(() => () => db.textes.bulkGet(PRIERES), [] as (Texte | undefined)[]);
	const prieres = $derived(textes.v.filter((t): t is Texte => !!t && !t.supprimeLe));

	let derniere = $state(lireDerniere());
	let notes = $state(lireNotes());
	let message = $state('');
	const rappels = $derived(depuisLaConfession(combats.v, derniere, laDate.date));
	const livre = (id: string) => livres.find((e) => e.id === id);

	function noter() {
		message = garderNotes(notes) ? '' : 'Cet appareil ne garde pas les notes : elles disparaîtront en quittant la page.';
	}
	function faite() {
		if (notes.trim() && !confirm('Effacer vos notes ? Elles ne pourront pas être retrouvées.')) return;
		confessionFaite(laDate.date);
		notes = '';
		derniere = lireDerniere();
		message = 'Vos notes sont effacées.';
	}
</script>

<svelte:head><title>Préparer ma confession — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<div class="tete-page">
		<p class="etiquette"><a href="/examen">Examen particulier</a></p>
		<h1>Préparer ma confession</h1>
		<Ornement nom="fleuron" />
		{#if derniere}<p class="petit">Dernière confession notée&nbsp;: le {dateLongue(derniere)}.</p>{/if}
	</div>

	<section>
		<h2>{derniere ? 'Mon combat depuis' : 'Mon combat'}</h2>
		{#each rappels as { combat: c, fois, jours } (c.id)}
			<div class="combat">
				<p class="sujet">
					{#if livre(c.examenId)}<a href="/examen?examen={encodeURIComponent(c.examenId)}#choix">{livre(c.examenId)?.titre}</a>
					{:else}Examen choisi{/if}
				</p>
				{#if livre(c.examenId)}<p class="petit">{livre(c.examenId)?.groupe}</p>{/if}
				<p class="petit">
					{#if jours}{fois} fois, sur {jours} jour{jours > 1 ? 's' : ''} noté{jours > 1 ? 's' : ''}.{:else}Rien de noté.{/if}
				</p>
				{#if 'perso' in c.resolution}<div class="lecture petit">{@html rendre(c.resolution.perso)}</div>{/if}
			</div>
		{:else}
			<p class="petit">Aucun examen en cours. <a href="/examen#choisir">En choisir un</a></p>
		{/each}
		<p class="petit">Le carnet ne suit qu’un défaut à la fois&nbsp;: il ne remplace pas l’examen de conscience.</p>
	</section>

	<section>
		<h2><label for="mes-notes">Mes notes</label></h2>
		<textarea
			id="mes-notes"
			rows="6"
			autocomplete="off"
			spellcheck="false"
			aria-describedby="mes-notes-ou"
			bind:value={notes}
			oninput={noter}
		></textarea>
		<p class="petit" id="mes-notes-ou">
			Gardées sur cet appareil seulement&nbsp;: ni dans votre compte, ni dans la sauvegarde. Qui ouvre l’app sur cet appareil peut les lire.
		</p>
		<p class="centre"><button class="principal" onclick={faite}>Confession faite, effacer mes notes</button></p>
		<p class="petit" role="status">{message}</p>
	</section>

	{#if prieres.length}
		<section>
			<h2>Prières avant et après</h2>
			<ul class="reglee">
				{#each prieres as t (t.id)}
					<li><a href="/prieres/{encodeURIComponent(t.id)}">{t.titre}</a></li>
				{/each}
			</ul>
		</section>
	{/if}
</main>

<style>
	section {
		margin-top: var(--hs-e5);
	}
	h2,
	.combat,
	.centre,
	section > .petit {
		text-align: center;
	}
	.combat {
		margin: var(--hs-e3) 0;
	}
	.sujet {
		font-style: italic;
	}
	.combat p {
		margin: 0;
	}
	textarea {
		width: 100%;
	}
</style>
