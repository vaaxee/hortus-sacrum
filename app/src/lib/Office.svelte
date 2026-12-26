<script lang="ts">
	import { untrack } from 'svelte';
	import { db } from './db.ts';
	import Case from './design/Case.svelte';
	import Illustration from './design/Illustration.svelte';
	import { credit } from './illustrations.ts';
	import { decouper, NOMS_DES_PARTIES, type Enluminure, type Partie } from './office/enluminures.ts';
	import { rendre } from './markup.ts';
	import { cocheDeLHeure, heureCourante, type Heure } from './programme/heures.ts';
	import { extraire } from './programme/texte.ts';
	import { choixGarde, garderChoix } from './reprise.ts';

	/**
	 * Un office à plusieurs heures (Petit bréviaire du Sacré-Cœur ; plus tard le Bréviaire romain et l'Officium parvum) :
	 * une rangée de boutons, une heure à la fois, l'heure courante choisie à l'ouverture. Chaque heure se coche à part
	 * (coche « <ligne>:<heure> ») ; l'office est lu quand toutes ses heures canoniales le sont.
	 */
	let {
		corps,
		heures,
		ligne,
		date,
		coches,
		maintenant,
		rendu = rendre,
		langue,
		enluminures,
		heureVue = $bindable()
	}: {
		corps: string;
		heures: Heure[];
		/** Identifiant de la lecture ou de la ligne (« lec:office »). */
		ligne: string;
		date: string;
		/** Coches du jour, par identifiant. */
		coches: Record<string, number>;
		maintenant?: Date;
		/** Rendu HTML d'une heure (par défaut le balisage léger ; le Bréviaire romain y met le français de Fillion en regard). */
		rendu?: (texte: string) => string;
		/** Langue de l'office entier (« la »), pour la lecture à voix haute et la coupure des mots. */
		langue?: string;
		/** Heure → ses œuvres : celle qui l'ouvre, et une par partie (hymne, psaumes…) ; sans elles, le texte seul (dans une pratique). */
		enluminures?: Record<string, Enluminure> | null;
		/** L'heure affichée, pour la page qui montre son œuvre. */
		heureVue?: string;
	} = $props();

	// après un rechargement (mise à jour de l'app), l'heure qu'on lisait
	const cleGardee = $derived(`heure:${ligne}:${date}`);
	let choisie = $state(untrack(() => choixGarde(cleGardee)));
	let jourChoisi = untrack(() => date);
	// un autre jour (l'app restée ouverte la nuit) : l'heure courante, et non plus celle choisie la veille
	const instant = $derived.by(() => {
		void date;
		return maintenant ?? new Date();
	});
	$effect(() => {
		if (date === jourChoisi) return;
		jourChoisi = date;
		choisie = undefined;
	});
	const heure = $derived(heures.find((h) => h.cle === choisie) ?? heureCourante(heures, instant) ?? heures[0]);
	$effect(() => {
		if (heure) garderChoix(cleGardee, heure.cle);
		heureVue = heure?.cle;
	});
	const dite = (h: Heure) => (coches[cocheDeLHeure(ligne, h.cle)] ?? 0) > 0;
	async function basculer(h: Heure) {
		const id = cocheDeLHeure(ligne, h.cle);
		if (dite(h)) await db.coches.where('[date+elementId]').equals([date, id]).delete();
		else await db.coches.add({ date, elementId: id, rang: 0, horodatage: new Date().toISOString() });
	}
	const enluminure = $derived(heure ? enluminures?.[heure.cle] : undefined);
	const texte = $derived(heure ? (extraire(corps, heure.extrait) ?? '') : '');
	const morceaux = $derived(enluminure ? decouper(texte) : [{ texte }]);
	const oeuvreDe = (p?: Partie) => (p && enluminure?.parties[p]) || null;
	const creditees = $derived(morceaux.flatMap((m) => (oeuvreDe(m.partie) ? [{ partie: m.partie!, o: oeuvreDe(m.partie)! }] : [])));
	/** À droite, à gauche, tour à tour ; le cantique de l'Évangile tient le milieu. */
	const cote = (i: number) => {
		const avant = morceaux.slice(0, i).filter((m) => m.partie && m.partie !== 'cantique').length;
		return morceaux[i].partie === 'cantique' ? 'milieu' : avant % 2 ? 'gauche' : 'droite';
	};
	const canoniales = $derived(heures.filter((h) => h.canoniale));
	const faites = $derived(canoniales.filter(dite).length);
