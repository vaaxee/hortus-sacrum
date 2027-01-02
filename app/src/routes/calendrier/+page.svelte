<script lang="ts">
	import BoutonLangue from '#lib/BoutonLangue.svelte';
	import { depliees } from '#lib/langues.ts';
	import { direction } from '#lib/apparence.ts';
	import { page } from '$app/state';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import {
		aDeLOr,
		classe,
		LEGENDE_DE_L_OR,
		MOIS_DEVOTION,
		moisDu,
		NOMS_MOIS,
		noteDuReport,
		observances,
		rangLisible,
		teinte,
		type JourDeLAnnee
	} from '#lib/calendrier.ts';
	import Arche from '#lib/design/Arche.svelte';
	import Icone from '#lib/design/Icone.svelte';
	import Illustration from '#lib/design/Illustration.svelte';
	import { chargerIllustrations, illustrationDuMois, selonDirection, type DonneesIllustrations } from '#lib/illustrations.ts';
	import { db } from '#lib/db.ts';
	import { vivant } from '#lib/live.ts';
	import { sansDoublon } from '#lib/propre-de-france.ts';
	import type { FetePerso } from '#lib/types.ts';
	import Ornement from '#lib/design/Ornement.svelte';

	const maintenant = $derived(new Date(jourCourant.date + 'T12:00:00'));
	const cle = $derived(
		page.url.searchParams.get('m') ?? `${maintenant.getFullYear()}-${String(maintenant.getMonth() + 1).padStart(2, '0')}`
	);
	const voisin = (n: number) => {
		const x = new Date(an, mois - 1 + n, 1);
		return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
	};
	let charge = $state(false);
	let illustrationsLivrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (illustrationsLivrees = d));
	const illustrations = $derived(illustrationsLivrees && selonDirection(illustrationsLivrees, $direction));
	const an = $derived(Number(cle.slice(0, 4)));
	const mois = $derived(Number(cle.slice(5, 7)));
	const oeuvre = $derived(illustrations && illustrationDuMois(illustrations, an, mois));
	let jours: JourDeLAnnee[] = $state([]);
	$effect(() => {
		charge = false;
		moisDu(an, mois).then((j) => {
			jours = j;
			charge = true;
		});
	});

	const fetes = vivant(() => db.fetes.toArray(), [] as FetePerso[]);
	const mesFetes = $derived(
		$fetes
			.filter((f) => !f.supprimeLe && f.mois === mois)
			// la fête de France déjà dans la liste des grandes fêtes ne revient pas ici
			.filter(
				(f) =>
					sansDoublon(
						[f],
						principaux.find((j) => Number(j.date.slice(8)) === f.jour)
					).length
			)
			.sort((a, b) => a.jour - b.jour)
	);
	/** Les dimanches, les fêtes de 1re et de 2e classe, les vigiles de 1re classe. */
	const principaux = $derived(jours.filter((j) => j.rang.startsWith('dim.') || classe(j.rang) > 0 || j.rang === 'vigile 1re cl.'));
	/** En exergue : l'Introït de la première fête de 1re classe du mois. */
	const exergue = $derived(jours.find((j) => classe(j.rang) === 1 && j.introit) ?? jours.find((j) => j.introit));
	const antienne = (l: string[] | null | undefined) => l?.find((x) => x.startsWith('v. '))?.slice(3) ?? '';
	const reference = (l: string[] | null | undefined) =>
		l
			?.find((x) => x.startsWith('!'))
			?.slice(1)
			.replace(/\.$/, '') ?? '';
	const jeunes = $derived(observances(jours));
	const ABR = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
	const jourSem = (date: string) => ABR[new Date(date + 'T12:00:00').getDay()];
	const ROMAIN = (n: number) => {
		const t: [number, string][] = [
			[1000, 'M'],
			[900, 'CM'],
			[500, 'D'],
			[400, 'CD'],
			[100, 'C'],
			[90, 'XC'],
			[50, 'L'],
			[40, 'XL'],
			[10, 'X'],
			[9, 'IX'],
			[5, 'V'],
			[4, 'IV'],
			[1, 'I']
		];
		let s = '';
		for (const [v, c] of t)
			while (n >= v) {
				s += c;
				n -= v;
			}
		return s;
	};
</script>

<svelte:head><title>{NOMS_MOIS[mois]} {an} — Hortus Sacrum</title></svelte:head>

