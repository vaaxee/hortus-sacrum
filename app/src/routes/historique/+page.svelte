<script lang="ts">
	import { page } from '$app/state';
	import { anneeDuJour, dansLAnnee, joursDuMois, joursParMois, moisDeLAnnee, rassembler, surDix, type Famille } from '#lib/annee-priere.ts';
	import { NOMS_MOIS } from '#lib/calendrier.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { anneeVivante } from '#lib/profil/annee-vivante.svelte.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import { chargerVocabulaire } from '#lib/programme/dimensions.ts';
	import type { Moment, Vocabulaire } from '#lib/programme/types.ts';

	/**
	 * « Mon année de prière » (docs/conception/PROFIL_2027-01.md), ancien Historique : de l'Avent à l'Avent, ce qui a été
	 * prié. Ni note, ni pourcentage, ni classement ; un jour sans prière n'est pas marqué. « ?mois= » et « &jour= » ouvrent
	 * un mois et un jour ; « ?annee= » (année civile de l'Avent), une année passée.
	 */
	const AUJOURDHUI = $derived(anneeDuJour(jourCourant.date));
	const celleCi = $derived(Number(AUJOURDHUI.debut.slice(0, 4)));
	const mois = $derived(/^\d{4}-(0[1-9]|1[0-2])$/.exec(page.url.searchParams.get('mois') ?? '')?.[0]);
	const jour = $derived(page.url.searchParams.get('jour'));
	const voulue = $derived.by(() => {
		if (jour) return Number(anneeDuJour(jour).debut.slice(0, 4));
		const a = Number(page.url.searchParams.get('annee'));
		return Number.isInteger(a) && a > 2000 && a < celleCi ? a : celleCi;
	});
	const annee = $derived(voulue === celleCi ? AUJOURDHUI : anneeDuJour(AUJOURDHUI.debut, celleCi - voulue));
	const avant = $derived(anneeDuJour(annee.debut, 1));

	const vie = anneeVivante(() => annee);
	const jours = $derived(vie.jours);
	const nombre = $derived(jours ? [...jours.keys()].filter((d) => dansLAnnee(d, annee)).length : 0);
	const lesMois = $derived(moisDeLAnnee(annee, jourCourant.date));
	const bilan = $derived(vie.prieres && rassembler(vie.prieres.values()));
	const dix = $derived(bilan && surDix(bilan.minutes));
	let vocabulaire = $state.raw<Vocabulaire | null>(null);
	chargerVocabulaire().then((v) => (vocabulaire = v));

	// une année et l'autre : paraît quand l'année d'avant a au moins un jour de prière
	const parMois = $derived(jours ? [joursParMois(jours.keys(), avant), joursParMois(jours.keys(), annee)] : []);
	const deuxAnnees = $derived(!!parMois[0]?.some(Boolean) && !!parMois[1]?.some(Boolean));
	const MOIS_DE_L_ANNEE = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
	const anneesPriees = $derived(new Set([...(jours?.keys() ?? [])].map((d) => Number(anneeDuJour(d).debut.slice(0, 4)))));
	const passees = $derived([...anneesPriees].filter((a) => a < voulue).sort((a, b) => b - a));

	const PEU = 12;
	let toutes = $state(false);
	/** Les prières les plus souvent dites, laissées dans l'ordre de la journée ; les autres viennent d'un toucher. */
	const comptees = $derived.by(() => {
		if (!bilan || toutes || bilan.comptees.length <= PEU + 3) return bilan?.comptees ?? [];
		const gardees = new Set([...bilan.comptees].sort((a, b) => b.fois - a.fois).slice(0, PEU));
		return bilan.comptees.filter((c) => gardees.has(c));
	});

	const COURTS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
	const nomDuMois = (m: string) => NOMS_MOIS[Number(m.slice(5))].toLowerCase();
	const quantieme = (m: string, k: number) => `${m}-${String(k).padStart(2, '0')}`;
	const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
	const s = (n: number) => (n > 1 ? 's' : '');
	const dit = (d: string) =>
		new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(' 1 ', ' 1er ');
	const retourAnnee = $derived(voulue === celleCi ? '/historique' : `/historique?annee=${voulue}`);
	const lienDuMois = (m: string) => `/historique?mois=${m}${voulue === celleCi ? '' : `&annee=${voulue}`}`;
	const vides = $derived(mois ? (new Date(mois + '-01T12:00:00').getDay() + 6) % 7 : 0);

	const FINS: [Famille, string, string][] = [
		['louer', 'Louer', 'adoration, louange, action de grâces'],
		['demander', 'Demander', 'pour vous et pour les autres'],
		['reparer', 'Réparer', 'réparation et propitiation']
	];
	const MOMENTS: [Moment, string][] = [
		['matin', 'Le matin'],
		['journee', 'Dans la journée'],
		['soir', 'Le soir']
	];
