<script lang="ts">
	import { db } from '#lib/db.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import { rendre } from '#lib/markup.ts';
	import {
		anneeDeJesus,
		anneeEnCours,
		ANNEES_DE_JESUS,
		anneesVecues,
		basculerPause,
		enPause,
		finDe,
		garderExercice,
		garderNaissance,
		heures,
		lireExercice,
		lireNaissance,
		nuits,
		type Exercice
	} from '#lib/recollection-heures.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';

	/**
	 * L'exercice de saint Jean Eudes en heures : une heure pour chaque année de la vie. Les actes sont ceux du livre, mot pour
	 * mot ; seuls l'heure et le rang de l'année viennent de l'app. Naissance et exercice restent sur l'appareil.
	 */
	const TEXTE = 'eudes1905:reparer-manquements-chapelet-gloire-de-jesus';
	/** Le livre dit « les années de votre enfance » sans en donner le nombre : sept ans est le choix de l'app. */
	const ENFANCE = 7;
	const naissance = vivantSelon(() => lireNaissance, undefined as string | undefined);
	const garde = vivantSelon(() => lireExercice, undefined as Exercice | undefined);
	const corps = vivantSelon(() => async () => (await db.textes.get(TEXTE))?.corps ?? '', '');

	let maintenant = $state(new Date());
	$effect(() => {
		const t = setInterval(() => (maintenant = new Date()), 30000);
		return () => clearInterval(t);
	});

	const morceau = (de: string, a?: string) => {
		const i = corps.v.indexOf(de);
		if (i < 0) return '';
		const j = a ? corps.v.indexOf(a, i) : -1;
		return corps.v.slice(i, j < 0 ? undefined : j).trim();
	};
	const avant = $derived(morceau("Pour cet effet, voici ce qu'il est bon de faire.", 'A cette fin, voici'));
	const actes = $derived(morceau('1. Adorez Jésus', 'Voilà ce que vous avez à faire'));
	const enfance = $derived(morceau('Excepté que, dans les jours', 'Si vos années passent'));
	const gloire = $derived(morceau('Si vos années passent', 'Vous pourrez faire cet exercice'));

	const annees = $derived(anneesVecues(naissance.v, jourCourant.date));
	const deuxChiffres = (n: number) => String(n).padStart(2, '0');
	const local = (d: Date) =>
		`${d.getFullYear()}-${deuxChiffres(d.getMonth() + 1)}-${deuxChiffres(d.getDate())}T${deuxChiffres(d.getHours())}:${deuxChiffres(d.getMinutes())}`;
	let debut = $state(local(new Date()));
	let coucher = $state('22:00');
	let lever = $state('06:00');
	let arreter = $state(false);

	const e = $derived(garde.v);
	const liste = $derived(e ? heures(e, maintenant) : []);
	const annee = $derived(e ? anneeEnCours(e, maintenant) : undefined);
	const pause = $derived(!!e && enPause(e));
	const heureCourante = $derived(annee ? liste[annee - 1] : undefined);
	/** La prochaine nuit : à offrir ensemble avant de dormir. */
	const nuit = $derived(annee === undefined ? undefined : nuits(liste).find((n) => n.a >= Math.max(annee, 1)));

	const ordinal = (n: number) => (n === 1 ? '1re' : `${n}e`);
	const quand = (d: Date) => d.toLocaleDateString('fr-FR', { weekday: 'long', hour: 'numeric', minute: '2-digit' });
	const deJesus = (n: number) => {
		const j = anneeDeJesus(n);
		return j.glorieuse ? `${ordinal(j.annee)} année de la vie glorieuse de Jésus` : `${ordinal(j.annee)} année de la vie de Jésus`;
	};
	const prevu = $derived(
		annees && debut ? finDe({ debut: new Date(debut).toISOString(), annees, coucher, lever, pauses: [] }, new Date(debut)) : undefined
	);
	async function commencer() {
		if (!annees || !debut) return;
		await garderExercice({ debut: new Date(debut).toISOString(), annees, coucher, lever, pauses: [] });
		maintenant = new Date();
	}
	async function basculer() {
		if (!e) return;
		maintenant = new Date();
		await garderExercice(basculerPause($state.snapshot(e) as Exercice, maintenant));
	}
	async function finir() {
		await garderExercice(null);
		arreter = false;
	}
</script>

