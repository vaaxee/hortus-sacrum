<script lang="ts">
	import { ACTIONS_DE_GRACES } from '#lib/anniversaires.ts';
	import { gracesIlYAUnAn, lireGraces, noterGrace, oterGrace, type Grace } from '#lib/graces.ts';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';

	/** Carnet de grâces : écrit par la personne, gardé sur cet appareil (graces.ts). */
	const laDate = dateDeLaPage({ priere: true });
	let graces = $state.raw(lireGraces());
	const unAn = $derived(gracesIlYAUnAn(laDate.date, graces));
	let nouvelle = $state<Grace | null>(null);
	let message = $state('');
	const dateLongue = (d: string) =>
		new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

	function garder() {
		if (!nouvelle?.texte.trim() || !nouvelle.date) return;
		if (!noterGrace($state.snapshot(nouvelle)))
			return (message = 'Cet appareil n’a pas pu la garder. Copiez votre texte avant de quitter.');
		message = '';
		nouvelle = null;
		graces = lireGraces();
	}
	function oter(g: Grace) {
		if (!confirm('Ôter cette grâce ? Elle ne pourra pas être retrouvée.')) return;
		oterGrace(g);
		graces = lireGraces();
	}
</script>

<PageProfil
	titre="Carnet de grâces"
	note="Ce que vous écrivez reste sur cet appareil : rien ne va dans votre compte."
	retour={['/profil/moi', 'Moi']}
>
	{#if unAn.length}
		<section class="un-an">
			<h2>Il y a un an</h2>
			{#each unAn as g (g.date + g.texte)}<p class="texte">{g.texte}</p>{/each}
			<p class="petit">
				{#each ACTIONS_DE_GRACES.defaut as [id, nom], i (id)}{#if i}
						·
					{/if}<a href="/prieres/{encodeURIComponent(id)}">{nom}</a>{/each}
			</p>
		</section>
	{/if}

	<section>
		{#if nouvelle}
			<label><span>La grâce reçue</span><textarea rows="4" bind:value={nouvelle.texte}></textarea></label>
			<label><span>Le jour</span><input type="date" max={laDate.date} bind:value={nouvelle.date} /></label>
			<div class="rangee">
				<button class="principal" onclick={garder}>Garder</button>
				<button class="discret" onclick={() => (nouvelle = null)}>Annuler</button>
			</div>
		{:else}
			<p class="centre"><button onclick={() => (nouvelle = { date: laDate.date, texte: '' })}>Écrire une grâce reçue</button></p>
		{/if}
		{#if message}<p class="erreur" role="alert">{message}</p>{/if}
	</section>

	{#if graces.length}
		<ul class="reglee">
			{#each graces as g (g.date + g.texte)}
				<li>
					<div>
						<p class="petit quand">{dateLongue(g.date)}</p>
						<p class="texte">{g.texte}</p>
					</div>
					<button class="discret" onclick={() => oter(g)} aria-label="Ôter la grâce du {dateLongue(g.date)}">ôter</button>
				</li>
			{/each}
		</ul>
	{/if}
	<p class="petit note">
		Un an après, une ligne d’Aujourd’hui vous y ramène, sans montrer ce que vous avez écrit. Si vous perdez le téléphone ou supprimez l’app,
		le carnet est perdu, sauf si vous avez gardé un <a href="/profil/application/compte">fichier de sauvegarde</a>&nbsp;: il le contient.
	</p>
</PageProfil>

<style>
	section {
		margin-top: var(--hs-e5);
	}
	.un-an,
	.centre,
	.note {
		text-align: center;
	}
	.note {
		margin-top: var(--hs-e6);
	}
	label {
		display: block;
		margin-top: var(--hs-e3);
	}
	textarea {
		width: 100%;
	}
	li {
		justify-content: space-between;
		gap: 12px;
	}
	.texte {
		margin: 0;
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	.quand {
		margin: 0;
	}
</style>