</script>

{#snippet barres(lignes: [string, number, string][])}
	{@const max = Math.max(...lignes.map((l) => l[1]))}
	<ul class="barres">
		{#each lignes as [nom, n, unite] (nom)}
			<li><span>{nom}</span><span class="n">{n} {unite}{s(n)}</span><i style="width: {max ? (100 * n) / max : 0}%"></i></li>
		{/each}
	</ul>
{/snippet}

{#if mois}
	<PageProfil titre="{maj(nomDuMois(mois))} {mois.slice(0, 4)}" retour={[retourAnnee, 'Mon année']}>
		<div class="mois">
			{#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as l, i (i)}<span aria-hidden="true">{l}</span>{/each}
			{#each { length: vides } as _, i (i)}<div></div>{/each}
			{#each { length: joursDuMois(mois) } as _, i (i)}
				{@const d = quantieme(mois, i + 1)}
				{#if jours?.has(d)}
					<a
						href="/historique?mois={mois}&jour={d}"
						aria-label={dit(d)}
						aria-current={d === jour ? 'date' : undefined}
						data-sveltekit-noscroll
						data-sveltekit-replacestate><b>{i + 1}</b></a
					>
				{:else}<div>{i + 1}</div>{/if}
			{/each}
		</div>
		{#if jour && jours?.has(jour)}
			<section class="du-jour">
				<h2>{maj(dit(jour))}</h2>
				{#if vie.prieres}
					<ul class="dites">
						{#each vie.prieres.get(jour) ?? [] as p (p.id)}
							<li>
								{p.titre}{#if p.fois > 1}<span>{p.fois} fois</span>{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		{:else}
			<p class="aide">Touchez un jour pour revoir ce que vous avez prié.</p>
		{/if}
	</PageProfil>
{:else}
	<PageProfil titre="Mon année de prière" retour={['/profil/prieres', 'Mes prières']}>
		{#if jours && !jours.size}
			<div class="commence">
				<span class="niche"><img src="/portes/prieres.webp" alt="" /></span>
				<p class="exergue">Votre année commence ici.</p>
				<p>
					Chaque jour où vous cochez une prière pose un point, de l’Avent à l’Avent. Vous y reverrez ce que vous avez prié, et pour qui.
					Rien ne quitte cet appareil sans vous.
				</p>
				<a class="bouton principal" href="/">Aller à la prière du jour</a>
			</div>
		{:else if jours}
			<p class="exergue">
				{#if voulue !== celleCi}De l’Avent {voulue} à l’Avent {voulue + 1}, vous avez prié {nombre} jour{s(nombre)}.
				{:else if nombre}Depuis le premier dimanche de l’Avent, vous avez prié {nombre} jour{s(nombre)}.
				{:else}Une année nouvelle s’ouvre avec l’Avent.{/if}
			</p>
			<div class="annee">
				{#each lesMois as m (m)}
					{@const pries = Array.from({ length: joursDuMois(m) }, (_, k) => k + 1).filter((k) => {
						const d = quantieme(m, k);
						return jours.has(d) && dansLAnnee(d, annee);
					})}
					<svelte:element
						this={pries.length ? 'a' : 'div'}
						class="ligne"
						href={pries.length ? lienDuMois(m) : undefined}
						aria-label={pries.length ? `${nomDuMois(m)} ${m.slice(0, 4)}, ${pries.length} jour${s(pries.length)} de prière` : undefined}
					>
						<span>{COURTS[Number(m.slice(5)) - 1]}</span>
						<span class="points"
							>{#each pries as k (k)}<u style="grid-column: {k}"></u>{/each}</span
						>
						{#if pries.length}<i></i>{/if}
					</svelte:element>
				{/each}
			</div>
			{#if nombre}<p class="aide">Un point, un jour de prière. Touchez un mois pour l’ouvrir.</p>{/if}

			{#if nombre && !bilan}<p class="aide" role="status">Le reste se prépare…</p>{/if}
			{#if bilan && nombre}
				{#if dix}
					<section>
						<h2>Louer, demander, réparer</h2>
						<p class="sous">sur dix minutes de prière</p>
						<div class="dix" role="img" aria-label={FINS.map(([f, nom]) => `${nom} : ${dix[f]}`).join(', ')}>
							{#each FINS as [f] (f)}{#each { length: dix[f] } as _, i (i)}<i class={f}></i>{/each}{/each}
						</div>
						<dl class="fins">
							{#each FINS.filter(([f]) => bilan.minutes[f]) as [f, nom, quoi] (f)}
								<div>
									<i class={f}></i>
									<dt>{nom}, {dix[f] ? `${dix[f]} minute${s(dix[f])}` : 'moins d’une minute'}</dt>
									<dd>{quoi}</dd>
								</div>
							{/each}
						</dl>
						<p class="aide">D’après la durée et le classement de chaque texte dans l’application.</p>
					</section>
				{/if}
				{#if bilan.personnes.length}
					<section>
						<h2>Pour qui vous priez</h2>
						{@render barres(
							bilan.personnes.map(
								([p, n]) => [maj(vocabulaire?.dimensions.personne.valeurs[p] ?? p), n, 'prière'] as [string, number, string]
							)
						)}
						<p class="aide">Une même prière peut compter pour plusieurs. Vous-même êtes dans presque toutes.</p>
					</section>
				{/if}
				{#if MOMENTS.some(([m]) => bilan.moments[m])}
					<section>
						<h2>Vos moments</h2>
						{@render barres(MOMENTS.map(([m, nom]) => [nom, bilan.moments[m], 'jour'] as [string, number, string]))}
						<p class="aide">D’après la place de la prière dans la journée, non l’heure où vous l’avez cochée.</p>
					</section>
				{/if}
			{/if}
			{#if deuxAnnees}
				<section>
					<h2>Une année et l’autre</h2>
					<p class="sous">jours de prière de chaque mois</p>
					<ul class="deux">
						{#each MOIS_DE_L_ANNEE as m, i (m)}
							<li aria-label="{NOMS_MOIS[m].toLowerCase()} : {parMois[0][i]}, puis {parMois[1][i]}">
								<span class="paire"
									><i style="height: {(100 * parMois[0][i]) / 36}%"></i><i style="height: {(100 * parMois[1][i]) / 36}%"></i></span
								>
								<span aria-hidden="true">{NOMS_MOIS[m].charAt(0).toUpperCase()}</span>
							</li>
						{/each}
					</ul>
					<p class="cle">
						<i></i><span>{voulue === celleCi ? 'l’année d’avant' : 'celle d’avant'}</span><i></i><span
							>{voulue === celleCi ? 'cette année' : 'cette année-là'}</span
						>
					</p>
					<p class="aide">Les jours de novembre qui ouvrent l’Avent comptent avec décembre.</p>
				</section>
			{/if}
			{#if bilan && nombre}
				<section>
					<h2>Chaque prière, comptée</h2>
					<p class="sous">dans l’ordre de la journée</p>
					<ul class="dites">
						{#each comptees as c (c.titre)}<li>{c.titre}<span>{c.fois} fois</span></li>{/each}
					</ul>
					{#if comptees.length < bilan.comptees.length}
						<button class="suite" onclick={() => (toutes = true)}>Voir les {bilan.comptees.length - comptees.length} autres</button>
					{/if}
				</section>
			{/if}
			{#if passees.length || voulue !== celleCi}
				<nav class="annees" aria-label="Autres années">
					{#if passees.length}<a href="/historique?annee={passees[0]}">L’année {passees[0]}-{passees[0] + 1}</a>{/if}
					{#if voulue !== celleCi}<a href="/historique">Cette année</a>{/if}
				</nav>
			{/if}
		{/if}
	</PageProfil>
{/if}

<style>
	/* trois teintes qui se distinguent aussi sans voir les couleurs (contrôlées sur les six fonds de l'app) */
	:global(:root) {
		--fin-louer: #b07f22;
		--fin-demander: #3a5fae;
		--fin-reparer: #a83d49;
	}
	@media screen {
		:global(:root[data-clarte='nuit']) {
			--fin-louer: #b98a2e;
			--fin-demander: #6f8fd6;
			--fin-reparer: #e8707f;
		}
	}
	section {
		margin-top: var(--hs-e6);
	}
	h2 {
		font: italic 500 1.5rem/1.25 var(--hs-titre);
		margin: 0 0 var(--hs-e2);
	}
	.sous {
		margin: 0 0 var(--hs-e3);
		font-size: 1rem;
		font-style: italic;
		color: var(--hs-encre-douce);
	}
	.aide {
		margin: 12px 0 0;
	}
	.exergue {
		font: italic 500 1.5rem/1.25 var(--hs-titre);
		margin: 0 0 var(--hs-e4);
		text-wrap: balance;
	}
	/* l'année : un point par jour prié ; un jour sans prière n'est pas marqué */
	.ligne {
		position: relative;
		display: grid;
		grid-template-columns: 3.1rem minmax(0, 1fr) 12px;
		align-items: center;
		min-height: 28px;
		color: inherit;
		text-decoration: none;
		-webkit-tap-highlight-color: transparent;
	}
	.ligne > span:first-child {
		font: 500 0.8125rem var(--hs-interface);
		color: var(--hs-encre-douce);
	}
	.points {
		display: grid;
		grid-template-columns: repeat(31, minmax(0, 1fr));
		gap: 1.5px;
	}
	.points u {
		grid-row: 1;
		aspect-ratio: 1;
		border-radius: 50%;
		background: var(--fin-reparer);
	}
	.ligne i {
		width: 7px;
		height: 7px;
		border: solid var(--hs-or-texte);
		border-width: 1px 1px 0 0;
		transform: rotate(45deg);
		justify-self: end;
	}
	a:focus-visible {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 2px;
	}
	/* un mois */
	.mois {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		text-align: center;
	}
	.mois > span {
		font: 500 0.8125rem var(--hs-interface);
		color: var(--hs-encre-douce);
		padding: 6px 0;
	}
	.mois a,
	.mois div {
		height: 46px;
		display: grid;
		place-items: center;
		font-size: 1.0625rem;
		font-variant-numeric: lining-nums;
		color: var(--hs-encre-douce);
		text-decoration: none;
		-webkit-tap-highlight-color: transparent;
	}
	.mois b {
		width: min(36px, 100%);
		height: 36px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		font-weight: 500;
		background: var(--fin-reparer);
		color: var(--hs-fond);
	}
	.mois a[aria-current] b {
		box-shadow:
			0 0 0 2px var(--hs-fond),
			0 0 0 3.5px var(--hs-or-texte);
	}
	.du-jour {
		margin-top: var(--hs-e5);
	}
	.dites {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.dites li {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 7px 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
		line-height: 1.35;
	}
	.dites span {
		flex: none;
		color: var(--hs-encre-douce);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.suite {
		margin-top: var(--hs-e4);
	}
	/* dix minutes, dix petites arches */
	.dix {
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 1fr));
		gap: 4px;
		margin: 8px 0 14px;
	}
	.dix i {
		height: 46px;
		border-radius: 1000px 1000px 0 0;
	}
	.louer {
		background: var(--fin-louer);
	}
	.demander {
		background: var(--fin-demander);
	}
	.reparer {
		background: var(--fin-reparer);
	}
	.fins {
		display: grid;
		gap: 12px;
		margin: 0;
	}
	.fins div {
		display: grid;
		grid-template-columns: 14px minmax(0, 1fr);
		gap: 0 10px;
		line-height: 1.35;
	}
	.fins i {
		width: 14px;
		height: 14px;
		margin-top: 6px;
		border-radius: 50%;
	}
	.fins dt {
		font-weight: 500;
	}
	.fins dd {
		grid-column: 2;
		margin: 0;
		font-size: 1.0625rem;
		color: var(--hs-encre-douce);
	}
	.barres {
		display: grid;
		gap: 13px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.barres li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 3px 12px;
		line-height: 1.3;
	}
	.barres .n {
		color: var(--hs-encre-douce);
		font-variant-numeric: lining-nums;
	}
	.barres i {
		grid-column: 1 / -1;
		height: 9px;
		border-radius: 0 4px 4px 0;
		background: var(--fin-reparer);
	}
	.deux {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.deux li {
		display: grid;
		text-align: center;
		font: 500 0.8125rem/2 var(--hs-interface);
		color: var(--hs-encre-douce);
	}
	.paire {
		display: flex;
		gap: 2px;
		align-items: end;
		height: 150px;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.paire i {
		flex: 1;
		border-radius: 3px 3px 0 0;
		background: var(--fin-reparer);
	}
	.paire i:first-child,
	.cle i:first-child {
		background: color-mix(in srgb, var(--hs-encre-douce) 55%, var(--hs-fond));
	}
	.cle {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 7px;
		margin: 4px 0 0;
		font-size: 1.0625rem;
	}
	.cle i {
		width: 14px;
		height: 14px;
		border-radius: 3px;
		background: var(--fin-reparer);
	}
	.cle span {
		margin-right: 12px;
	}
	.annees {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--hs-e5);
		margin-top: var(--hs-e6);
	}
	.annees a {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}
	/* rien encore */
	.commence {
		display: grid;
		justify-items: center;
		text-align: center;
	}
	.commence .niche {
		width: 128px;
		aspect-ratio: 10 / 15;
		padding: 4px;
		margin-bottom: var(--hs-e5);
		border: 1px solid var(--hs-or-trait);
		border-radius: 1000px 1000px 0 0;
	}
	.commence img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: inherit;
	}
	.commence p {
		margin: 0 0 var(--hs-e4);
		max-width: 26rem;
		text-wrap: pretty;
	}
</style>
