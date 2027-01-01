<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { anneeLiturgique, anneesPossibles, iso, jourDu, type Jour } from '#lib/calendrier.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Illustration from '#lib/design/Illustration.svelte';
	import {
		chargerIllustrations,
		choisirAPart,
		illustrationDeLEcran,
		selonDirection,
		type DonneesIllustrations
	} from '#lib/illustrations.ts';
	import { oraisonPreparee, reglerOraisonPreparee } from '#lib/oraison.ts';
	import Ornement from '#lib/design/Ornement.svelte';
	import Pourquoi from '#lib/design/Pourquoi.svelte';
	import { lecturePliee } from '#lib/langues.ts';
	import LectureGueranger from '#lib/LectureGueranger.svelte';
	import PasEncoreLa from '#lib/PasEncoreLa.svelte';
	import {
		anneesDuParcours,
		chargerRecueil,
		choisirAvecMois,
		moisDuLivre,
		NOM_COURT,
		recueilDuMois as livreDuMois,
		type Choix,
		type Recueil
	} from '#lib/meditations.ts';
	import {
		avecSurcharges,
		choixPerso,
		recueilDuMoisPerso,
		recueilsMasques,
		recueilsPerso,
		toutesLesMeditations,
		versRecueil
	} from '#lib/recueils-perso.ts';
	import type { Meditation, Recueil as RecueilPerso } from '#lib/types.ts';

	/** Méditation du jour : Hamon les dimanches et aux temps forts, le parcours de Chaignon les jours ordinaires. */
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	const lendemain = $derived(iso(new Date(new Date(date + 'T12:00:00').getTime() + 864e5)));
	const veille = $derived(iso(new Date(new Date(date + 'T12:00:00').getTime() - 864e5)));

	let jour: Jour | undefined = $state();
	let jourDemain: Jour | undefined = $state();
	let illustrationsLivrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (illustrationsLivrees = d));
	const illustrations = $derived(illustrationsLivrees && selonDirection(illustrationsLivrees, $direction));
	let hamon: Recueil | null = $state(null);
	let chaignon: Recueil | null = $state(null);
	/** Tous les jours du parcours de Chaignon, de son origine à l'année de la page ; vide si une année manque. */
	let annees: Jour[] = $state.raw([]);
	let mois = $state<Recueil | null>(null);
	let moisDemain = $state<Recueil | null>(null);
	let charge = $state(false);
	/**
	 * Recueils de l'utilisateur, lus comme des recueils livrés : leurs entrées à clé de date, de temps ou de fête sont
	 * proposées ce jour-là (y compris dans un recueil affecté à un mois, dont les entrées « J:n » passent en tête).
	 */
	let autres = $state<Recueil[]>([]);
	// éditeur de recueils (lot 11) : corrections de l'utilisateur, recueils masqués, recueils ajoutés
	let manque = $state(false);
	let essai = $state(0);
	const livre = async (id: string, meds: Meditation[], masques: string[]) => {
		if (masques.includes(id)) return null;
		const r = await chargerRecueil(id);
		// un livre que l'on n'a pas pu lire (ni sur l'appareil, ni par le réseau) n'est pas un jour sans méditation
		if (!r) manque = true;
		return r && avecSurcharges(r, meds);
	};
	const recueilDuMois = (d: string, perso: RecueilPerso[], meds: Meditation[], masques: string[]) => {
		const mois = Number(d.slice(5, 7));
		const p = recueilDuMoisPerso(perso, mois);
		if (p) return Promise.resolve(versRecueil(p, meds));
		// un recueil de l'utilisateur affecté au mois remplace le livre livré, son ouverture comprise
		if (recueilDuMoisPerso(perso, moisDuLivre(d))) return Promise.resolve(null);
		const id = livreDuMois(d);
		return id ? livre(id, meds, masques) : Promise.resolve(null);
	};
	const joursDuParcours = async (d: string): Promise<Jour[]> => {
		for (const a of anneesPossibles(d)) {
			if (!(await anneeLiturgique(a))?.some((x) => x.date === d)) continue;
			const lues = await Promise.all(anneesDuParcours(a).map((x) => anneeLiturgique(x)));
			return lues.every((x) => x) ? lues.flatMap((x) => x!) : [];
		}
		return [];
	};
	$effect(() => {
		const d = date,
			l = lendemain;
		void essai;
		charge = false;
		manque = false;
		Promise.all([recueilsPerso(), toutesLesMeditations(), recueilsMasques()])
			.then(([perso, meds, masques]) => {
				autres = perso.map((r) => versRecueil(r, meds));
				return Promise.all([
					jourDu(d),
					jourDu(l),
					livre('hamon', meds, masques),
					livre('chaignon', meds, masques),
					joursDuParcours(d),
					recueilDuMois(d, perso, meds, masques),
					recueilDuMois(l, perso, meds, masques)
				]);
			})
			.then(([j, jd, h, c, a, m, md]) => {
				jour = j;
				jourDemain = jd;
				hamon = h;
				chaignon = c;
				mois = m;
				moisDemain = md;
				annees = a;
				charge = true;
			});
	});

	const entrees = $derived<Choix[]>([...choisirAvecMois(date, jour, annees, hamon, chaignon, mois), ...choixPerso(autres, date, jour)]);
	const demain = $derived<Choix[]>([
		...choisirAvecMois(lendemain, jourDemain, annees, hamon, chaignon, moisDemain),
		...choixPerso(autres, lendemain, jourDemain)
	]);
	let choix = $state(0);
	$effect(() => {
		void date;
		choix = 0;
	});
	const c = $derived(entrees[choix]);
	const m = $derived(c?.entree);
	const recueil = $derived(c?.recueil);
	// une méditation tirée du livre du mois (mois de saint Joseph, du Purgatoire…) prend une image du mois
	const oeuvre = $derived.by(() => {
		if (!illustrations || !jour) return null;
		return mois && recueil?.id === mois.id
			? choisirAPart(illustrations, illustrations.mois[mois.id === livreDuMois(date) ? moisDuLivre(date) : Number(date.slice(5, 7))], jour)
			: illustrationDeLEcran(illustrations, 'meditation', jour);
	});
	const dateLongue = $derived(new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
	// le sommaire de Hamon la veille au soir et le bouquet à l'Angélus, seulement si on le demande ici
	let preparee = $state(oraisonPreparee());
	function preparer(oui: boolean) {
		preparee = oui;
		reglerOraisonPreparee(oui);
	}
	const edition = (x: Choix) => x.recueil.editions[String(x.entree.tome)] ?? '';
</script>

<svelte:head><title>Méditation — Hortus Sacrum</title></svelte:head>

<main class="ecran entree livre">
	<div class="page-gauche">
		<a class="retour interface" href="/{laDate.suffixe}"><Icone nom="retour" taille={16} /> Aujourd’hui</a>

		<header class="portique">
			<p class="etiquette">Méditation · {dateLongue}</p>
			{#if m}
				<h1>{m.titre}</h1>
				{#if jour}<p class="usage"><em>{jour.office}</em></p>{/if}
			{:else if charge}
				<h1>{manque ? 'Méditation du jour' : 'Pas de méditation pour ce jour'}</h1>
				{#if manque}<PasEncoreLa quoi="Le livre de la méditation" reessayer={() => essai++} />{/if}
			{/if}
			<nav class="jours interface" aria-label="Autres jours">
				<a href="/meditation?date={veille}">‹ veille</a>
				<a href="/meditation?date={lendemain}">lendemain ›</a>
			</nav>
			<Pourquoi id="lec:meditation" {date} />
			<Ornement nom="fleuron" />
			<Illustration {oeuvre} taille="14rem" attendre={false} livre />
		</header>

		{#if entrees.length > 1}
			<div class="choix interface" role="group" aria-label="Méditations de ce jour">
				{#each entrees as e, i (i)}
					<button class="bouton" aria-pressed={choix === i} onclick={() => (choix = i)}
						>{NOM_COURT[e.recueil.id] ?? e.recueil.titre} · {e.entree.titre}</button
					>
				{/each}
			</div>
		{/if}
	</div>
	<div class="page-droite">
		{#if m}
			<div class="page">
				<article class="texte">
					{#if m.sommaire}
						<details class="sommaire">
							<summary class="pc">Sommaire pour la veille au soir</summary>
							<div class="lecture">{@html lecturePliee(m.sommaire, recueil?.id ?? '')}</div>
						</details>
					{/if}
					<div class="lecture">{@html lecturePliee(m.corps, recueil?.id ?? '')}</div>
					{#if m.pratique}
						<h2 class="pc pratique">Pratique</h2>
						<div class="lecture">{@html lecturePliee(m.pratique, recueil?.id ?? '')}</div>
					{/if}
					{#if recueil?.id === 'hamon'}
						<label class="case preparer"
							><input type="checkbox" checked={preparee} onchange={(e) => preparer(e.currentTarget.checked)} />
							<span>Me donner ce sommaire la veille, à la prière du soir, et le bouquet spirituel à l’Angélus</span></label
						>
					{/if}
					{#if m.corrige}<p class="petit corrige">Texte corrigé par vous (Méditations › recueil › «&nbsp;Corriger&nbsp;»).</p>{/if}
				</article>

				<aside class="marge" aria-label="Source">
					<details open>
						<summary><span class="pc">Source</span></summary>
						<p class="imprime">
							{recueil?.auteur}, <em>{recueil?.titre}</em>{#if m.tome}<br />{edition(c)}, t. {m.tome}{/if}{#if m.page}, p. {m.page}{/if}
						</p>
						<p>{recueil?.provenance}</p>
					</details>
					{#if demain.length}
						<details open>
							<summary><span class="pc">Pour demain</span></summary>
							<p><a href="/meditation?date={lendemain}">{demain[0].entree.titre}</a></p>
							{#if demain[0].entree.sommaire}<p class="petit">{demain[0].entree.sommaire}</p>{/if}
						</details>
					{/if}
				</aside>
			</div>
			<div class="cul"><Ornement nom="pampre" taille={30} /></div>
		{/if}
		<LectureGueranger {date} {jour} />
	</div>
</main>

<style>
	.ecran {
		max-width: 980px;
		margin: 0 auto;
		padding: var(--hs-e5) var(--hs-marge-mobile) var(--hs-e7);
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
		text-align: center;
		display: grid;
		justify-items: center;
		gap: var(--hs-e3);
		margin: var(--hs-e6) auto;
		max-width: var(--hs-mesure);
	}
	header p {
		margin: 0;
	}
	h1 {
		font-size: var(--hs-t3);
	}
	.jours {
		display: flex;
		gap: var(--hs-e5);
		font-size: var(--hs-t0);
	}
	.choix {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--hs-e2);
		margin: 0 auto var(--hs-e5);
		max-width: var(--hs-mesure);
	}
	.texte {
		max-width: var(--hs-mesure);
		margin-inline: auto;
	}
	.lecture :global(p) {
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.lecture :global(h2) {
		text-align: center;
		font-size: var(--hs-t1, 1.25rem);
		margin: var(--hs-e5) 0 var(--hs-e2);
		font-variant: small-caps;
		letter-spacing: 0.04em;
	}
	.pratique {
		text-align: center;
		font-size: var(--hs-t1, 1.25rem);
		margin: var(--hs-e5) 0 var(--hs-e2);
	}
	.corrige {
		color: var(--hs-encre-douce);
		font-style: italic;
	}
	.sommaire {
		border-block: var(--hs-cheveu) solid var(--hs-filet);
		margin-bottom: var(--hs-e5);
	}
	.preparer {
		display: flex;
		align-items: center;
		margin-top: var(--hs-e5);
	}
	.sommaire summary {
		padding: 10px 0;
		color: var(--hs-encre-douce);
		cursor: pointer;
	}
	.sommaire .lecture {
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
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
	.marge .petit {
		font-size: 0.875rem;
	}
	.cul {
		text-align: center;
		color: var(--hs-or);
		margin-top: var(--hs-e7);
	}
	@media (min-width: 900px) {
		h1 {
			font-size: var(--hs-t4);
		}
		.page {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 230px;
			gap: var(--hs-e6);
			align-items: start;
		}
		.marge {
			margin: 0;
			border-top: 0;
			position: sticky;
			top: var(--hs-e5);
		}
		.marge details {
			border-bottom: 0;
			border-left: var(--hs-cheveu) solid var(--hs-or-trait);
			padding-left: var(--hs-e4);
			margin-bottom: var(--hs-e5);
		}
	}
</style>
