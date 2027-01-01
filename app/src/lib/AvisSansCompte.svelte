<script lang="ts">
	/**
	 * Une seule fois, sur Aujourd'hui, après une semaine d'usage sans compte (décision du 31 déc. 2026) : ce qui est écrit n'est que
	 * sur cet appareil. Le moindre geste le ferme pour de bon ; qui a déjà fermé celui du Profil ne le voit pas.
	 */
	import { goto } from '$app/navigation';
	import { enregistrerUneCopie } from './copie.ts';
	import { db } from './db.ts';
	import { vivant } from './live.ts';
	import { sansCompteDepuisUneSemaine } from './sans-compte.ts';

	const montrer = vivant(() => sansCompteDepuisUneSemaine(new Date()), false);
	let garde = $state(false);
	let erreur = $state(false);
	const fermer = () => db.meta.put({ cle: 'sync-avis-jour', valeur: true });
	async function copier() {
		erreur = false;
		try {
			if (!(await enregistrerUneCopie())) return;
			garde = true;
			await fermer();
		} catch (e) {
			console.error('copie', e);
			erreur = true;
		}
	}
	async function creer() {
		await fermer();
		await goto('/profil/application/compte?compte=creer');
	}
</script>

{#if $montrer}
	<div class="avis" role="note">
		<p>Vos coches et vos notes ne sont que sur cet appareil. Si vous supprimez l’app, elles partent avec elle.</p>
		{#if erreur}<p class="erreur">La copie n’a pas pu être faite. Recommencez, ou créez un compte.</p>{/if}
		<div class="gestes">
			<button class="brut" onclick={creer}>Créer un compte</button>
			<button class="brut" onclick={copier}>Enregistrer une copie</button>
			<button class="brut" onclick={fermer}>Non merci</button>
		</div>
	</div>
{:else if garde}
	<div class="avis" role="status"><p>Copie enregistrée. Elle se remet depuis le Profil, à « Compte et sauvegarde ».</p></div>
{/if}

<style>
	.avis {
		margin: var(--hs-e3) 56px var(--hs-e3) var(--hs-e4);
		padding-left: var(--hs-e3);
		border-left: 2px solid var(--hs-or);
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
		text-wrap: pretty;
	}
	p {
		margin: 0;
	}
	.gestes {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--hs-e5);
	}
	.gestes button {
		min-height: 44px;
		text-decoration: underline;
		text-underline-offset: 3px;
		color: var(--hs-encre);
	}
</style>
