<script lang="ts">
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import FicheTexte from '#lib/FicheTexte.svelte';
	import SignalerFaute from '#lib/SignalerFaute.svelte';
	import {
		db,
		dupliquer,
		enregistrer,
		estModifie,
		mettreALaCorbeille,
		restaurerOriginal,
		restaurerVersion,
		sortirDeLaCorbeille,
		versions
	} from '#lib/db.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import { dimensionsEffectives } from '#lib/dimensions.ts';
	import { oeuvreDePriere, sujetsDeLaPriere } from '#lib/illustrations.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';
	import { noterOuverte } from '#lib/prieres-vues.ts';
	import { chargerClassements } from '#lib/programme/dimensions.ts';
	import { vivant } from '#lib/live.ts';
	import BoutonLangue from '#lib/BoutonLangue.svelte';
	import { ANTIENNES } from '#lib/chant.ts';
	import Partition from '#lib/Partition.svelte';
	import { depliees, plierMorceaux, premiereLangue } from '#lib/langues.ts';
	import NoteDesIntentions from '#lib/NoteDesIntentions.svelte';
	import { selonLeSiege, siegeVacant, TEXTES_DES_INTENTIONS } from '#lib/siege-vacant.ts';
	import { langueDuLatin, lierSignes, rendre, type Renvoi } from '#lib/markup.ts';
	import { apparier, genreDe, paragraphes, type Bloc } from '#lib/regard.ts';
	import { reperes } from '#lib/reperes.ts';
	import { chargerProgramme } from '#lib/programme/charger.ts';
	import { etiquetteSource, pages } from '#lib/sources.ts';
	import { envoiDe, envoyer, type Suite } from '#lib/envoyer.ts';
	import type { ClassementTexte } from '#lib/programme/types.ts';
	import type { Texte, Version } from '#lib/types.ts';
	import { jourDu } from '#lib/calendrier.ts';
	import {
		chargerIndulgences,
		annonceDuJour,
		mentionDuTexte,
		latinEnPremier,
		noteDeTraduction,
		type Indulgences
	} from '#lib/indulgences.ts';

	const id = $derived(decodeURIComponent(page.params.id ?? ''));
	const texte = vivantSelon(
		() => {
			const k = id;
			return () => db.textes.get(k);
		},
		undefined as Texte | undefined
	);
	const ouverte = $derived(texte.v && !texte.v.supprimeLe ? texte.v.id : null);
	$effect(() => {
		if (ouverte) noterOuverte(ouverte);
	});
	// indulgence (partielle) d'aujourd'hui, annoncée avant la prière, avec son intention éventuelle
	let ind = $state<Indulgences | null>(null);
	let tempora = $state<string | null>(null);
	const laDate = dateDeLaPage({ priere: true });
	const aujourdhui = $derived(laDate.date);
	let fichesLues = $state(false); // elles disent quelle langue vient d'abord
	chargerIndulgences()
		.then((x) => (ind = x))
		.finally(() => (fichesLues = true));
	// renvois déclarés (programme.json › renvois) : liens vers une autre prière, jamais vers celle-ci
	let tousRenvois = $state<Renvoi[]>([]);
	chargerProgramme().then((p) => (tousRenvois = p?.renvois ?? []));
	const renvois = $derived(tousRenvois.filter((r) => r.texte !== id));
	$effect(() => {
		jourDu(aujourdhui).then((j) => (tempora = j?.tempora ?? null));
	});
	const fiche = $derived(ind?.fiches[id]);
	const latinIndulgencie = $derived(latinEnPremier(fiche));
	const premiere = $derived(premiereLangue(id, fiche));
	const ouvert = $derived($depliees.has(id));
	const sansCompte = $derived(ind?.sans_compte[id]);
	const marge = $derived(texte.v ? mentionDuTexte(texte.v) : null);
	// l'œuvre de cette prière ; un objet seulement deviné ne choisit pas d'image
	let classements = $state.raw<Record<string, ClassementTexte> | null>(null);
	chargerClassements().then((c) => (classements = c ?? {}));
	const objets = $derived.by(() => {
		if (!texte.v || !classements) return null;
		const { valeurs, devinees } = dimensionsEffectives(texte.v, classements[id]);
		return devinees.has('objet') ? [] : (valeurs.objet ?? []);
	});
	const vue = oeuvreDePage(
		() => aujourdhui,
		(d, j) => (objets && texte.v ? oeuvreDePriere(d, sujetsDeLaPriere(d, texte.v, objets).sujets, id, j) : null)
	);
	const parties = vivant(async () => [...new Set((await db.textes.toArray()).map((t) => t.partie).filter(Boolean))], [] as string[]);
	let edition = $state(false);
	let brouillon: Texte | undefined = $state();
	let historique: Version[] = $state([]);
	let voirHistorique = $state(false);

	function modifier() {
		if (!texte.v) return;
		brouillon = structuredClone(texte.v);
		edition = true;
	}
	async function sauver() {
		if (!brouillon) return;
		await enregistrer('textes', $state.snapshot(brouillon) as Texte);
		edition = false;
	}
	async function ouvrirHistorique() {
		historique = await versions('textes', id);
		voirHistorique = !voirHistorique;
	}
	async function revenir(v: Version) {
		await restaurerVersion('textes', id, v);
		historique = await versions('textes', id);
	}
	async function copier() {
		const c = await dupliquer<Texte>('textes', id);
		if (c) goto(`/prieres/${encodeURIComponent(c.id)}`);
	}
	async function favori() {
		if (texte.v) await db.textes.update(id, { favori: !texte.v.favori });
	}
	async function jeter() {
		await mettreALaCorbeille('textes', id);
		goto('/prieres');
	}
	// « Envoyer » : le lien de la prière livrée ; rien pour un ajout personnel, ni pour une prière mise à la corbeille
	const envoi = $derived(texte.v && !texte.v.supprimeLe ? envoiDe(texte.v, page.url.origin) : null);
	let suite = $state<{ de: string; quoi: Suite } | null>(null);
	const suiteIci = $derived(suite?.de === id ? suite.quoi : null);
	async function envoyerLien() {
		const de = id;
		suite = null;
		if (envoi) suite = { de, quoi: await envoyer(envoi) };
	}
	const dateFr = (iso: string) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
	const titreVersion = (v: Version) => (JSON.parse(v.contenu) as Texte).titre;

	/** Le latin en regard du français, paragraphe contre paragraphe ; null si l'appariement n'est pas sûr. */
	const corps = $derived(texte.v ? selonLeSiege(id, texte.v.corps, $siegeVacant) : '');
	const paires = $derived(texte.v ? apparier(corps, texte.v.latin) : null);
	const blocs = $derived<Bloc[]>(paires ?? (texte.v ? paragraphes(corps).map((p) => ({ genre: genreDe(p), fr: p })) : []));
	const aDuLatin = $derived(!!texte.v?.latin.trim());
	const montreLatin = $derived(aDuLatin && (premiere === 'la' || ouvert));
	const montreFrancais = $derived(!aDuLatin || premiere === 'fr' || ouvert);
	/** Le texte paragraphe par paragraphe ; quand le latin est mêlé au français, la seconde langue y est pliée. */
	const morceaux = $derived.by(() => {
		const rendus = blocs.map((b) =>
			b.genre === 'rubrique' ? rendre(b.fr.slice(3, -4)).replace(/^<p>|<\/p>$/g, '') : langueDuLatin(rendre(b.fr, renvois))
		);
		return aDuLatin ? rendus.map((html, k) => ({ k, html })) : plierMorceaux(rendus, id, premiere);
	});
	/** Prière en famille : qui parle, là où la voix change. */
	const voix = $derived(
		reperes(
			id,
			blocs.map((b) => b.fr)
		)
	);
	const vers = $derived(blocs.some((b) => b.la && b.fr.includes('\n')));
	const ORIGINE = {
		livret: ['livret', 'Livret'],
		officielle: ['verifiee', 'Source vérifiée'],
		personnel: ['personnel', 'Ajout personnel']
	} as const;