{#if jours.length}
	<div class="bande-mois"><Ornement nom="mosaique" /></div>
	<main class="ecran entree">
		<div class="vues" role="group" aria-label="Vue">
			<span class="bouton actif" aria-current="page">Mois</span>
			<a
				class="bouton"
				href="/calendrier/semaine?d={cle}-{maintenant.getMonth() + 1 === mois && maintenant.getFullYear() === an
					? String(maintenant.getDate()).padStart(2, '0')
					: '01'}">Semaine</a
			>
			<a class="bouton" href="/calendrier/annee">Année</a>
		</div>
		<header>
			<div class="titre-mois">
				<a class="pas" href="/calendrier?m={voisin(-1)}" aria-label="Mois précédent"><Icone nom="retour" taille={20} /></a>
				<h1 class="mois">{NOMS_MOIS[mois]}</h1>
				<a class="pas" href="/calendrier?m={voisin(1)}" aria-label="Mois suivant"><Icone nom="chevron" taille={20} /></a>
			</div>
			<p class="an pc chiffres-alignes">Anno Domini {ROMAIN(an)}</p>
			<Ornement nom="laurier" />
		</header>

		<Arche solennite="premiere">
			{#snippet tympan()}<Illustration {oeuvre} attendre={false} />{/snippet}
			{#if !oeuvre}<span class="lis"><Ornement nom="lis" taille={30} /></span>{/if}
			<h2 class="devotion">{MOIS_DEVOTION[mois].nom}</h2>
			<p class="ref imprime">{MOIS_DEVOTION[mois].reference}</p>
		</Arche>

		{#if exergue?.introit}
			<blockquote class="exergue">
				<p class="la" lang="la">{antienne(exergue.introit.la)}</p>
				{#if exergue.introit.fr}
					<BoutonLangue cle="introit" nom="Français" />
					<div class="autre-langue" data-autre="introit" hidden={!$depliees.has('introit')}>
						<p class="fr">{antienne(exergue.introit.fr)}</p>
					</div>
				{/if}
				<footer class="imprime">
					<span class="rub">Introït</span> — {exergue.office}, {Number(exergue.date.slice(8))}
					{NOMS_MOIS[mois].toLowerCase()}
					{#if reference(exergue.introit.la)}<span class="cit">({reference(exergue.introit.la)})</span>{/if}
				</footer>
			</blockquote>
		{/if}

		<section aria-label="Dimanches et fêtes du mois">
			<div class="tete">
				<Ornement nom="grecque" />
				<h2>Dimanches et fêtes</h2>
			</div>
			<table class="ordo">
				<tbody>
					{#each principaux as j, i (i)}
						<tr class:fete={j.est_fete_sanctorale || j.rang.startsWith('dim')}>
							<td class="p"><span class="pastille" style="--pastille: {teinte(j)}" aria-hidden="true"></span></td>
							<td class="d pc chiffres-alignes">{Number(j.date.slice(8))} <span>{jourSem(j.date)}</span></td>
							<td class="o">
								<a href="/?date={j.date}">{j.office}</a>
								<span class="r pc">{rangLisible(j)} · {j.couleur}</span>
								{#if j.report}<span class="note">{noteDuReport(j)}</span>{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
			{#if aDeLOr(principaux)}<p class="petit legende">{LEGENDE_DE_L_OR}</p>{/if}
		</section>

		{#if mesFetes.length}
			<section aria-label="Mes fêtes du mois">
				<div class="tete">
					<Ornement nom="grecque" />
					<h2>Mes fêtes et anniversaires</h2>
				</div>
				<table class="ordo">
					<tbody>
						{#each mesFetes as f (f.id)}
							<tr
								><td class="p"></td><td class="d pc chiffres-alignes">{f.jour}</td><td class="o perso"
									><span class="signe-perso" aria-hidden="true">✦</span> {f.titre}</td
								></tr
							>
						{/each}
					</tbody>
				</table>
			</section>
		{/if}

		{#if jeunes.length}
			<div class="jeunes">
				{#each jeunes as o (o.id)}
					<p>
						<span class="pc rub">{o.libelle}</span>
						{o.dates.map((d) => `${Number(d.slice(8))}\u00a0(${jourSem(d)})`).join(', ')}.
					</p>
				{/each}
			</div>
		{/if}

		<div class="pied">
			<Ornement nom="perles" />
			<span class="cul"><Ornement nom="pampre" taille={34} /></span>
		</div>
	</main>
{:else if charge}
	<main class="page">
		<div class="tete-page"><h1>{NOMS_MOIS[mois]} {an}</h1></div>
		<p class="petit" style="text-align:center">
			Le calendrier de ce mois n’est pas encore généré. <a href="/calendrier">Revenir au mois en cours</a>
		</p>
	</main>
{/if}

<style>
	.legende {
		margin: var(--hs-e3) 0 0;
		text-align: center;
	}
	/* en DA grecque, la bande de mosaïque est déjà en tête de tous les écrans */
	:global(:root[data-da='grecque']) .bande-mois {
		display: none;
	}
	.ecran {
		max-width: var(--hs-colonne);
		margin: 0 auto;
		padding: var(--hs-e7) var(--hs-marge-mobile) 0;
	}
	header {
		text-align: center;
		display: grid;
		gap: var(--hs-e2);
		margin-bottom: var(--hs-e6);
	}
	header p {
		margin: 0;
	}
	/* Almendra : seul caractère d'accent de l'écran, pour le nom du mois */
	.mois {
		font-family: var(--hs-accent);
		font-weight: 400;
		text-transform: none;
		letter-spacing: 0.01em;
		font-size: clamp(var(--hs-t5), 15vw, 4.75rem);
		line-height: 1.05;
		color: var(--hs-rubrique);
	}
	/* grecque : en capitales de Caudex ; « SEPTEMBRE » tient entre les deux flèches */
	:global(:root[data-da='grecque'] .hs) .mois {
		font-family: var(--grec-capitales);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		font-size: min(clamp(1.75rem, 10vw, 3.25rem), calc((100vw - 144px) / 6.6));
	}
	.vues {
		display: flex;
		justify-content: center;
		margin-bottom: var(--hs-e5);
	}
	.vues .bouton {
		min-height: 36px;
		border-radius: 0;
	}
	.vues .actif {
		background: color-mix(in srgb, var(--hs-lapis) 14%, transparent);
		border-color: var(--hs-or);
	}
	.perso {
		font-style: italic;
	}
	.titre-mois {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--hs-e2);
	}
	.pas {
		display: inline-grid;
		place-items: center;
		width: 44px;
		height: 44px;
		color: var(--hs-encre-douce);
		flex: none;
	}
	.o a {
		color: inherit;
		text-decoration: none;
	}
	.an {
		color: var(--hs-encre-douce);
		font-size: 1.0625rem;
		margin-bottom: var(--hs-e4) !important;
	}
	.lis {
		color: var(--hs-or);
		line-height: 0;
	}
	.devotion {
		font-style: normal;
		text-transform: uppercase;
		letter-spacing: var(--hs-chasse-capitales);
		font-size: var(--hs-t2);
		line-height: 1.25;
		max-width: 16rem;
	}
	.ref {
		margin: 0;
		font-style: italic;
		font-size: 1rem;
		color: var(--hs-encre-douce);
		max-width: 17rem;
		line-height: 1.35;
		text-wrap: balance;
	}

	.exergue {
		margin: var(--hs-e7) auto 0;
		max-width: 30rem;
		text-align: center;
		padding: 0;
	}
	.exergue p {
		margin: 0;
		text-wrap: balance;
	}
	.exergue .la {
		font-family: var(--hs-titre);
		font-style: italic;
		font-weight: 500;
		font-size: var(--hs-t2);
		line-height: 1.3;
	}
	.exergue .fr {
		margin-top: var(--hs-e3);
		font-size: 1.0625rem;
		color: var(--hs-encre-douce);
	}
	.exergue footer {
		margin-top: var(--hs-e3);
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
	.cit {
		white-space: nowrap;
	}

	.tete {
		margin-top: var(--hs-e7);
		text-align: center;
		display: grid;
		gap: var(--hs-e3);
	}
	.tete h2 {
		font-size: var(--hs-t2);
	}

	/* réglé comme un ordo ancien : filets fins, pas de bandes, dates en petites capitales */
	.ordo {
		width: 100%;
		border-collapse: collapse;
		margin-top: var(--hs-e4);
	}
	.ordo td {
		padding: 9px 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
		vertical-align: baseline;
	}
	.ordo tr:first-child td {
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.p {
		width: 22px;
	}
	.d {
		width: 4.6rem;
		white-space: nowrap;
		font-size: 1.125rem;
	}
	.d span {
		color: var(--hs-encre-douce);
	}
	.o {
		line-height: 1.3;
	}
	.r {
		display: block;
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
	.note {
		display: block;
		margin-top: 3px;
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
	tr.fete .o {
		color: var(--hs-rubrique);
	}
	tr.fete .r {
		color: var(--hs-encre-douce);
	}

	.jeunes {
		margin: var(--hs-e5) 0 0;
		font-size: 1.0625rem;
		text-align: center;
		text-wrap: balance;
	}
	.jeunes p {
		margin: 0;
	}
	.jeunes p + p {
		margin-top: var(--hs-e2);
	}
	.pied {
		margin-top: var(--hs-e7);
		display: grid;
		justify-items: center;
		gap: var(--hs-e5);
	}
	.cul {
		color: var(--hs-or);
	}
</style>
