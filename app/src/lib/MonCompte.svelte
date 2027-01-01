<script lang="ts">
	/**
	 * « Mon compte », en haut du Profil : ouvrir un compte, se connecter, retrouver son mot de passe, voir que tout est
	 * gardé. L'app reste entière sans compte.
	 */
	import { tick } from 'svelte';
	import {
		adresseFausse,
		changerMotDePasse,
		courrielPret,
		creerCompte,
		demanderCode,
		lireSecours,
		LONGUEUR_MIN,
		motDePasseFaux,
		seConnecter,
		verifierCode,
		type Code,
		type Resultat
	} from './compte.ts';
	import { choisir, deconnecter, effacerDuServeur, etatSync, recuperation, synchroniser } from './sync.ts';

	export type Etape = 'repos' | 'creer' | 'connexion' | 'adresse' | 'code' | 'nouveau' | 'effacer' | 'indisponible';
	let { etape = $bindable('repos') }: { etape?: Etape } = $props();

	let courriel = $state('');
	let mdp = $state('');
	let code = $state('');
	/** Ce que le code attendu, ou l'adresse demandée, doit ouvrir. */
	let quoi = $state<Code>('oubli');
	let visible = $state(false);
	let occupe = $state(false);
	let erreur = $state('');
	let message = $state('');
	/** « Nouveau mot de passe » proposé après une connexion par code : on peut le laisser pour plus tard. */
	let facultatif = $state(false);
	let formulaire = $state<HTMLElement>();

	lireSecours();
	const connecte = $derived($etatSync.genre !== 'deconnecte');
	const adresse = $derived($etatSync.genre === 'deconnecte' ? courriel.trim() : $etatSync.courriel);

	async function aller(e: Etape) {
		etape = e;
		erreur = message = '';
		mdp = code = '';
		visible = false;
		await tick();
	}
	// chaque étape s'ouvre sur son premier champ, d'où qu'on l'ait demandée
	$effect(() => {
		if (etape !== 'repos') formulaire?.querySelector<HTMLInputElement>('input:not([readonly])')?.focus();
	});
	// lien « mot de passe oublié » ouvert dans le navigateur
	$effect(() => {
		if (!$recuperation) return;
		recuperation.set(false);
		facultatif = false;
		etape = 'nouveau';
	});
	/** Une demande au serveur à la fois ; vrai si elle a réussi. */
	async function faire(f: () => Promise<Resultat>): Promise<Resultat & { ok: boolean }> {
		occupe = true;
		erreur = message = '';
		let r: Resultat;
		try {
			r = await f();
		} catch (e) {
			console.error('compte', e);
			r = { ok: false, message: 'Quelque chose n’a pas marché. Recommencez dans un moment.' };
		}
		occupe = false;
		if (!r.ok) erreur = r.message;
		return r;
	}
	const attendreCode = async (c: Code) => {
		quoi = c;
		await aller('code');
	};

	async function envoyer(ev: SubmitEvent) {
		ev.preventDefault();
		if (occupe) return;
		const avecAdresse = etape === 'creer' || etape === 'connexion' || etape === 'adresse';
		const nouveauMdp = etape === 'creer' || etape === 'nouveau';
		const faute = (avecAdresse && adresseFausse(courriel)) || (nouveauMdp && motDePasseFaux(mdp));
		if (faute) return void (erreur = faute);
		if (etape === 'creer') {
			const r = await faire(() => creerCompte(courriel, mdp));
			if (!r.ok) return;
			// dans le geste de l'utilisateur : le navigateur garde alors plus volontiers les données de l'app
			navigator.storage?.persist?.().catch(() => false);
			if (r.code) return attendreCode(r.code);
			await aller('repos');
			message = $courrielPret
				? 'Votre compte est ouvert. Vérifiez l’adresse : c’est là que viendra le code si vous oubliez votre mot de passe.'
				: 'Votre compte est ouvert. Notez votre mot de passe : l’app ne peut pas le remplacer s’il est oublié.';
		} else if (etape === 'connexion') {
			const r = await faire(() => seConnecter(courriel, mdp));
			if (r.ok) await (r.code ? attendreCode(r.code) : aller('repos'));
		} else if (etape === 'adresse') {
			const r = await faire(() => demanderCode(quoi, courriel));
			if (r.ok) await attendreCode(quoi);
		} else if (etape === 'code') {
			const r = await faire(() => verifierCode(quoi, courriel, code));
			if (!r.ok) return;
			facultatif = quoi === 'connexion';
			await aller(quoi === 'inscription' ? 'repos' : 'nouveau');
		} else if (etape === 'nouveau') {
			const r = await faire(() => changerMotDePasse(mdp));
			if (!r.ok) return;
			await aller('repos');
			message = 'Votre mot de passe est enregistré. Vos autres appareils vous le demanderont.';
		}
	}
	async function renvoyer() {
		const r = await faire(() => demanderCode(quoi, courriel));
		if (r.ok) message = 'Un nouveau code est parti.';
	}
	async function effacer() {
		occupe = true;
		const e = await effacerDuServeur();
		occupe = false;
		if (e) return void (erreur = `Vos données n’ont pas pu être effacées : ${e}`);
		await aller('repos');
		message = 'Vos données sont effacées du serveur. Elles restent sur cet appareil.';
	}
	async function partir() {
		occupe = true;
		await deconnecter();
		occupe = false;
		await aller('repos');
		message = 'Vous êtes déconnecté. Vos données restent sur cet appareil.';
	}
	async function decider(q: 'emporter' | 'ouvrir') {
		occupe = true;
		await choisir(q);
		occupe = false;
	}

	/** « à 10:42 », « le 24 décembre à 10:42 ». */
	function moment(iso: string): string {
		const d = new Date(iso);
		const heure = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
		if (d.toDateString() === new Date().toDateString()) return `à ${heure}`;
		return `le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à ${heure}`;
	}
