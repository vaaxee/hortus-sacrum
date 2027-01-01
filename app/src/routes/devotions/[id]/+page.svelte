<script lang="ts">
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Badge from '#lib/Badge.svelte';
	import { lirePratique, suitLeJardin } from '#lib/jardin.ts';
	import {
		creer,
		db,
		dupliquer,
		enregistrer,
		estModifie,
		mettreALaCorbeille,
		nouvelId,
		restaurerOriginal,
		sortirDeLaCorbeille,
		supprimerDefinitivement
	} from '#lib/db.ts';
	import Case from '#lib/design/Case.svelte';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import FichePratique from '#lib/FichePratique.svelte';
	import { envoyer, type Suite } from '#lib/envoyer.ts';
	import { oeuvreDePriere, sujetsDeLaDevotion } from '#lib/illustrations.ts';
	import { vivant } from '#lib/live.ts';
	import { lienDe, neuvaineAEnvoyer } from '#lib/neuvaine-a-plusieurs.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';
	import { etat, recommencer, regleEnClair } from '#lib/pratiques.ts';
	import { pages } from '#lib/sources.ts';
	import { basculerFait, marquerFaits } from '#lib/suivi.ts';
	import { lireTreves, treveDu } from '#lib/treve.ts';
	import { SOURCE_VIDE, type Fait, type Pratique, type Texte } from '#lib/types.ts';

	const id = $derived(decodeURIComponent(page.params.id ?? ''));
	const nouvelle = $derived(id === 'nouvelle');
	const pratique = vivantSelon(
		() => {
			const k = id;
			return () => lirePratique(k);
		},
		undefined as Pratique | undefined
	);
	const faits = vivantSelon(() => {
		const k = id;
		return () => db.faits.where('pratiqueId').equals(k).toArray();
	}, [] as Fait[]);
	const textes = vivant(() => db.textes.toArray(), [] as Texte[]);
	const aujourdhui = $derived(jourCourant.date);

	/** Jours de maladie ou de voyage : jamais dits manqués. */
	const treves = lireTreves();
	const dates = $derived(new Set(faits.v.map((f) => f.date)));
	const e = $derived(pratique.v ? etat(pratique.v, aujourdhui, dates, (d) => !!treveDu(d, treves)) : undefined);
	const liees = $derived(pratique.v ? pratique.v.textes.map((t) => $textes.find((x) => x.id === t)).filter((x): x is Texte => !!x) : []);

	/** Neuvaine à plusieurs : le lien ne porte que la prière livrée et le premier jour. */
	const aPlusieurs = $derived(pratique.v ? neuvaineAEnvoyer(pratique.v, e, liees) : null);
	const lien = $derived(aPlusieurs ? lienDe(aPlusieurs, page.url.origin) : '');
	let suite = $state<Suite | null>(null);
	async function inviter() {
		suite = null;
		suite = await envoyer({ title: 'Neuvaine à plusieurs', url: lien });
	}

	let edition = $state(false);
	let brouillon: Pratique | undefined = $state();

	/** La pratique ouverte à la lecture : ni création, ni modification. */
	const enLecture = $derived(!!pratique.v && !nouvelle && !(edition && brouillon));
	const vue = oeuvreDePage(
		() => aujourdhui,
		// la première prière décide seulement une fois la bibliothèque lue : l'œuvre ne change pas sous les yeux
		(d, j) => (pratique.v && $textes.length ? oeuvreDePriere(d, sujetsDeLaDevotion(d, pratique.v, liees[0]), id, j) : null)
	);

	let erreur = $state('');
	let aSupprimer = $state(false);

	// création : quatre points de départ courants
	const MODELES: [string, Partial<Pratique>][] = $derived([
		['Neuvaine', { titre: 'Neuvaine', type: 'neuvaine', regle: { genre: 'consecutifs', nombre: 9, jourSemaine: null, debut: aujourdhui } }],
		[
			'Trentain',
			{ titre: 'Trentain de prières', type: 'trentain', regle: { genre: 'consecutifs', nombre: 30, jourSemaine: null, debut: aujourdhui } }
		],
		[
			'Série de jours comptés',
			{
				titre: 'Série',
				type: 'jours_comptes',
				regle: { genre: 'consecutifs', nombre: 7, jourSemaine: new Date().getDay(), debut: aujourdhui }
			}
		],
		[
			'Consécration',
			{ titre: 'Consécration', type: 'consecration', regle: { genre: 'fixe', mois: new Date().getMonth() + 1, jour: new Date().getDate() } }
		]
	]);
	function partirDe(m: Partial<Pratique>) {
		brouillon = {
			id: nouvelId(),
			origine: 'personnel',
			titre: '',
			type: 'jours_comptes',
			regle: { genre: 'consecutifs', nombre: 9, jourSemaine: null, debut: aujourdhui },
			textes: [],
			promesses: '',
			indulgence: '',
			source: { ...SOURCE_VIDE },
			notes: '',
			active: true,
			creeLe: '',
			modifieLe: '',
			...structuredClone(m)
		};
	}

	function modifier() {
		if (!pratique.v) return;
		brouillon = structuredClone(pratique.v);
		edition = true;
	}
	async function sauver() {
		erreur = '';
		if (!brouillon) return;
		if (!brouillon.titre.trim()) return (erreur = 'Donnez un titre à cette pratique.');
		const b = $state.snapshot(brouillon) as Pratique;
		if (nouvelle) {
			const { creeLe, modifieLe, ...reste } = b;
			await creer<Pratique>('pratiques', reste);
			goto(`/devotions/${encodeURIComponent(b.id)}`, { replaceState: true });
		} else {
			await enregistrer('pratiques', b);
			edition = false;
		}
		brouillon = undefined;
	}
	async function reprendre() {
		if (!pratique.v) return;
		await enregistrer('pratiques', { ...pratique.v, regle: recommencer(pratique.v.regle, aujourdhui) });
	}
	async function copier() {
		const c = await dupliquer<Pratique>('pratiques', id);
		if (c) goto(`/devotions/${encodeURIComponent(c.id)}`);
	}
	async function jeter() {
		await mettreALaCorbeille('pratiques', id);
		goto('/devotions');
	}
	async function effacer() {
		await db.faits.where('pratiqueId').equals(id).delete();
		await supprimerDefinitivement('pratiques', id);
		goto('/devotions');
	}
	const jourCourt = (s: string) =>
		new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
	const TYPES: Record<string, string> = {
		jours_comptes: 'Dévotion à jours comptés',
		neuvaine: 'Neuvaine',
		trentain: 'Trentain',
		consecration: 'Consécration',
		mois: 'Dévotion du mois',
		jour_semaine: 'Dévotion du jour de la semaine'
	};
