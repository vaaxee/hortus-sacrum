<script lang="ts">
	/**
	 * Où vit le carnet : sur cet appareil seulement. Si le compte en garde encore une copie d'avant, la personne peut la retirer,
	 * après un avis clair (sync.ts, retirerCarnetDuServeur) ; l'app ne le fait jamais seule.
	 */
	import { carnetAuServeur, etatSync, retirerCarnetDuServeur } from '../sync.ts';
	import Ornement from '../design/Ornement.svelte';

	let copie = $state(0);
	let avis = $state(false);
	let occupe = $state(false);
	let message = $state('');
	let erreur = $state('');
	$effect(() => {
		if ($etatSync.genre === 'a_jour') carnetAuServeur().then((n) => (copie = n));
		else if ($etatSync.genre === 'deconnecte' || $etatSync.genre === 'choix') copie = 0;
	});
	async function retirer() {
		occupe = true;
		erreur = (await retirerCarnetDuServeur()) ?? '';
		occupe = false;
		if (erreur) return;
		copie = 0;
		avis = false;
		message = 'La copie est retirée de votre compte. Votre carnet est sur cet appareil.';
	}
</script>

<section id="ou-est-mon-carnet">
	<div class="tete-section">
		<Ornement nom="grecque" />
		<h2>Où est mon carnet</h2>
	</div>
	<p>
		Sur cet appareil seulement. Il ne part plus dans votre compte. Si vous perdez ce téléphone, ou si vous supprimez l’app, le carnet est
		perdu, sauf si vous avez fait une <a href="/profil/application/compte">sauvegarde</a>.
	</p>
	{#if message}<p role="status">{message}</p>{/if}
	{#if copie}
		{#if avis}
			<div class="epreuve">
				<p>L’app vérifie d’abord que tout est bien ici, puis efface la copie de votre compte.</p>
				<ul>
					<li>Après une perte ou une réinstallation, le compte ne rendra plus le carnet.</li>
					<li>Vos autres appareils gardent le leur, mais les carnets ne se réunissent plus.</li>
					<li>Un appareil où l’app n’est pas à jour peut remettre une copie : ouvrez-y l’app d’abord.</li>
				</ul>
				{#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
				<div class="gestes">
					<button class="danger" disabled={occupe} onclick={retirer}>{occupe ? 'Vérification…' : 'Retirer de mon compte'}</button>
					<button class="discret" disabled={occupe} onclick={() => ((avis = false), (erreur = ''))}>Garder la copie</button>
				</div>
			</div>
		{:else}
			<p>Votre compte garde encore une copie d’avant. Elle y reste tant que vous ne demandez rien.</p>
			<div class="gestes"><button onclick={() => ((avis = true), (message = ''))}>Retirer cette copie</button></div>
		{/if}
	{/if}
</section>

<style>
	.gestes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--hs-e3);
		margin-top: var(--hs-e3);
	}
	.epreuve {
		padding: var(--hs-e3) var(--hs-e4);
	}
	.epreuve ul {
		padding-left: 1.2em;
	}
</style>
