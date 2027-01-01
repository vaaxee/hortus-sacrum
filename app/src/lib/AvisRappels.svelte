<script lang="ts">
	/**
	 * Rappels, sur Aujourd'hui seulement (jamais pendant une prière) : un avis discret quand ils n'arrivent plus, avec le
	 * geste pour les réparer ; et, une seule fois sur une app neuve ou réinstallée, la proposition de les recevoir.
	 */
	import AvisSansCompte from './AvisSansCompte.svelte';
	import { vivant } from './live.ts';
	import { activer, aProposer, avisDe, ecarterAvis, lireEtat, lireReglages, noterProposition, reparer } from './rappels.ts';

	const etat = vivant(async () => ({ e: await lireEtat(), actif: (await lireReglages()).actif }), { e: {}, actif: false });
	const avis = $derived.by(() => {
		if (!$etat.actif || typeof Notification === 'undefined') return null;
		const x = avisDe($etat.e, Notification.permission);
		return x && $etat.e.ecarte !== x.cause ? x : null;
	});
	let proposer = $state(false);
	/** On sait s'il y a quelque chose à proposer : un seul avis à la fois, celui du compte passe en dernier. */
	let su = $state(false);
	aProposer()
		.then((oui) => (proposer = oui))
		.finally(() => (su = true));
	/**
	 * Notée une fois vraiment montrée, une seconde à l'écran : ni sous la bienvenue ou l'écran d'accueil (qui la couvrent),
	 * ni dans un onglet caché, ni quand un avis prend sa place. Notée, elle ne reviendra pas à la prochaine ouverture.
	 */
	function montree() {
		const racine = document.documentElement;
		let minuterie: ReturnType<typeof setTimeout> | undefined;
		const suivre = () => {
			const visible = document.visibilityState === 'visible' && !racine.classList.contains('accueil-ouvert');
			if (!visible) {
				clearTimeout(minuterie);
				minuterie = undefined;
			} else minuterie ??= setTimeout(() => void noterProposition(), 1000);
		};
		const garde = new MutationObserver(suivre);
		garde.observe(racine, { attributes: true, attributeFilter: ['class'] });
		document.addEventListener('visibilitychange', suivre);
		suivre();
		return () => {
			clearTimeout(minuterie);
			garde.disconnect();
			document.removeEventListener('visibilitychange', suivre);
		};
	}
	async function refuser() {
		proposer = false;
		await noterProposition();
	}
	let enCours = $state(false);
	let erreur = $state('');
	let merci = $state(false);
	async function faire(f: () => Promise<string | null>) {
		enCours = true;
		erreur = (await f()) ?? '';
		enCours = false;
		return !erreur;
	}
	async function accepter() {
		if (!(await faire(activer))) return;
		proposer = false;
		merci = true;
	}
</script>

{#if avis}
	<div class="avis" role="status">
		<p>{avis.texte}</p>
		{#if erreur}<p class="erreur">{erreur}</p>{/if}
		<div class="gestes">
			{#if avis.action}
				<button class="brut" disabled={enCours} onclick={() => faire(() => reparer(avis.action))}
					>{avis.action === 'reactiver' ? 'Réactiver' : 'Réessayer'}</button
				>
			{/if}
			<button class="brut" onclick={() => ecarterAvis(avis.cause)}>Plus tard</button>
		</div>
	</div>
{:else if proposer}
	<div class="avis" role="status" {@attach montree}>
		<p>Recevoir sur cet appareil un rappel aux heures de prière ?</p>
		{#if erreur}<p class="erreur">{erreur}</p>{/if}
		<div class="gestes">
			<button class="brut" disabled={enCours} onclick={accepter}>Activer</button>
			<button class="brut" onclick={refuser}>Non merci</button>
		</div>
	</div>
{:else if merci}
	<div class="avis" role="status">
		<p>Les rappels sont actifs. Leurs heures se règlent dans <a href="/profil/application/rappels">Réglages</a>.</p>
	</div>
{:else if su}
	<AvisSansCompte />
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
		gap: var(--hs-e5);
	}
	.gestes button {
		min-height: 44px;
		text-decoration: underline;
		text-underline-offset: 3px;
		color: var(--hs-encre);
	}
</style>