<svelte:head><title>Une heure par année — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<a class="retour" href="/recollection"><Icone nom="retour" taille={16} /> Récollection du mois</a>
	<div class="tete-page">
		<h1>Une heure par année</h1>
		<Ornement nom="fleuron" />
		<p class="petit">
			Saint Jean Eudes donne un jour à chaque année de la vie. C’est une adaptation : ici, une heure. Le texte du livre ne change pas.
		</p>
	</div>

	{#if !e}
		<section class="reglages">
			<label>
				<span>Votre date de naissance</span>
				<input type="date" value={naissance.v ?? ''} max={jourCourant.date} onchange={(x) => garderNaissance(x.currentTarget.value)} />
			</label>
			<p class="aide">Elle reste sur cet appareil : ni dans votre compte, ni dans la copie de sauvegarde.</p>
			<label><span>Commencement</span><input type="datetime-local" bind:value={debut} /></label>
			<div class="deux">
				<label><span>Coucher</span><input type="time" bind:value={coucher} /></label>
				<label><span>Lever</span><input type="time" bind:value={lever} /></label>
			</div>
			{#if annees && prevu}
				<p class="suite">
					{annees}
					{annees > 1 ? 'années, donc autant d’heures' : 'année, donc une heure'} : jusqu’à <strong>{quand(prevu)}</strong>.
				</p>
			{/if}
			<p class="aide">
				Les heures de sommeil comptent : vous les offrez ensemble avant de dormir. Vous pouvez vous arrêter et reprendre à tout moment.
			</p>
			<button class="principal" disabled={!annees || !debut} onclick={commencer}>Commencer</button>
		</section>
		{#if avant}<section class="texte">{@html rendre(avant)}</section>{/if}
	{:else}
		<section class="heure" aria-live="polite">
			{#if annee === undefined}
				<h2>L’exercice est achevé</h2>
				<button class="principal" onclick={finir}>Terminer</button>
			{:else if annee === 0}
				<h2>Commence {quand(new Date(e.debut))}</h2>
			{:else}
				<p class="etiquette">{pause ? 'En pause' : `Heure ${annee} sur ${e.annees}`}</p>
				<h2>{ordinal(annee)} année de votre vie</h2>
				<p class="suite">{deJesus(annee)}</p>
				{#if heureCourante?.nuit}<p class="aide">Heure de la nuit : offerte avant de dormir.</p>{/if}
			{/if}
			{#if annee !== undefined}
				{#if nuit}
					<p class="aide">
						Avant de dormir, offrez ensemble {nuit.de === nuit.a ? `la ${ordinal(nuit.de)} année` : `les années ${nuit.de} à ${nuit.a}`}.
					</p>
				{/if}
				<p class="aide">{pause ? 'La suite vous attend.' : `Fin : ${quand(finDe(e, maintenant))}.`}</p>
				<div class="rangee boutons">
					{#if annee > 0}<button class="principal" onclick={basculer}>{pause ? 'Reprendre' : 'Faire une pause'}</button>{/if}
					{#if arreter}
						<button onclick={finir}>Oui, arrêter</button>
						<button onclick={() => (arreter = false)}>Continuer</button>
					{:else}
						<button onclick={() => (arreter = true)}>Arrêter l’exercice</button>
					{/if}
				</div>
			{/if}
		</section>
		{#if annee !== undefined}
			<section class="texte">
				<p class="aide">
					{annee > 1
						? 'Le livre écrit ces actes pour la première année ; il demande les mêmes pour chacune des autres.'
						: 'Les trois actes du livre.'}
				</p>
				{@html rendre(actes)}
				{#if annee > 1 && annee <= ENFANCE}{@html rendre(enfance)}{/if}
				{#if annee > ANNEES_DE_JESUS}{@html rendre(gloire)}{/if}
				<p class="aide">
					Saint Jean Eudes, <em>Le Royaume de Jésus</em>, III, § XX (<a href="/prieres/{encodeURIComponent(TEXTE)}">texte entier</a>).
				</p>
			</section>
		{/if}
	{/if}
</main>

<style>
	.reglages {
		display: grid;
		gap: var(--hs-e4);
	}
	.reglages p,
	.suite {
		margin: 0;
	}
	.deux {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--hs-e4);
	}
	.heure {
		text-align: center;
		padding: var(--hs-e5) 0;
		border-block: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.heure h2 {
		margin: 0;
		font-size: var(--hs-t2);
	}
	.boutons {
		justify-content: center;
	}
	.texte {
		margin-top: var(--hs-e5);
	}
</style>