</script>

<div class="office">
	<div class="heures" role="tablist" aria-label="Heures de l’office">
		{#each heures as h (h.cle)}
			<button
				class="heure brut"
				class:dite={dite(h)}
				class:annexe={!h.canoniale}
				role="tab"
				aria-selected={heure?.cle === h.cle}
				onclick={() => (choisie = h.cle)}
				>{h.nom}{#if dite(h)}<span class="signe" aria-label="dite"> ✓</span>{/if}</button
			>
		{/each}
	</div>
	<p class="avancement interface">{faites} / {canoniales.length} heures dites</p>

	{#if heure}
		<div class="texte-heure" role="tabpanel" aria-label={heure.titre}>
			{#if enluminure?.ouverture}
				<div class="ouvre pyle"><Illustration oeuvre={enluminure.ouverture} taille="100%" grande /></div>
			{/if}
			<div class="lecture" class:enluminee={!!enluminure} lang={langue}>
				{#each morceaux as m, i (`${heure.cle}:${i}`)}
					{#if oeuvreDe(m.partie)}
						<div class="rupture"></div>
						<div class="miniature {m.partie} {cote(i)}" lang="fr">
							<Illustration oeuvre={oeuvreDe(m.partie)} taille="100%" legende={false} enluminure />
						</div>
					{/if}
					{@html rendu(m.texte)}
				{/each}
			</div>
			{#if creditees.length}
				<div class="colophon">
					<p class="etiquette">Enluminures de cette heure</p>
					<ul>
						{#each creditees as c (c.partie)}
							<li>
								{NOMS_DES_PARTIES[c.partie]} :
								<a href={c.o.page} target="_blank" rel="noopener"><em>{c.o.titre}</em>, {credit(c.o)}</a>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
			<div class="dire">
				<Case libelle="{heure.nom} : dite" bind:cochee={() => dite(heure), () => basculer(heure)} />
				<span>{dite(heure) ? `${heure.nom} : dite` : `Marquer ${heure.nom.toLowerCase()} comme dite`}</span>
			</div>
		</div>
	{/if}
</div>

<style>
	.heures {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: var(--hs-e3) 0 var(--hs-e2);
	}
	.heures .heure {
		flex: none;
		min-height: 36px;
		padding: 4px 12px;
		border: var(--hs-cheveu) solid var(--hs-filet);
		border-radius: 999px;
		background: none;
		color: var(--hs-encre-douce);
		font-family: var(--hs-interface);
		font-size: 0.875rem;
		line-height: 1.2;
		cursor: pointer;
	}
	.heures .heure.annexe {
		font-style: italic;
	}
	.heures .heure.dite {
		color: var(--hs-vert);
		border-color: color-mix(in srgb, var(--hs-vert) 50%, var(--hs-filet));
	}
	.heures .heure[aria-selected='true'] {
		color: var(--hs-encre);
		border-color: var(--hs-or-trait);
		background: color-mix(in srgb, var(--hs-or) 18%, var(--hs-fond));
		font-weight: 600;
	}
	.avancement {
		margin: 0 0 var(--hs-e4);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
	}
	/* psaumes du Bréviaire romain : latin, et le français de Fillion en regard (même disposition que les prières bilingues) */
	.lecture :global(.psaume) {
		margin-bottom: var(--hs-ligne);
	}
	.lecture :global(.strophe) {
		display: grid;
		gap: var(--hs-e1);
		margin-bottom: var(--hs-e2);
	}
	.lecture :global(.strophe p) {
		margin: 0;
		text-align: left;
		hyphens: manual;
	}
	/* le latin est le texte de l'office : même allure que le reste de l'heure (pas l'italique du latin « en regard ») */
	.lecture:lang(la),
	.lecture :global(.strophe .la) {
		font-style: normal;
	}
	.lecture :global(.strophe .fr),
	.lecture :global(.fr-bloc) {
		color: var(--hs-encre-douce);
		padding-left: var(--hs-e4);
		border-left: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.lecture :global(.fr-bloc) {
		margin-bottom: var(--hs-ligne);
	}
	.lecture :global(.fr-bloc p) {
		text-align: left;
	}
	@media (min-width: 900px) {
		.lecture :global(.strophe) {
			grid-template-columns: 1fr 1fr;
			gap: var(--hs-e6);
		}
		.lecture :global(.strophe .fr) {
			padding-left: var(--hs-e6);
		}
	}
	/* ---- le bréviaire enluminé : une grande œuvre ouvre l'heure, des miniatures suivent dans le texte, à droite, à gauche,
	   ou au milieu pour le cantique de l'Évangile. Leur place est gardée d'avance (aspect-ratio). ---- */
	.ouvre {
		width: min(66%, 17rem);
		margin: 0 auto var(--hs-e5);
	}
	/* en grec, le tapis de fleurs entoure l'œuvre */
	:global(:root[data-da='grecque']) .ouvre {
		width: min(100%, 20rem);
		margin-top: calc(var(--hs-e6) + 8px);
	}
	.lecture::after {
		content: '';
		display: block;
		clear: both;
	}
	.enluminee > :global(:is(h3, h4)) {
		clear: both;
	}
	/* texte et miniature commencent ensemble, sous la miniature d'avant */
	.rupture {
		clear: both;
	}
	.miniature.droite {
		float: right;
		margin: 0.35em 0 var(--hs-e2) var(--hs-e4);
	}
	.miniature.gauche {
		float: left;
		margin: 0.35em var(--hs-e4) var(--hs-e2) 0;
	}
	.miniature.psaumes {
		width: min(45%, 13rem);
	}
	.miniature.hymne {
		width: min(39%, 12rem);
	}
	.miniature:is(.lecons, .oraison) {
		width: min(35%, 9.5rem);
	}
	.miniature.milieu {
		width: min(58%, 15rem);
		margin: var(--hs-e6) auto var(--hs-e4);
	}
	.colophon {
		margin-top: var(--hs-e6);
		font-size: 0.8125rem;
		line-height: 1.45;
		color: var(--hs-encre-douce);
	}
	.colophon .etiquette {
		margin: 0 0 var(--hs-e1);
	}
	.colophon ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.colophon a {
		color: inherit;
		text-decoration: none;
	}
	.colophon a:hover {
		text-decoration: underline;
	}
	:global(:root[data-eglise]) :is(.ouvre, .miniature, .colophon) {
		display: none;
	}
	@media print {
		.ouvre,
		.miniature,
		.colophon {
			display: none;
		}
	}
	/* livre ouvert : la grande œuvre est sur la page de gauche */
	@media screen and (min-width: 1000px) and (min-height: 560px) {
		:global(:root:not([data-eglise]) .livre) .ouvre {
			display: none;
		}
	}
	/* psaumes en regard au grand écran : les miniatures tiennent dans la colonne du latin seul, celle des psaumes au-dessus d'eux */
	@media screen and (min-width: 1000px) and (min-height: 560px) {
		:global(:root:not([data-eglise]) .hs .regard) .office .lecture > .miniature {
			--marge: calc((100% - var(--hs-mesure)) / 2);
		}
		:global(:root:not([data-eglise]) .hs .regard) .office .lecture > .miniature.droite {
			margin-inline: var(--hs-e5) var(--marge);
		}
		:global(:root:not([data-eglise]) .hs .regard) .office .lecture > .miniature.gauche {
			margin-inline: var(--marge) var(--hs-e5);
		}
		:global(:root:not([data-eglise]) .hs .regard) .office .lecture > .miniature.psaumes {
			float: none;
			margin: var(--hs-e4) auto;
		}
	}
	.dire {
		display: flex;
		align-items: center;
		gap: 14px;
		margin: var(--hs-e6) 0 var(--hs-e4);
		padding-top: var(--hs-e4);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
	}
</style>
