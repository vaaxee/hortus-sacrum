<script lang="ts">
	/**
	 * Carte de communion (docs/conception/CARTE_COMMUNION_2026-12-24.md) : un triptyque plein écran. Fermé, une image
	 * ancienne sur deux vantaux ; touché, il s'ouvre et les motifs du jour paraissent l'un après l'autre. Recto : motifs, et
	 * deux volets (fins, mes intentions). Verso : la prière du jour, et deux volets (indulgences, conditions).
	 * Même carte pour la communion spirituelle, avec d'autres vantaux et d'autres formules. Sans mouvement si l'appareil le
	 * demande (prefers-reduced-motion).
	 */
	import { onMount } from 'svelte';
	import type { Jour } from '../calendrier.ts';
	import {
		chargerCommunion,
		corpsDeLaPriere,
		finPrincipale,
		finsDuJour,
		majuscule,
		motifsDuJour,
		passageDuMotif,
		plenieresDuJour,
		prieresDuJour,
		type DonneesCommunion,
		type GenreDeCarte,
		type PriereDeCarte
	} from '../communion.ts';
	import { db } from '../db.ts';
	import { cadrage, credit, fichier, oeuvreDeLaCarte, RETABLES, srcset, type DonneesIllustrations } from '../illustrations.ts';
	import { lecturePliee } from '../langues.ts';
	import { chargerRecueil } from '../meditations.ts';
	import { chargerCycles } from '../programme/dimensions.ts';
	import type { Cycles, Journee, Programme, Vocabulaire } from '../programme/types.ts';
	import type { FetePerso, Pratique, Texte } from '../types.ts';
	import { vivantSelon } from '../vivant.svelte.ts';
	import Illustration from './Illustration.svelte';
	import Ornement from './Ornement.svelte';

	let {
		genre,
		jour,
		jr,
		programme,
		pratiques,
		textes,
		vocabulaire,
		illustrations = null,
		partielles = '',
		fermer
	}: {
		genre: GenreDeCarte;
		jour: Jour;
		jr: Journee | null;
		programme: Programme | null;
		pratiques: Pratique[];
		textes: ReadonlyMap<string, Texte>;
		vocabulaire: Vocabulaire | null;
		illustrations?: DonneesIllustrations | null;
		/** Total des indulgences partielles du jour, en clair. */
		partielles?: string;
		fermer: () => void;
	} = $props();

	const spirituelle = $derived(genre === 'spirituelle');
	const nom = $derived(spirituelle ? 'Communion spirituelle' : 'Communion');
	// l'œuvre de la fête ou du temps ; les jours du Saint-Sacrement, le retable de la carte elle-même
	const oeuvre = $derived(illustrations && oeuvreDeLaCarte(illustrations, genre, jour));
	const retable = $derived(
		spirituelle
			? { ...RETABLES.spirituelle, credit: 'Tullio Lombardo, tabernacle aux anges, v. 1480-1500 (Cleveland)' }
			: { ...RETABLES.communion, credit: 'Rubens, L’Adoration de l’Eucharistie, v. 1626 (Art Institute of Chicago)' }
	);

	let donnees = $state.raw<DonneesCommunion | null>(null);
	let cycles = $state.raw<Cycles | null>(null);
	chargerCommunion().then((d) => (donnees = d));
	chargerCycles().then((c) => (cycles = c));
	const fetes = vivantSelon(() => () => db.fetes.toArray(), [] as FetePerso[]);
	const motifs = $derived(motifsDuJour({ jour, jr, programme, pratiques, cycles, fetes: fetes.v }));

	// ---- prière du jour : la première dont le texte est là
	let priere = $state.raw<{ p: PriereDeCarte; corps: string } | null>(null);
	$effect(() => {
		const d = donnees;
		if (!d) return;
		const candidates = prieresDuJour(d[genre], jour);
		const lus = textes;
		let annule = false;
		(async () => {
			for (const p of candidates) {
				const hote = p.texte ? lus.get(p.texte)?.corps : (await chargerRecueil(p.recueil!))?.entrees.find((e) => e.cle === p.cle)?.corps;
				const corps = corpsDeLaPriere(p, hote);
				if (!corps) continue;
				if (!annule) priere = { p, corps };
				return;
			}
		})();
		return () => (annule = true);
	});

	// ---- fins : le motif du jour de chacune ; celles que demande le jour (contexte dévotionnel) sont marquées
	const fins = $derived(
		donnees && vocabulaire
			? finsDuJour(donnees, vocabulaire.fins_principales, jour).map((f) => ({
					...f,
					nom: majuscule(vocabulaire.dimensions.fin.valeurs[f.fin] ?? f.fin),
					passage: passageDuMotif(f.motif, textes.get(f.motif.texte)?.corps),
					titre: textes.get(f.motif.texte)?.titre,
					de: jr?.contexte.sources.find((s) => s.dimension === 'fin' && s.valeur === f.fin)?.de
				}))
			: []
	);
	const principale = $derived(
		fins.length ? finPrincipale(fins, new Set(fins.filter((f) => f.de).map((f) => f.fin)), jour.date) : undefined
	);
	/** Fin touchée par l'utilisateur ('' : tout est replié) ; sinon, la principale est ouverte. */
	let touchee = $state<string>();
	const depliee = $derived(touchee ?? principale);

	const plenieres = $derived(
		donnees
			? plenieresDuJour(
					spirituelle
						? [donnees.indulgence_spirituelle]
						: [
								...new Set([
									...(jr?.textes.keys() ?? []),
									...pratiques.filter((p) => jr?.lignes.some((l) => l.id === p.id)).flatMap((p) => p.textes)
								])
							],
					textes
				)
			: []
	);

	// ---- intentions de l'utilisateur, gardées sur l'appareil (table meta : comprises dans l'export)
	const CLE = 'communion-intentions';
	const miennes = vivantSelon(() => () => db.meta.get(CLE).then((m) => (m?.valeur as string[] | undefined) ?? []), [] as string[]);
	let nouvelle = $state('');
	async function ecrire(changer: (l: string[]) => string[]) {
		await db.transaction('rw', db.meta, async () => {
			const l = ((await db.meta.get(CLE))?.valeur as string[] | undefined) ?? [];
			await db.meta.put({ cle: CLE, valeur: changer(l) });
		});
	}
	async function ajouter(ev: SubmitEvent) {
		ev.preventDefault();
		const t = nouvelle.trim();
		if (!t) return;
		nouvelle = '';
		await ecrire((l) => (l.includes(t) ? l : [...l, t]));
	}

	// ---- mouvement : fermé → ouvert, recto ↔ verso ; un volet à la fois, sauf sur grand écran où ils sont côte à côte
	let ouvert = $state(false);
	let verso = $state(false);
	type Cote = 'gauche' | 'droite';
	let volets = $state<Record<Cote, boolean>>({ gauche: false, droite: false });
	let dialogue: HTMLDialogElement;
	const retour: Partial<Record<Cote, HTMLElement>> = {};
	onMount(() => {
		dialogue.showModal();
	});
	const auSuivant = (choix: string) =>
		requestAnimationFrame(() => dialogue?.querySelector<HTMLElement>(choix)?.focus({ preventScroll: true }));
	function ouvrir() {
		ouvert = true;
		auSuivant('.recto .centre');
	}
	function tourner() {
		volets = { gauche: false, droite: false };
		verso = !verso;
		auSuivant(verso ? '.dos .centre' : '.recto .centre');
	}
	/** Du volet des fins à la prière de l'une d'elles, au verso. */
	function versLaFin(fin: string) {
		touchee = fin;
		volets = { gauche: false, droite: false };
		verso = true;
		requestAnimationFrame(() => {
			const b = dialogue?.querySelector<HTMLElement>(`#fin-${fin}`);
			b?.focus({ preventScroll: true });
			// seul le centre défile : scrollIntoView ferait aussi remonter la carte
			const centre = b?.closest('.centre');
			if (b && centre) centre.scrollTop += b.getBoundingClientRect().top - centre.getBoundingClientRect().top - 12;
		});
	}
	function deplier(cote: Cote, ev: MouseEvent) {
		if (volets[cote]) return replier(cote);
		retour[cote] = ev.currentTarget as HTMLElement;
		const large = matchMedia('(min-width: 1240px)').matches;
		volets = large ? { ...volets, [cote]: true } : { gauche: cote === 'gauche', droite: cote === 'droite' };
		auSuivant(`${verso ? '.dos' : '.recto'} .volet.${cote}`);
	}
	function replier(cote: Cote) {
		volets[cote] = false;
		requestAnimationFrame(() => retour[cote]?.focus({ preventScroll: true }));
	}
	/**
	 * La carte se referme : les vantaux se rejoignent (600 ms), puis elle s'efface ; encore fermée, ou retournée, elle
	 * s'efface seulement. Transition de sortie : elle vaut aussi pour le bouton retour du téléphone.
	 */
	function refermer(node: HTMLElement) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return { duration: 0 };
		const portes = ouvert && !verso;
		// le composant ne se met plus à jour pendant sa sortie : la classe s'ôte à la main
		if (portes) {
			node.classList.add('se-ferme');
			node.classList.remove('ouvert');
		}
		return { delay: portes ? 520 : 0, duration: 200, css: (t: number) => `opacity: ${t}` };
	}
	/** Échap : replie d'abord le volet, puis ferme la carte. */
	function annuler(ev: Event) {
		ev.preventDefault();
		if (volets.droite) replier('droite');
		else if (volets.gauche) replier('gauche');
		else fermer();
	}