</script>

<svelte:head><title>{nouvelle ? 'Ajouter une pratique' : (pratique.v?.titre ?? 'Pratique')} — Hortus Sacrum</title></svelte:head>

<main class="page entree" class:livre={enLecture}>
	<div class="page-gauche">
		<a class="retour" href="/devotions"><Icone nom="retour" taille={16} /> Dévotions</a>
		{#if enLecture && pratique.v}
			{@const p = pratique.v}
			<div class="tete-page">
				<h1>{p.titre}</h1>
				<Ornement nom="fleuron" />
			</div>
			<Ouverture oeuvre={vue.oeuvre} sans={vue.sans} grande>
				<p class="rangee"><Badge objet={p} /></p>
				<p class="regle"><span class="pc rub">{TYPES[p.type]}</span><br /><em>{regleEnClair(p.regle)}</em></p>
				{#if p.notes}<p class="notes">{p.notes}</p>{/if}
			</Ouverture>
		{/if}
	</div>
	<div class="page-droite">
		{#if nouvelle || (edition && brouillon)}
			<div class="tete-page"><h1>{nouvelle ? 'Ajouter une pratique' : 'Modifier'}</h1></div>
			{#if nouvelle && !brouillon}
				<p class="petit">De quoi partir ?</p>
				<div class="rangee">
					{#each MODELES as [nom, m] (nom)}<button onclick={() => partirDe(m)}>{nom}</button>{/each}
				</div>
			{:else if brouillon}
				<FichePratique bind:pratique={brouillon} />
				{#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
				<div class="rangee actions">
					<button class="principal" onclick={sauver}>Enregistrer</button>
					{#if nouvelle}<a class="bouton" href="/devotions">Annuler</a>{:else}<button onclick={() => (edition = false)}>Annuler</button
						>{/if}
				</div>
				{#if nouvelle}<p class="petit">Cette pratique sera marquée «&nbsp;Ajout personnel&nbsp;».</p>{/if}
			{/if}
		{:else if !pratique.v}
			<p>Cette pratique est introuvable.</p>
		{:else}
			{@const p = pratique.v}
			{#if p.supprimeLe}
				<p class="alerte">
					Cette pratique est dans la corbeille. <button onclick={() => sortirDeLaCorbeille('pratiques', id)}>La rétablir</button>
				</p>
			{/if}

			{#if e?.manquees.length && !suitLeJardin(id)}
				<div class="alerte epreuve" role="status">
					<p>
						<strong>Série interrompue.</strong>
						{e.manquees.length} jour{e.manquees.length > 1 ? 's' : ''} sans coche : {e.manquees.map((o) => jourCourt(o.date)).join(', ')}.
					</p>
					<div class="rangee">
						<button class="principal" onclick={reprendre}>Recommencer aujourd’hui</button>
						<button
							onclick={() =>
								marquerFaits(
									id,
									e.manquees.map((o) => o.date)
								)}>Je les avais faits</button
						>
					</div>
				</div>
			{/if}

			{#if e?.phase === 'non_commencee' && !suitLeJardin(id)}
				<div class="alerte" role="status">
					<p>
						<strong>Série ouverte le {jourCourt(e.serie[0].date)}, pas commencée.</strong>
						Aucun jour n’est coché.
					</p>
					<div class="rangee">
						<button class="principal" onclick={reprendre}>La commencer aujourd’hui</button>
					</div>
				</div>
			{/if}

			{#if e?.serie.length}
				<section>
					<div class="tete-section">
						<Ornement nom="grecque" />
						<h2>
							{e.phase === 'a_venir'
								? 'Série à venir'
								: e.phase === 'non_commencee'
									? 'Série ouverte'
									: e.phase === 'permanente'
										? 'Série comptée'
										: 'Série en cours'}
						</h2>
						<p class="petit chiffres-alignes">{e.faites} sur {e.serie.length}</p>
					</div>
					<ul class="reglee jours">
						{#each e.serie as o (o.date)}
							<li class:futur={o.date > aujourdhui} class:auj={o.date === aujourdhui}>
								<Case
									libelle="{jourCourt(o.date)}, {o.rang} sur {o.total}"
									bind:cochee={() => dates.has(o.date), () => basculerFait(id, o.date)}
								/>
								<span class="rang pc chiffres-alignes">{o.rang}</span>
								<span class="date">{jourCourt(o.date)}{o.date === aujourdhui ? ', aujourd’hui' : ''}</span>
							</li>
						{/each}
					</ul>
				</section>
			{:else if e?.prochaine}
				<p class="petit prochain">Prochain jour : {jourCourt(e.prochaine.date)}.</p>
			{/if}

			{#if liees.length}
				<section>
					<div class="tete-section">
						<Ornement nom="grecque" />
						<h2>Prières</h2>
					</div>
					<ul class="reglee">
						{#each liees as t (t.id)}
							<li><a class="priere-liee" href="/prieres/{encodeURIComponent(t.id)}">{t.titre}</a></li>
						{/each}
					</ul>
				</section>
			{/if}

			{#if aPlusieurs}
				<section class="a-plusieurs">
					<button onclick={inviter}>Prier à plusieurs</button>
					<p class="petit">
						Un lien à envoyer&nbsp;: il dit la prière et les jours, rien d’autre. Ni votre nom, ni votre titre, ni votre intention.
						{#if liees.some((t) => t.origine === 'personnel')}Votre prière personnelle n’est pas envoyée.{/if}
					</p>
					<p class="petit" role="status">{suite === 'copie' ? 'Lien copié.' : ''}</p>
					{#if suite === 'echec'}<label><span>Lien à copier</span><input type="text" readonly value={lien} /></label>{/if}
				</section>
			{/if}

			{#if p.promesses}
				<section class="texte">
					<h3>Promesses</h3>
					<p>{p.promesses}</p>
				</section>
			{/if}
			{#if p.indulgence}<p class="marge"><span class="cartouche ind">Ind.</span> {p.indulgence}</p>{/if}
			{#if p.source.ouvrage || p.source.edition}
				<p class="marge imprime">
					{[p.source.ouvrage, p.source.edition, p.source.page && pages(p.source.page)].filter(Boolean).join(', ')}
				</p>
			{/if}

			{#if suitLeJardin(id)}
				<p class="petit">Ces jours suivent la date de votre consécration. Ils se règlent dans <a href="/jardin">Mon jardin</a>.</p>
			{:else}<div class="rangee actions">
					<button class="principal" onclick={modifier}>Modifier</button>
					<button onclick={copier}>Dupliquer</button>
					<button onclick={() => enregistrer('pratiques', { ...p, active: !p.active })}>{p.active ? 'Masquer' : 'Afficher'}</button>
					{#if estModifie(p)}<button onclick={() => restaurerOriginal('pratiques', id)}>Restaurer l’original</button>{/if}
					{#if !p.supprimeLe}
						<button class="danger" onclick={jeter}>Mettre à la corbeille</button>
					{:else if aSupprimer}
						<button class="danger" onclick={effacer}>Confirmer la suppression</button>
					{:else}
						<button class="discret" onclick={() => (aSupprimer = true)}>Supprimer pour de bon</button>
					{/if}
				</div>{/if}
		{/if}
	</div>
</main>

<style>
	.tete-page :global(.trait-fleuron) {
		max-width: 16rem;
	}
	.page-gauche :global(.a-cote) {
		text-align: center;
	}
	.page-gauche .rangee {
		justify-content: center;
	}
	.page-gauche .notes {
		margin-inline: auto;
	}
	.regle {
		font-size: 1.0625rem;
		line-height: 1.4;
	}
	.notes {
		font-style: italic;
		max-width: 30rem;
	}
	.alerte {
		color: var(--hs-rubrique);
		padding: var(--hs-e4);
		margin: 0 0 var(--hs-e4);
	}
	.alerte p {
		margin: 0 0 var(--hs-e3);
		color: var(--hs-encre);
	}
	.alerte strong {
		color: var(--hs-rubrique);
		font-weight: 500;
		font-variant-caps: all-small-caps;
		letter-spacing: var(--hs-chasse-petites-cap);
	}
	.tete-section .petit {
		margin: -6px 0 0;
	}
	.jours li {
		gap: 14px;
		min-height: 48px;
	}
	.jours li.futur {
		opacity: 0.55;
	}
	.jours li.auj .date {
		color: var(--hs-lapis);
	}
	.rang {
		width: 1.6rem;
		text-align: right;
		color: var(--hs-encre-douce);
	}
	.priere-liee {
		flex: 1;
		padding: 12px 0;
		text-decoration: none;
		color: var(--hs-encre);
	}
	.prochain {
		text-align: center;
	}
	.a-plusieurs {
		margin-top: var(--hs-e5);
		text-align: center;
	}
	.texte {
		margin-top: var(--hs-e6);
	}
	.texte h3 {
		color: var(--hs-rubrique);
		text-align: center;
		margin-bottom: var(--hs-e3);
	}
	.texte p {
		text-align: var(--hs-appui);
		hyphens: auto;
		white-space: pre-line;
	}
	.marge {
		margin: var(--hs-e5) 0 0;
		font-size: 1rem;
		color: var(--hs-encre-douce);
		line-height: 1.45;
	}
	.actions {
		margin-top: var(--hs-e6);
	}
</style>