</script>

<svelte:head><title>{texte.v?.titre ?? 'Prière'} — Hortus Sacrum</title></svelte:head>

{#snippet usage(u: string)}
	<!-- long (notes sur l'édition), il se déplie : la prière reste dans l'écran -->
	{#if u.length > 200}
		<details class="usage">
			<summary class="pc rub">usage et notes</summary>
			<p><em>{lierSignes(u)}</em></p>
		</details>
	{:else}
		<p class="usage"><span class="pc rub">usage :</span> <em>{lierSignes(u)}</em></p>
	{/if}
{/snippet}

{#if !texte.v}
	<main class="page">
		<a class="retour" href="/prieres"><Icone nom="retour" taille={16} /> Prières</a>
		<p>Cette prière est introuvable.</p>
	</main>
{:else if edition && brouillon}
	<main class="page">
		<a class="retour" href="/prieres"><Icone nom="retour" taille={16} /> Prières</a>
		<div class="tete-page"><h1>Modifier</h1></div>
		<FicheTexte bind:texte={brouillon} parties={$parties} />
		<div class="rangee actions-edition">
			<button class="principal" onclick={sauver}>Enregistrer</button>
			<button onclick={() => (edition = false)}>Annuler</button>
		</div>
	</main>
{:else}
	{@const t = texte.v}
	{@const usageCourt = !!t.usage && t.usage.length <= 90}
	{@const enRegard = ouvert && aDuLatin && !!paires}
	<!-- le latin en regard : l'en-tête, puis le latin à gauche et le français à droite ; sinon le livre ouvert -->
	<main class="ecran entree" class:regard={enRegard} class:livre={!enRegard}>
		<div class="page-gauche">
			<a class="retour interface" href="/prieres"><Icone nom="retour" taille={16} /> {texte.v.partie || 'Prières'}</a>

			<header class="portique">
				<h1 class:long={t.titre.length > 60}>{t.titre}</h1>
			</header>
			<div class="tete" class:avec={!vue.sans}>
				<Ouverture oeuvre={vue.oeuvre} sans={vue.sans} livre={!enRegard} grande>
					<p class="marques">
						<span class="cartouche {ORIGINE[t.origine][0]}">{etiquetteSource(t)}</span>
						{#if estModifie(t)}<span class="cartouche personnel">modifié</span>{/if}
					</p>
					{#if usageCourt}{@render usage(t.usage)}{/if}
				</Ouverture>
				{#if t.usage && !usageCourt}{@render usage(t.usage)}{/if}
				{#if t.supprimeLe}
					<p class="corbeille">
						Cette prière est dans la corbeille. <button onclick={() => sortirDeLaCorbeille('textes', id)}>La rétablir</button>
					</p>
				{/if}
				{#if fiche}
					{@const annonce = annonceDuJour(fiche, aujourdhui, tempora)}
					<aside class="indulgence-jour">
						{#if fiche.intention}<p><span class="pc rub">intention :</span> <em>{fiche.intention}</em></p>{/if}
						<p>
							<span class="pc rub">aujourd’hui :</span>
							{annonce.valeur}
							{#if annonce.detail}<span class="detail">({annonce.detail})</span>{/if}
						</p>
						{#if fiche.partielles.some((p) => p.quand)}
							<p class="detail">
								Selon le jour : {fiche.partielles
									.filter((p) => p.quand)
									.map((p) => p.texte)
									.join(' ; ')}.
							</p>
						{/if}
						{#if fiche.note}<p class="detail">{lierSignes(fiche.note)}</p>{/if}
						{#if noteDeTraduction(fiche)}<p class="detail">{lierSignes(noteDeTraduction(fiche) ?? '')}</p>{/if}
						<p class="detail source">{lierSignes(fiche.ref)}</p>
					</aside>
				{:else if sansCompte}
					<aside class="indulgence-jour"><p class="detail">{lierSignes(sansCompte)}</p></aside>
				{/if}
				<Ornement nom="fleuron" />
			</div>
		</div>

		<div class="page-droite">
			<div class="page">
				<article class="texte" class:vers class:bilingue={enRegard} class:latine={premiere === 'la'}>
					{#if aDuLatin}
						<div class="bascule">
							<BoutonLangue cle={id} nom={premiere === 'la' ? 'Français' : 'Latin'} />
							{#if latinIndulgencie}<p class="note-latin">Le latin porte l’indulgence.</p>{/if}
						</div>
					{/if}
					{#if ANTIENNES[id]}{#key id}<Partition antienne={ANTIENNES[id]} />{/key}{/if}
					{#if fichesLues && montreLatin && !paires}
						<!-- les deux langues ne se répondent pas partout : le latin entier, puis le français -->
						<div class="lecture latin-entier" class:seul={!montreFrancais} lang="la">{@html rendre(t.latin)}</div>
					{/if}
					{#snippet bloc(k: number, html: string)}
						{@const b = blocs[k]}
						{#if voix.has(k)}<p class="voix pc">{voix.get(k)}</p>{/if}
						{#if b.genre === 'rubrique'}
							<p class="rubrique rub">{@html html}</p>
						{:else if b.la}
							<div class="strophe">
								{#if montreLatin}<div class="la lecture" lang="la">{@html rendre(b.la)}</div>{/if}
								{#if montreFrancais}<div class="fr lecture">{@html html}</div>{/if}
							</div>
						{:else if paires || montreFrancais}
							<div class="lecture {b.genre}" class:queue={/^<p>[JQ]/.test(html)}>{@html html}</div>
						{/if}
					{/snippet}
					{#if fichesLues || !aDuLatin}
						{#each morceaux as m, i (i)}
							{#if 'html' in m}
								{@render bloc(m.k, m.html)}
							{:else}
								{#if m.nom}<BoutonLangue cle={m.cle} nom={m.nom} />{/if}
								<div class="autre-langue" data-autre={m.cle} lang={m.langue} hidden={!$depliees.has(m.cle)}>
									{#each m.dedans as d (d.k)}{@render bloc(d.k, d.html)}{/each}
								</div>
							{/if}
						{/each}
					{/if}
					{#if TEXTES_DES_INTENTIONS.includes(id)}<NoteDesIntentions />{/if}
				</article>

				<aside class="marge" aria-label="Indulgence et source">
					{#if marge}
						<details open>
							<summary><span class="cartouche ind">Ind.</span></summary>
							<p>{lierSignes(marge)}</p>
						</details>
					{/if}
					<details open>
						<summary><span class="pc">Source</span></summary>
						<p class="imprime">
							{lierSignes(t.source.ouvrage)}{#if t.source.edition}<br /><em>{lierSignes(t.source.edition)}</em>{/if}{#if t.source.page}, {lierSignes(
									pages(t.source.page)
								)}{/if}
						</p>
					</details>
				</aside>
			</div>

			<div class="cul"><Ornement nom="pampre" taille={30} /></div>
			<div class="actions">
				<button class="principal" onclick={modifier}>Modifier</button>
				{#if envoi}<button onclick={envoyerLien}>Envoyer</button>{/if}
				<button onclick={favori} aria-pressed={!!t.favori}>{t.favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}</button>
				<button onclick={copier}>Dupliquer</button>
				<button onclick={ouvrirHistorique} aria-expanded={voirHistorique}>Historique</button>
				{#if estModifie(t)}<button onclick={() => restaurerOriginal('textes', id)}>Restaurer l’original</button>{/if}
				{#if !t.supprimeLe}<button class="danger" onclick={jeter}>Mettre à la corbeille</button>{/if}
			</div>
			{#if envoi && suiteIci && suiteIci !== 'annule'}
				<div class="envoi">
					{#if suiteIci === 'copie'}<p role="status">Lien copié.</p>
					{:else if suiteIci === 'echec'}
						<label
							><span>Lien à copier</span>
							<input type="text" readonly value={envoi.url} onfocus={(e) => e.currentTarget.select()} /></label
						>
					{/if}
					{#if estModifie(t)}<p class="petit">Le lien donne la prière d’origine, sans vos changements.</p>{/if}
				</div>
			{/if}
			{#if t.origine !== 'personnel' && !estModifie(t) && !t.supprimeLe}<SignalerFaute {id} titre={t.titre} />{/if}
			{#if voirHistorique}
				<section class="historique">
					<h3>Versions précédentes</h3>
					{#each historique as v (v.id)}
						<div class="rangee version">
							<span>{dateFr(v.date)} <span class="petit">{titreVersion(v)}</span></span>
							<span class="espace"></span>
							<button onclick={() => revenir(v)}>Revenir à cette version</button>
						</div>
					{:else}
						<p class="petit">Ce texte n’a pas encore été modifié.</p>
					{/each}
				</section>
			{/if}
		</div>
	</main>
{/if}

<style>
	/* « Le lecteur », « Tous » : notre repère, au-dessus du texte du livre */
	.voix {
		margin: var(--hs-e4) 0 0;
		color: var(--hs-encre-douce);
		font-size: var(--hs-t1);
	}
	.indulgence-jour {
		max-width: 34rem;
		margin: var(--hs-e3) auto 0;
		padding: var(--hs-e2) var(--hs-e4);
		border: var(--hs-cheveu) solid var(--hs-or-trait);
		text-align: center;
	}
	.indulgence-jour p {
		margin: 2px 0;
	}
	.indulgence-jour .detail {
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
		font-style: italic;
	}
	.ecran {
		max-width: 980px;
		margin: 0 auto;
		padding: var(--hs-e5) var(--hs-marge-mobile) 0;
	}
	.retour {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		text-decoration: none;
		color: var(--hs-encre-douce);
		min-height: 44px;
	}
	header {
		margin: var(--hs-e4) auto var(--hs-e4);
		max-width: var(--hs-mesure);
		text-align: center;
	}
	.tete {
		text-align: center;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		gap: var(--hs-e3);
		margin: 0 auto var(--hs-e5);
		max-width: var(--hs-mesure);
	}
	.tete p {
		margin: 0;
	}
	h1 {
		font-size: var(--hs-t3);
	}
	.usage summary {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 44px;
	}
	.usage summary::after {
		content: '';
		width: 6px;
		height: 6px;
		border-right: 1.5px solid;
		border-bottom: 1.5px solid;
		transform: translateY(-2px) rotate(45deg);
	}
	.usage[open] summary::after {
		transform: translateY(2px) rotate(225deg);
	}
	.usage {
		font-size: 1.0625rem;
	}
	.marques {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
	}
	.tete :global(.a-cote) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--hs-e2);
	}
	/* un titre d'ouvrage long passe à la ligne plutôt que de sortir de la page */
	.marques .cartouche {
		white-space: normal;
	}
	.tete :global(.trait-fleuron) {
		margin-top: var(--hs-e3);
		max-width: 18rem;
	}

	.texte {
		max-width: var(--hs-mesure);
		margin-inline: auto;
	}
	.rubrique {
		font-style: italic;
		text-align: center;
		font-size: 1.0625rem;
		margin: 0 auto var(--hs-ligne);
		max-width: 28rem;
		text-wrap: balance;
	}
	.bascule {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--hs-e2);
		margin-bottom: var(--hs-e5);
	}
	.note-latin {
		margin: 0;
		font-size: 0.85em;
		font-style: italic;
		color: var(--hs-encre-douce);
		text-align: center;
	}
	.strophe {
		margin-bottom: var(--hs-ligne);
		display: grid;
		gap: var(--hs-e2);
	}
	.texte .strophe :global(p) {
		margin: 0;
		text-align: left;
		hyphens: manual;
	}
	/* un paragraphe latin peut répondre à plusieurs paragraphes français */
	.texte .strophe :global(p + p) {
		margin-top: var(--hs-e2);
	}
	.latin-entier.seul {
		border-bottom: 0;
		padding-bottom: 0;
	}
	.latin-entier:not(.seul) {
		margin-bottom: var(--hs-e6);
		padding-bottom: var(--hs-e5);
		border-bottom: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.vers .strophe {
		justify-content: center;
	}
	.strophe .la {
		color: var(--hs-encre-douce);
		font-size: 1.0625rem;
		padding-left: var(--hs-e4);
		border-left: var(--hs-cheveu) solid var(--hs-or-trait);
		order: 2;
	}
	/* le latin d'abord : c'est lui le texte, et le français l'accompagne */
	.latine .strophe .la {
		color: inherit;
		font-size: inherit;
		padding-left: 0;
		border-left: 0;
		order: 0;
	}
	.latine .strophe .la + .fr {
		color: var(--hs-encre-douce);
		font-size: 1.0625rem;
		padding-left: var(--hs-e4);
		border-left: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.lecture.verset,
	.lecture.traduction {
		margin-top: var(--hs-ligne);
	}
	.lecture.verset :global(p),
	.lecture.traduction :global(p) {
		text-align: center;
	}
	.lecture.traduction {
		font-size: 1.0625rem;
		color: var(--hs-encre-douce);
		margin-top: 0;
	}

	/* marginalia : sous le texte au téléphone, dans la marge à l'ordinateur */
	.marge {
		max-width: var(--hs-mesure);
		margin: var(--hs-e6) auto 0;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.marge details {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.marge summary {
		padding: 10px 0;
		color: var(--hs-encre-douce);
	}
	.marge p {
		margin: 0 0 12px;
		font-size: 0.9375rem;
		line-height: 1.45;
		color: var(--hs-encre-douce);
	}
	.marge .imprime {
		font-size: 1rem;
	}

	.cul {
		text-align: center;
		color: var(--hs-or);
		margin-top: var(--hs-e7);
	}
	.actions-edition {
		margin-top: var(--hs-e5);
	}
	.corbeille {
		font-size: 1rem;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: center;
		justify-content: center;
		color: var(--hs-rubrique);
	}
	.envoi {
		max-width: 34rem;
		margin: var(--hs-e3) auto 0;
		text-align: center;
	}
	.historique {
		max-width: var(--hs-mesure);
		margin: var(--hs-e6) auto 0;
	}
	.historique h3 {
		color: var(--hs-rubrique);
		text-align: center;
		margin-bottom: var(--hs-e3);
	}
	.version {
		padding: 8px 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
		font-size: 1.0625rem;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		justify-content: center;
		margin-top: var(--hs-e6);
	}

	/* un très long titre, plus petit au téléphone : l'œuvre reste dans l'écran */
	@media (max-width: 639px) {
		h1.long,
		:global(:root[data-da='grecque'] .hs) .portique h1.long {
			font-size: 1.25rem;
		}
	}
	@media (min-width: 640px) {
		h1 {
			font-size: var(--hs-t4);
		}
		.texte.bilingue {
			max-width: 46rem;
		}
		.bilingue .strophe {
			grid-template-columns: 1fr 1fr;
			gap: var(--hs-e6);
			justify-content: stretch;
		}
		.bilingue .strophe .la {
			order: 0;
			border-left: 0;
			padding-left: 0;
			text-align: right;
			font-size: inherit;
		}
		.bilingue .strophe .la :global(p) {
			text-align: right;
		}
		.bilingue .strophe .fr {
			border-left: var(--hs-cheveu) solid var(--hs-or-trait);
			padding-left: var(--hs-e6);
		}
	}
	@media (min-width: 1280px) {
		.page {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 210px;
			gap: var(--hs-e6);
			align-items: start;
		}
		.marge {
			margin: 0;
			border-top: 0;
			position: sticky;
			top: var(--hs-e5);
			padding-top: 4.5rem;
		}
		.marge details {
			border-bottom: 0;
			border-left: var(--hs-cheveu) solid var(--hs-or-trait);
			padding-left: var(--hs-e4);
			margin-bottom: var(--hs-e5);
		}
		.marge summary {
			padding: 0 0 6px;
			pointer-events: none;
		}
	}
	/* le livre ouvert (app.css) : la marge passe sous le texte ; `.regard`, une colonne par page */
	@media screen and (min-width: 1000px) and (min-height: 560px) {
		:global(:root:not([data-eglise])) .livre .marge {
			padding-top: 0;
		}
		:global(:root:not([data-eglise])) .regard {
			/* l'œuvre à gauche, avec son crédit ; à sa droite, la source, l'usage et l'indulgence */
			.tete.avec {
				grid-template-columns: 15rem minmax(0, 1fr);
				grid-template-rows: repeat(3, auto) 1fr;
				column-gap: var(--hs-e6);
				max-width: 52rem;
			}
			.tete.avec > :global(*) {
				grid-column: 2;
			}
			.tete.avec > :global(.en-grand) {
				display: contents;
			}
			.tete.avec :global(.ouvre) {
				grid-area: 1 / 1 / 5 / 2;
				width: 100%;
				margin-bottom: 0;
			}
			.tete.avec :global(.a-cote) {
				grid-column: 2;
				align-self: end;
				margin: 0;
			}
			.tete.avec > :global(.trait-fleuron) {
				grid-column: 1 / -1;
			}
			.page {
				display: block;
				max-width: none;
			}
			.texte.bilingue {
				max-width: none;
			}
			.marge {
				position: static;
				display: grid;
				max-width: none;
				grid-template-columns: 1fr 1fr;
				column-gap: calc(2 * var(--pli));
				margin-top: var(--hs-e6);
				padding-top: 0;
			}
		}
	}
</style>