</script>

{#snippet aile(cote: Cote, face: 'recto' | 'verso', titre: string, contenu: import('svelte').Snippet)}
	{@const deplie = volets[cote] && verso === (face === 'verso')}
	<section class="volet {cote}" class:deplie inert={!deplie} aria-label={titre} tabindex="-1">
		<div class="fond">
			<h3 class="titre-volet">{titre}</h3>
			<div class="ornement" aria-hidden="true"><Ornement nom="fleuron" /></div>
			{@render contenu()}
		</div>
		<p class="pied"><button class="discret" onclick={() => replier(cote)}>Replier</button></p>
	</section>
{/snippet}

{#snippet lesFins()}
	{#if donnees}
		<ul class="fins">
			{#each fins as f (f.fin)}
				<li class:du-jour={f.de}>
					<strong>{f.nom}</strong>
					{#if f.de}<span class="de">{f.de}</span>{/if}
					<button class="brut vers" onclick={() => versLaFin(f.fin)}>
						{f.motif.libelle}{#if f.deQui}<span class="de-qui">{f.deQui}</span>{/if}
					</button>
					<em>«&nbsp;{f.motif.phrase}&nbsp;»</em>
				</li>
			{/each}
		</ul>
		<p class="exergue">{donnees.exergue.phrase}</p>
		<p class="source imprime">Saint Alphonse de Liguori, Prières avant la communion.</p>
	{/if}
{/snippet}

{#snippet mesIntentions()}
	{#if miennes.v.length}
		<ul class="miennes">
			{#each miennes.v as t (t)}
				<li>
					<span>{t}</span>
					<button class="icone" aria-label="Retirer : {t}" onclick={() => ecrire((l) => l.filter((x) => x !== t))}>×</button>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="aide">Écrivez ici ceux et ce que vous voulez porter à la communion. La liste reste d’un jour à l’autre.</p>
	{/if}
	<form onsubmit={ajouter}>
		<input type="text" bind:value={nouvelle} aria-label="Nouvelle intention" placeholder="Pour…" maxlength="200" />
		<button type="submit" disabled={!nouvelle.trim()}>Ajouter</button>
	</form>
	{#if donnees}
		<p class="exergue">«&nbsp;… {donnees.intentions.phrase}…&nbsp;»</p>
		<p class="source imprime">Petit bréviaire du Sacré-Cœur, exercice pour la sainte messe.</p>
	{/if}
{/snippet}

{#snippet lesIndulgences()}
	{#if spirituelle && donnees}
		<p>{textes.get(donnees.indulgence_spirituelle)?.indulgence}</p>
	{:else}
		{#if partielles}<p>Partielles, pour les prières du jour entier : <strong>{partielles}</strong>.</p>{/if}
		{#if plenieres.length}
			<p>Plénières attachées aux prières du jour ; la communion est l’une de leurs conditions :</p>
			<ul class="plenieres">
				{#each plenieres as p (p.id)}
					<li>
						<a href="/prieres/{encodeURIComponent(p.id)}">{p.titre}</a>
						<span class="mention">{p.mention}</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p>Aucune indulgence plénière de l’Enchiridion de 1952 n’est attachée aux prières de ce jour.</p>
		{/if}
	{/if}
{/snippet}

{#snippet lesConditions()}
	{#if donnees}
		<p>{donnees.conditions.etat}</p>
		<p class="sous-titre">Conditions ordinaires de la plénière</p>
		<ol class="conditions">
			{#each donnees.conditions.ordinaires as c (c)}<li>{c} ;</li>{/each}
		</ol>
		<p class="source imprime">{donnees.conditions.source}.</p>
	{/if}
{/snippet}

<dialog
	bind:this={dialogue}
	class="carte-communion {genre}"
	class:ouvert
	aria-label="Carte de {nom.toLowerCase()}"
	oncancel={annuler}
	out:refermer|global
>
	<div class="scene">
		<header>
			<p class="nom">{nom}</p>
			<button class="discret" onclick={fermer}>Fermer</button>
		</header>

		<div class="cadre" class:verso>
			<div class="carte">
				<!-- recto : pourquoi je communie aujourd'hui -->
				<div class="face recto" inert={!ouvert || verso}>
					<div class="centre" tabindex="-1" role="group" aria-label="Motifs du jour">
						{#if oeuvre}
							<div class="petite"><Illustration {oeuvre} legende={false} taille="8.5rem" /></div>
						{:else}
							<div class="retable {retable.base}" aria-hidden="true">
								<img src={retable.image} alt="" />
							</div>
						{/if}
						<h2>Motifs de cette communion</h2>
						<ul class="motifs">
							{#each motifs as m, i (m.genre + m.texte)}
								<li style="--i: {i}">
									<span class="genre pc">{m.genre}{m.detail ? ` · ${m.detail}` : ''}</span>
									<span class="motif">{m.texte}</span>
								</li>
							{/each}
							{#each miennes.v as t, i (t)}
								<li style="--i: {motifs.length + i}">
									<span class="genre pc">Mon intention</span>
									<span class="motif">{t}</span>
								</li>
							{/each}
						</ul>
					</div>
					<div class="gestes">
						<button aria-expanded={volets.gauche && !verso} onclick={(ev) => deplier('gauche', ev)}>Les fins</button>
						<button class="principal" onclick={tourner}>Prière</button>
						<button aria-expanded={volets.droite && !verso} onclick={(ev) => deplier('droite', ev)}>Mes intentions</button>
					</div>
					{@render aile('gauche', 'recto', 'Les fins de la communion', lesFins)}
					{@render aile('droite', 'recto', 'Mes intentions', mesIntentions)}
				</div>

				<!-- verso : ce que je dis -->
				<div class="face dos" inert={!ouvert || !verso}>
					<div class="centre" tabindex="-1" role="group" aria-label="Prière du jour">
						<div class="ornement haut" aria-hidden="true"><Ornement nom="croix-pattee" taille={22} /></div>
						{#if priere}
							<h2>{priere.p.titre}</h2>
							<p class="auteur pc">{priere.p.auteur}</p>
							<div class="lecture priere">{@html lecturePliee(priere.corps, 'communion')}</div>
							<p class="a-ces">
								<span class="pc rub">Aux intentions du jour</span>
								{[...motifs.map((m) => m.texte), ...miennes.v].join(' ; ')}.
							</p>
							{#if priere.p.texte}
								<p class="source"><a href="/prieres/{encodeURIComponent(priere.p.texte)}">Le texte entier et sa source</a></p>
							{/if}
							{#if fins.length}
								<h3 class="titre-fins">Selon les fins du jour</h3>
								<div class="passages">
									{#each fins as f (f.fin)}
										{@const ouverte = depliee === f.fin}
										<button
											class="brut pli"
											id="fin-{f.fin}"
											aria-expanded={ouverte}
											aria-controls="passage-{f.fin}"
											onclick={() => (touchee = ouverte ? '' : f.fin)}
										>
											<span class="genre pc">{f.nom}</span>
											<span class="motif"
												>{f.motif.libelle}{#if f.deQui}<span class="de-qui">{f.deQui}</span>{/if}</span
											>
										</button>
										<div id="passage-{f.fin}" class="passage" hidden={!ouverte}>
											<div class="lecture priere">{@html lecturePliee(f.passage ?? f.motif.phrase, 'communion')}</div>
											<p class="source">
												<a href="/prieres/{encodeURIComponent(f.motif.texte)}">{f.titre ?? 'Le texte entier et sa source'}</a>
											</p>
										</div>
									{/each}
								</div>
							{/if}
						{:else}
							<p class="aide">La prière se prépare…</p>
						{/if}
					</div>
					<div class="gestes">
						<button aria-expanded={volets.gauche && verso} onclick={(ev) => deplier('gauche', ev)}>Indulgences</button>
						<button class="principal" onclick={tourner}>Motifs</button>
						<button aria-expanded={volets.droite && verso} onclick={(ev) => deplier('droite', ev)}>Conditions</button>
					</div>
					{@render aile('gauche', 'verso', 'Indulgences', lesIndulgences)}
					{@render aile('droite', 'verso', 'Conditions', lesConditions)}
				</div>
			</div>

			<!-- les deux vantaux de l'image, devant la carte fermée -->
			<div class="vantaux" aria-hidden="true">
				{#each ['gauche', 'droite'] as cote (cote)}
					<div class="vantail {cote}">
						{#if oeuvre}
							<!-- la même image, dont chaque vantail montre une moitié -->
							<div class="moitie">
								<img
									src={fichier(oeuvre)}
									srcset={srcset(oeuvre)}
									sizes="(orientation: portrait) 100vw, 40rem"
									alt=""
									style:object-position={cadrage(oeuvre)}
									style:background="{oeuvre.detourage ? 'var(--hs-fond)' : oeuvre.fond} url({fichier(oeuvre)}) {cadrage(oeuvre)} / cover"
								/>
							</div>
						{:else}
							<img src="/communion/{retable.base}-{cote}.jpg" alt="" />
						{/if}
					</div>
				{/each}
			</div>
			{#if !ouvert}
				<button class="brut ouvrir" onclick={ouvrir} aria-label="Ouvrir la carte">
					<span class="sceau">
						<Ornement nom="chrisme" taille={34} />
						<span class="pc">Ouvrir</span>
					</span>
				</button>
			{/if}
		</div>
		<p class="credit">{oeuvre ? `${oeuvre.titre}, ${credit(oeuvre)} (${oeuvre.musee})` : retable.credit}</p>
	</div>
</dialog>

<style>
	.carte-communion {
		--ouverture: 1500ms;
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		overflow: hidden;
		color: var(--hs-encre);
		background: radial-gradient(ellipse at 50% 38%, color-mix(in srgb, var(--hs-or) 14%, var(--hs-fond)), var(--hs-fond) 68%);
		font-size: var(--hs-t1);
	}
	.carte-communion[open] {
		animation: paraitre 500ms var(--hs-courbe);
	}
	.carte-communion::backdrop {
		background: var(--hs-fond);
	}
	@keyframes paraitre {
		from {
			opacity: 0;
		}
	}
	.scene {
		height: 100%;
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		justify-items: center;
		gap: var(--hs-e2);
		padding: calc(var(--hs-e2) + env(safe-area-inset-top)) var(--hs-e4) calc(var(--hs-e2) + env(safe-area-inset-bottom));
	}
	header {
		width: min(100%, 27rem);
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.nom {
		margin: 0;
		font-family: var(--hs-titre);
		font-size: var(--hs-t2);
		font-style: italic;
	}
	header button,
	.pied button {
		box-shadow: none !important;
	}
	.credit {
		margin: 0;
		text-wrap: balance;
		font-size: 0.8125rem;
		line-height: 1.3;
		text-align: center;
		color: var(--hs-encre-douce);
	}

	/* ---- la carte et ses deux faces ---- */
	.cadre {
		position: relative;
		align-self: center;
		width: min(100%, 27rem);
		height: min(100%, 46rem);
		perspective: 1600px;
	}
	.carte {
		position: absolute;
		inset: 0;
		transform-style: preserve-3d;
		transition: transform 900ms var(--hs-courbe);
	}
	.cadre.verso .carte {
		transform: rotateY(180deg);
	}
	.face {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		background: var(--hs-surface-douce);
		border: 1px solid var(--hs-or);
		box-shadow:
			inset 0 0 0 4px var(--hs-surface-douce),
			inset 0 0 0 5px var(--hs-or-trait);
	}
	.face.dos {
		transform: rotateY(180deg);
	}
	.centre {
		display: grid;
		align-content: safe center;
		overflow-y: auto;
		overscroll-behavior: contain;
		margin: 6px 6px 0;
		padding: var(--hs-e4) var(--hs-e4) var(--hs-e5);
		text-align: center;
		outline: none;
		scrollbar-width: thin;
		scrollbar-color: var(--hs-or-trait) transparent;
	}
	.centre h2 {
		font-size: var(--hs-t2);
	}
	.gestes {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		gap: var(--hs-e2);
		margin: 0 6px 6px;
		padding: var(--hs-e3) var(--hs-e3) var(--hs-e3);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.gestes button {
		min-width: 0;
		padding-inline: var(--hs-e2);
	}
	.gestes button.principal {
		padding-inline: var(--hs-e4);
	}
	/* téléphone étroit : « Indulgences », « Conditions » tiennent dans leur cadre */
	@media (max-width: 419px) {
		.gestes {
			gap: 6px;
			padding-inline: 6px;
		}
		.gestes button {
			padding-inline: var(--hs-e1);
			font-size: clamp(0.9375rem, 4.1vw, 1.0625rem);
			letter-spacing: 0.03em;
		}
		.gestes button.principal {
			padding-inline: var(--hs-e3);
		}
	}
	@media (max-width: 349px) {
		.gestes button {
			letter-spacing: 0.02em;
		}
	}

	/* ---- recto : l'image du retable et les motifs, l'un après l'autre ---- */
	.retable {
		margin: 0 auto var(--hs-e4);
		overflow: hidden;
		border: 1px solid var(--hs-or);
		line-height: 0;
	}
	.retable img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.retable.rubens {
		width: 9.5rem;
		height: 7rem;
		border-radius: 50% 50% 0 0 / 60% 60% 0 0;
	}
	.retable.lombardo {
		width: min(100%, 19rem);
	}
	.motifs {
		list-style: none;
		margin: var(--hs-e4) 0 0;
		padding: 0;
		display: grid;
		gap: var(--hs-e3);
	}
	.motifs li {
		display: grid;
		gap: 0;
		opacity: 0;
	}
	.ouvert .motifs li {
		animation: monter 700ms var(--hs-courbe) forwards;
		animation-delay: calc(var(--ouverture) * 0.6 + var(--i) * 260ms);
	}
	@keyframes monter {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.genre {
		color: var(--hs-or-texte);
		font-size: 1rem;
		line-height: 1.2;
	}
	.motif {
		font-size: 1.1875rem;
		line-height: 1.3;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}

	/* ---- verso : la prière ---- */
	.ornement.haut {
		color: var(--hs-rubrique);
		line-height: 0;
		margin-bottom: var(--hs-e2);
	}
	.auteur {
		margin: 2px 0 var(--hs-e4);
		color: var(--hs-encre-douce);
	}
	.priere {
		text-align: left;
	}
	.a-ces {
		margin: var(--hs-e4) 0 0;
		padding-top: var(--hs-e3);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
		font-style: italic;
		font-size: 1rem;
		line-height: 1.45;
		overflow-wrap: anywhere;
	}
	.a-ces .pc {
		display: block;
		font-style: normal;
		font-size: 1.0625rem;
	}
	.source {
		margin: var(--hs-e2) 0 0;
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}

	.titre-fins {
		margin: var(--hs-e5) 0 0;
		padding-top: var(--hs-e4);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
		font-size: 1.25rem;
	}
	.passages {
		margin-top: var(--hs-e2);
	}
	.pli {
		display: grid;
		width: 100%;
		min-height: 44px;
		padding: var(--hs-e2) 0;
		justify-items: center;
		text-align: center;
		cursor: pointer;
		background: none;
		border: 0;
	}
	.pli[aria-expanded='true'] .motif {
		color: var(--hs-rubrique);
	}
	.pli[aria-expanded='false'] .motif,
	.vers {
		text-decoration: underline;
		text-decoration-color: var(--hs-or);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
	}
	.passage {
		padding-bottom: var(--hs-e4);
	}
	.passage .source {
		text-align: center;
	}
	.de-qui {
		display: block;
		font-size: 1rem;
		font-style: italic;
		color: var(--hs-encre-douce);
	}

	/* ---- les volets : pliés sur la tranche, ils se rabattent sur le centre (téléphone) ou s'ouvrent à côté (grand écran) ---- */
	.volet {
		position: absolute;
		inset: 0;
		z-index: 2;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		background: var(--hs-surface);
		border: 1px solid var(--hs-or);
		visibility: hidden;
		outline: none;
		transition:
			transform 700ms var(--hs-courbe),
			visibility 0s 700ms;
	}
	.volet.gauche {
		transform-origin: left center;
		transform: perspective(1400px) rotateY(-96deg);
	}
	.volet.droite {
		transform-origin: right center;
		transform: perspective(1400px) rotateY(96deg);
	}
	.volet.deplie {
		transform: perspective(1400px) rotateY(0deg);
		visibility: visible;
		transition:
			transform 700ms var(--hs-courbe),
			visibility 0s;
	}
	.fond {
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: var(--hs-e5) var(--hs-e5) var(--hs-e4);
		font-size: 1.0625rem;
		line-height: 1.45;
		scrollbar-width: thin;
		scrollbar-color: var(--hs-or-trait) transparent;
	}
	.fond p {
		margin: 0 0 var(--hs-e3);
	}
	.titre-volet {
		text-align: center;
		color: var(--hs-rubrique);
		font-size: 1.25rem;
	}
	.ornement {
		color: var(--hs-or);
		margin-bottom: var(--hs-e3);
	}
	.pied {
		margin: 0;
		padding: var(--hs-e2);
		text-align: center;
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.fond ul,
	.fond ol {
		margin: 0 0 var(--hs-e4);
		padding: 0;
		list-style: none;
		display: grid;
		gap: var(--hs-e3);
	}
	.fond ol {
		padding-left: 1.6em;
		list-style: lower-roman;
		gap: var(--hs-e2);
	}
	.fins li {
		display: grid;
	}
	.fins strong {
		font-weight: 500;
	}
	.fins strong::first-letter {
		text-transform: uppercase;
	}
	.vers {
		background: none;
		border: 0;
		min-height: 44px;
		padding: 0;
		text-align: left;
		cursor: pointer;
		color: var(--hs-encre);
		font-size: 1.125rem;
		line-height: 1.3;
	}
	.fins em {
		font-size: 1rem;
		color: var(--hs-encre-douce);
	}
	.fins .du-jour strong {
		color: var(--hs-rubrique);
	}
	.fins .du-jour strong::before {
		content: '✠ ';
	}
	.fins .de {
		font-size: 0.9375rem;
		color: var(--hs-or-texte);
	}
	.exergue {
		padding-top: var(--hs-e3);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
		font-style: italic;
	}
	.fond .exergue {
		margin-bottom: 0;
	}
	.fond .source {
		margin: 2px 0 var(--hs-e4);
	}
	.miennes li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--hs-e2);
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.miennes span {
		overflow-wrap: anywhere;
	}
	.miennes button {
		flex: none;
		font-size: 1.5rem;
	}
	form {
		display: flex;
		gap: var(--hs-e2);
		margin-bottom: var(--hs-e5);
	}
	form input {
		flex: 1;
		min-width: 0;
		min-height: 44px;
	}
	.mention {
		display: block;
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
	.sous-titre {
		font-style: italic;
		color: var(--hs-rubrique);
	}
	@media (min-width: 1240px) {
		.volet.gauche {
			inset: 0 100% 0 -20.5rem;
			transform-origin: right center;
			transform: perspective(1400px) rotateY(96deg);
		}
		.volet.droite {
			inset: 0 -20.5rem 0 100%;
			transform-origin: left center;
			transform: perspective(1400px) rotateY(-96deg);
		}
		.volet.deplie {
			transform: perspective(1400px) rotateY(0deg);
		}
	}

	/* ---- les vantaux ---- */
	.vantaux {
		position: absolute;
		inset: 0;
		z-index: 3;
		pointer-events: none;
		perspective: 1400px;
		transition: visibility 0s var(--ouverture);
	}
	.ouvert .vantaux {
		visibility: hidden;
	}
	.vantail {
		position: absolute;
		inset-block: 0;
		width: 50%;
		border: 1px solid var(--hs-or);
		background: #2b2118;
		box-shadow: 0 10px 30px rgb(0 0 0 / 0.28);
		transition:
			transform var(--ouverture) cubic-bezier(0.45, 0.05, 0.25, 1),
			opacity 500ms linear calc(var(--ouverture) - 500ms);
	}
	.vantail img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.moitie {
		position: relative;
		height: 100%;
		overflow: hidden;
		isolation: isolate;
	}
	.moitie img {
		position: absolute;
		inset-block: 0;
		left: 0;
		width: 200%;
		max-width: none;
	}
	.droite .moitie img {
		left: -100%;
	}
	.petite {
		margin-bottom: var(--hs-e4);
	}
	.vantail.gauche {
		left: 0;
		transform-origin: left center;
	}
	.vantail.droite {
		right: 0;
		transform-origin: right center;
	}
	.ouvert .vantail {
		opacity: 0;
	}
	.ouvert .vantail.gauche {
		transform: rotateY(-112deg);
	}
	.ouvert .vantail.droite {
		transform: rotateY(112deg);
	}
	/* les vantaux reviennent plus vite qu'ils ne s'ouvrent ; le sceau ne reparaît pas */
	:global(.carte-communion.se-ferme) {
		--ouverture: 600ms;
	}
	:global(.se-ferme) .vantaux {
		transition: none;
	}
	:global(.se-ferme) .vantail {
		transition:
			transform var(--ouverture) var(--hs-courbe),
			opacity 200ms linear;
	}
	:global(.se-ferme) .ouvrir {
		display: none;
	}
	.ouvrir {
		position: absolute;
		inset: 0;
		z-index: 4;
		width: 100%;
		display: grid;
		place-items: center;
		background: none;
		border: 0;
		cursor: pointer;
	}
	.sceau {
		display: grid;
		place-items: center;
		width: 6.25rem;
		aspect-ratio: 1;
		align-content: center;
		border-radius: 50%;
		color: var(--hs-arche-accent);
		background: var(--hs-arche-fond);
		border: 1px solid var(--hs-or);
		box-shadow:
			inset 0 0 0 3px var(--hs-arche-fond),
			inset 0 0 0 4px var(--hs-arche-filet),
			0 6px 18px rgb(0 0 0 / 0.35);
		transition: transform var(--hs-duree-vive) var(--hs-courbe);
	}
	.ouvrir:hover .sceau {
		transform: scale(1.04);
	}

	@media (prefers-reduced-motion: reduce) {
		.carte-communion,
		.carte-communion * {
			animation: none !important;
			transition: none !important;
		}
		.motifs li {
			opacity: 1;
		}
	}
</style>