</script>

{#snippet champAdresse()}
	<label
		><span>Adresse de courriel</span><input
			type="email"
			name="email"
			autocomplete="username"
			autocapitalize="off"
			spellcheck="false"
			required
			bind:value={courriel}
		/></label
	>
{/snippet}

{#snippet champMotDePasse(nom: string, genre: 'current-password' | 'new-password')}
	<div class="mdp">
		<label
			><span>{nom}</span><input
				type={visible ? 'text' : 'password'}
				name="password"
				autocomplete={genre}
				autocapitalize="off"
				spellcheck="false"
				required
				aria-describedby={genre === 'new-password' ? 'aide-mdp' : undefined}
				bind:value={mdp}
			/></label
		>
		<button
			type="button"
			class="brut voir"
			aria-label={visible ? 'Cacher le mot de passe' : 'Voir le mot de passe'}
			onclick={() => (visible = !visible)}>{visible ? 'Cacher' : 'Voir'}</button
		>
	</div>
	{#if genre === 'new-password'}<p class="aide" id="aide-mdp">
			{LONGUEUR_MIN} caractères au moins.{$courrielPret ? '' : ' Notez-le bien : l’app ne peut pas le remplacer s’il est oublié.'}
		</p>{/if}
{/snippet}

<section id="compte">
	<h2>Mon compte</h2>

	{#if etape === 'indisponible' && !connecte}
		<div class="choix">
			<p>L’app n’envoie pas de courriel : elle ne peut pas remplacer un mot de passe oublié. Vos données restent dans votre compte.</p>
			<ul>
				<li>Regardez dans les mots de passe enregistrés de votre téléphone ou de votre navigateur.</li>
				<li>
					Si l’app est encore sur un autre appareil, ouvrez-y le Profil, à « Sauvegarde », et enregistrez une copie. Vous pourrez la
					remettre ici.
				</li>
			</ul>
			<button onclick={() => aller('connexion')}>Revenir à la connexion</button>
		</div>
	{:else if etape !== 'repos' && etape !== 'effacer' && etape !== 'indisponible' && (!connecte || etape === 'nouveau')}
		<!-- un vrai formulaire : le trousseau du téléphone y propose et y retient le mot de passe -->
		<form class="formulaire" bind:this={formulaire} onsubmit={envoyer} novalidate>
			{#if etape === 'creer'}
				<p class="petit">
					Vos prières, vos coches et vos réglages y seront gardés, et reviendront sur un autre téléphone ou après une réinstallation.
				</p>
				{@render champAdresse()}
				{@render champMotDePasse('Mot de passe', 'new-password')}
			{:else if etape === 'connexion'}
				{@render champAdresse()}
				{@render champMotDePasse('Mot de passe', 'current-password')}
			{:else if etape === 'adresse'}
				<p class="petit">
					{quoi === 'oubli'
						? 'Un code vous sera envoyé par courriel ; vous choisirez ensuite un nouveau mot de passe.'
						: 'Un code vous sera envoyé par courriel ; il remplace le mot de passe pour cette fois.'}
				</p>
				{@render champAdresse()}
			{:else if etape === 'code'}
				<p class="petit">
					Un courriel est parti à <strong class="adresse">{courriel.trim()}</strong>. Saisissez ici le code qu’il contient ; il vaut une
					heure. S’il n’arrive pas, regardez dans les indésirables.
				</p>
				<label
					><span>Code reçu</span><input
						type="text"
						name="code"
						inputmode="numeric"
						autocomplete="one-time-code"
						maxlength="12"
						required
						bind:value={code}
					/></label
				>
			{:else if etape === 'nouveau'}
				<p class="petit">
					{facultatif ? 'Vous êtes connecté. Choisissez un mot de passe pour les prochaines fois.' : 'Choisissez un nouveau mot de passe.'} Vos
					autres appareils vous le demanderont.
				</p>
				<!-- pour que le trousseau range le mot de passe avec la bonne adresse -->
				<input class="cache" type="email" name="email" autocomplete="username" value={adresse} readonly tabindex="-1" aria-hidden="true" />
				{@render champMotDePasse('Nouveau mot de passe', 'new-password')}
			{/if}

			{#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
			{#if message}<p class="petit" role="status">{message}</p>{/if}

			<div class="rangee">
				<button type="submit" class="principal" disabled={occupe || (etape === 'code' && code.replace(/\s/g, '').length < 6)}>
					{occupe
						? 'Un instant…'
						: etape === 'creer'
							? 'Créer mon compte'
							: etape === 'connexion'
								? 'Se connecter'
								: etape === 'adresse'
									? 'Recevoir un code'
									: etape === 'code'
										? 'Valider le code'
										: 'Enregistrer'}
				</button>
				<button type="button" class="discret" onclick={() => aller('repos')}
					>{etape === 'nouveau' && facultatif ? 'Plus tard' : 'Annuler'}</button
				>
			</div>

			{#if etape === 'connexion'}
				<div class="secours">
					<button type="button" class="brut" onclick={() => ((quoi = 'oubli'), aller($courrielPret ? 'adresse' : 'indisponible'))}
						>Mot de passe oublié</button
					>
					{#if $courrielPret}
						<button type="button" class="brut" onclick={() => ((quoi = 'connexion'), aller('adresse'))}>Se connecter avec un code</button>
					{/if}
					<button type="button" class="brut" onclick={() => aller('creer')}>Créer un compte</button>
				</div>
			{:else if etape === 'creer'}
				<div class="secours"><button type="button" class="brut" onclick={() => aller('connexion')}>J’ai déjà un compte</button></div>
			{:else if etape === 'code'}
				<div class="secours">
					<button type="button" class="brut" disabled={occupe} onclick={renvoyer}>Renvoyer un code</button>
					<button type="button" class="brut" onclick={() => aller(quoi === 'inscription' ? 'creer' : 'adresse')}>Changer d’adresse</button>
				</div>
			{/if}
		</form>
	{:else if $etatSync.genre === 'deconnecte'}
		<p class="petit">
			Vos données ne sont que sur cet appareil. Avec un compte, elles reviennent après une réinstallation et se retrouvent sur vos autres
			appareils ; sauf le carnet d’examen, qui reste ici.
		</p>
		{#if message}<p class="petit" role="status">{message}</p>{/if}
		<div class="rangee">
			<button class="principal" onclick={() => aller('creer')}>Créer mon compte</button>
			<button onclick={() => aller('connexion')}>Se connecter</button>
		</div>
	{:else if $etatSync.genre === 'choix'}
		<p>Connecté : <strong class="adresse">{$etatSync.courriel}</strong></p>
		<p>Cet appareil garde encore les données d’un autre compte. Rien n’est mélangé tant que vous n’avez pas choisi.</p>
		<div class="choix">
			<button disabled={occupe} onclick={() => decider('ouvrir')}>Ouvrir seulement ce compte</button>
			<p class="aide">Les données de l’autre compte quittent cet appareil. Elles reviendront quand vous vous y reconnecterez.</p>
			<button disabled={occupe} onclick={() => decider('emporter')}>Emporter ces données dans ce compte</button>
			<p class="aide">
				Ce qui est sur cet appareil est ajouté à ce compte, sauf ce qui est intime : le carnet d’examen attend l’autre compte.
			</p>
		</div>
		<button class="discret" disabled={occupe} onclick={partir}>Se déconnecter</button>
	{:else}
		{@const e = $etatSync}
		<p>Connecté : <strong class="adresse">{e.courriel}</strong></p>
		<p class="petit" role="status">
			{#if e.genre === 'en_cours'}
				{e.quand ? 'Enregistrement en cours…' : 'Vos données arrivent…'}
			{:else if e.genre === 'a_jour'}
				Tout est gardé, dernière fois {moment(e.quand)}.
			{:else}
				{e.genre === 'attente' ? 'Pas de réseau pour le moment.' : 'L’enregistrement n’a pas abouti.'} Vos données restent sur cet appareil et
				partiront dès que possible.{e.quand ? ` Dernier enregistrement ${moment(e.quand)}.` : ''}
			{/if}
		</p>
		{#if message}<p class="petit" role="status">{message}</p>{/if}
		{#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
		{#if etape === 'effacer'}
			<div class="choix">
				<p>
					Tout ce que ce compte garde sur le serveur sera effacé, et vos appareils déconnectés. Ce qui est sur cet appareil y reste.
					L’adresse du compte, elle, reste enregistrée.
				</p>
				<div class="rangee">
					<button class="danger" disabled={occupe} onclick={effacer}>Effacer du serveur</button>
					<button class="discret" onclick={() => aller('repos')}>Annuler</button>
				</div>
			</div>
		{:else}
			<div class="rangee">
				<button disabled={occupe || e.genre === 'en_cours'} onclick={() => synchroniser()}>Enregistrer maintenant</button>
				<button class="discret" disabled={occupe} onclick={partir}>Se déconnecter</button>
			</div>
			<div class="secours">
				<button class="brut" onclick={() => ((facultatif = false), aller('nouveau'))}>Changer de mot de passe</button>
				<button class="brut" onclick={() => aller('effacer')}>Effacer mes données du serveur</button>
			</div>
		{/if}
	{/if}
</section>

<style>
	section {
		margin-top: var(--hs-e6);
		scroll-margin-top: var(--hs-e6);
	}
	h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e2);
	}
	.formulaire,
	.choix {
		display: grid;
		gap: var(--hs-e3);
	}
	.formulaire {
		position: relative;
	}
	.formulaire p,
	.choix p {
		margin: 0;
	}
	.choix {
		justify-items: start;
		margin-bottom: var(--hs-e3);
	}
	.choix .aide {
		margin-bottom: var(--hs-e2);
	}
	/* une adresse longue se coupe plutôt que d'élargir la page */
	.adresse {
		overflow-wrap: anywhere;
	}
	.mdp {
		position: relative;
	}
	.mdp input {
		padding-right: 72px;
	}
	.mdp button.voir {
		position: absolute;
		right: 0;
		bottom: 0;
		min-width: 64px;
		min-height: 44px;
	}
	.mdp button.voir,
	.secours button {
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-encre);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.secours {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--hs-e5);
	}
	.secours button {
		min-height: 44px;
	}
	.cache {
		position: absolute;
		top: 0;
		width: 1px;
		height: 1px;
		padding: 0;
		opacity: 0;
		pointer-events: none;
	}
</style>
