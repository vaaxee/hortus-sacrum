<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { niveauDuRang } from '#lib/choix.ts';
	import { db } from '#lib/db.ts';
	import Icone from '#lib/design/Icone.svelte';
	import OeuvresDeLaPage from '#lib/design/OeuvresDeLaPage.svelte';
	import PenseeDuJour from '#lib/design/PenseeDuJour.svelte';
	import Rayon, { type Piece } from '#lib/design/Rayon.svelte';
	import { ecrireRef, lectureDu, LIVRES, type Ref } from '#lib/ecriture.ts';
	import { galerieDeLecture } from '#lib/galerie-lecture.ts';
	import { chargerIllustrations, selonDirection, type DonneesIllustrations } from '#lib/illustrations.ts';
	import { dateDeLaPage, jourCourant } from '#lib/jour.svelte.ts';
	import { chargerIndexLivres, enClairChapitre, lireMarques, type FicheLivre, type MarquesLivres } from '#lib/livres.ts';
	import { meditationDuJour } from '#lib/oraison.ts';
	import { etatDesLectures } from '#lib/programme/lectures.ts';
	import { journeeVivante } from '#lib/programme/vivant.svelte.ts';
	import { elementDu } from '#lib/roues-calcul.ts';
	import { seuilHabituel } from '#lib/seuil.ts';
	import { articleDuJour, chargerIndex, lireMarque } from '#lib/somme.ts';
	import type { Coche, Pratique } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';

	/**
	 * Lecture en galerie (docs/conception/LECTURE_ET_DEVOTIONS_2027-01-01.md) : l'Évangile du jour en grand ; les autres lectures du
	 * jour derrière une ligne ; puis la pensée du jour, les livres, l'office, le saint et la messe, en rayons.
	 * Ce qui est lu se coche ici comme ailleurs (programme/lectures.ts) ; rien n'est compté ni dit en retard.
	 */
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	const q = $derived(laDate.suffixe);
	const vie = journeeVivante(() => date);

	let livrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (livrees = d));
	const illustrations = $derived(livrees && selonDirection(livrees, $direction));

	const cochesDuJour = vivantSelon(() => {
		const k = date;
		return () => db.coches.where('date').equals(k).toArray();
	}, [] as Coche[]);
	const coches = $derived.by(() => {
		const n: Record<string, number> = {};
		for (const c of cochesDuJour.v) n[c.elementId] = (n[c.elementId] ?? 0) + 1;
		return n;
	});
	const etat = $derived(vie.jr ? etatDesLectures(vie.jr, coches, vie.corps) : null);
	const de = (id: string) => etat?.lectures.find((x) => x.lecture.id === id);
	const lu = (id: string) => de(id)?.lu ?? !!coches[id];
	const coche = (id: string, libelle: string, mot = 'Lu') => ({ libelle, mot, cochee: lu(id), basculer: () => lire(id) });
	async function lire(id: string) {
		if (coches[id]) await db.coches.where('[date+elementId]').equals([date, id]).delete();
		else await db.coches.add({ date, elementId: id, rang: 0, horodatage: new Date().toISOString() });
	}
	const toutLu = $derived(!!etat?.total && etat.lues === etat.total);
	/** Le temps choisi dans le Profil : à « L'essentiel », rien n'est demandé ; à « Tout », les autres lectures sont ouvertes. */
	const niveau = $derived((void vie.reponses, niveauDuRang(seuilHabituel())));
	/** Repliées, les autres lectures n'existent pas encore dans la page : aucune image n'est prise pour elles. */
	let touchees = $state<boolean | undefined>();
	const depliees = $derived(touchees ?? niveau === 'tout');
	const autreJour = $derived(
		date === jourCourant.date
			? ''
			: new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
	);

	/** Rangé avec sa date : ce qui arrive en retard, pour un jour que l'on a quitté, ne s'affiche pas. */
	function duJour<T>(chercher: (d: string) => Promise<T>) {
		let v = $state.raw<{ date: string; valeur: T | undefined } | undefined>();
		$effect(() => {
			const d = date;
			chercher(d).then(
				(valeur) => d === date && (v = { date: d, valeur }),
				() => d === date && (v = { date: d, valeur: undefined })
			);
		});
		return {
			get v() {
				return v?.date === date ? v.valeur : undefined;
			},
			get su() {
				return v?.date === date;
			}
		};
	}
	const evangile = duJour(async (d): Promise<Ref | undefined> => {
		const r: Pratique | undefined = await db.pratiques.get('roue:lecture-evangiles');
		return r && !r.supprimeLe ? lectureDu(r, d, elementDu(r, d)) : undefined;
	});
	/** Article du jour de la Somme (marque-page de l'appareil). */
	const somme = duJour(async (d) => {
		const [ix, m] = await Promise.all([chargerIndex(), lireMarque()]);
		return ix?.articles.length ? articleDuJour(ix, m, d).entree : undefined;
	});
	const meditation = duJour(meditationDuJour);
	/** Rien tant que la bibliothèque n'est pas lue : son rayon s'ouvre d'un coup, à son début. */
	let livres = $state.raw<FicheLivre[] | undefined>();
	let marques = $state.raw<MarquesLivres>({});
	Promise.all([chargerIndexLivres(), lireMarques()]).then(([x, m]) => {
		marques = m;
		livres = x?.livres ?? [];
	});

	const autresSpirituelles = $derived(
		(etat?.lectures ?? []).filter((x) => x.lecture.section === 'spirituel' && !['lec:meditation', 'lec:saint'].includes(x.lecture.id))
	);
	const oeuvres = $derived(
		illustrations && vie.jour && livres && evangile.su && somme.su && meditation.su
			? galerieDeLecture(illustrations, vie.jour, {
					evangile: evangile.v,
					question: somme.v?.question,
					meditation: meditation.v,
					autres: autresSpirituelles.map((x) => x.lecture.id),
					livres: livres.map((l) => l.id)
				})
			: {}
	);

	const sousTitre = (l: { sections: { extrait?: { section?: string } }[] }) =>
		l.sections.find((s) => s.extrait?.section)?.extrait?.section?.replace(/^#+\s*/, '') ?? '';
	const premier: Piece[] = $derived([
		{
			id: 'evangile',
			href: evangile.v ? `/ecriture?ref=${encodeURIComponent(ecrireRef(evangile.v))}` : '/ecriture',
			titre: evangile.v ? LIVRES[evangile.v.livre].nom : 'Évangile',
			sous: evangile.v ? `chapitre ${evangile.v.chapitre}` : evangile.su ? 'les quatre Évangiles, à la suite' : '\u00a0',
			oeuvre: oeuvres.evangile,
			coche: coche('lec:ecriture', 'Évangile : lu')
		}
	]);
	const autres: Piece[] = $derived([
		{
			id: 'meditation',
			href: `/meditation${q}`,
			titre: 'Méditation du jour',
			sous: meditation.v && `${meditation.v.titre} (${meditation.v.livre})`,
			oeuvre: oeuvres.meditation,
			coche: coche('lec:meditation', 'Méditation du jour : lue', 'Lue')
		},
		...autresSpirituelles.map((x) => ({
			id: x.lecture.id,
			href: `${x.lecture.route}${q}`,
			titre: x.lecture.titre,
			sous: sousTitre(x.lecture),
			oeuvre: oeuvres[x.lecture.id],
			coche: coche(x.lecture.id, `${x.lecture.titre} : lue`, 'Lue')
		})),
		{
			id: 'somme',
			href: `/lecture/doctrine${q}`,
			titre: 'Somme théologique',
			sous: somme.v ? `question ${somme.v.question}, article ${somme.v.article}` : 'un article par jour',
			oeuvre: oeuvres.somme,
			coche: coche('lec:doctrine', 'Somme théologique : article lu')
		}
	]);
	/** Le livre ouvert en dernier d'abord, à sa page ; les autres ensuite, dans l'ordre de la bibliothèque. */
	const rayonLivres: Piece[] = $derived([
		...[...(livres ?? [])]
			.sort((a, b) => (marques[b.id]?.le ?? '').localeCompare(marques[a.id]?.le ?? ''))
			.slice(0, 4)
			.map((l) => {
				const m = marques[l.id];
				return {
					id: l.id,
					href: `/lecture/bibliotheque/${l.id}${m ? `?ch=${m.cle}` : ''}`,
					titre: l.titre,
					sous: m ? `Reprendre : ${enClairChapitre(l, m.cle)}` : 'à lire à votre pas',
					oeuvre: oeuvres[l.id]
				};
			}),
		{ id: 'recueils', href: '/recueils', titre: 'Méditations', sous: 'Hamon, Chaignon, les mois', oeuvre: oeuvres.recueils }
	]);
	const heures = $derived(de('lec:office')?.faites ?? 0);
	const bref = $derived(q ? `${q}&` : '?');
	const office: Piece[] = $derived([
		{
			id: 'sacre-coeur',
			href: `/lecture/office${q}`,
			titre: 'Sacré-Cœur',
			sous: heures
				? `${heures} heure${heures > 1 ? 's' : ''} sur ${de('lec:office')?.total ?? 8}, dite${heures > 1 ? 's' : ''}`
				: 'petit bréviaire',
			oeuvre: oeuvres['sacre-coeur']
		},
		{
			id: 'romain',
			href: `/lecture/office${bref}breviaire=romain`,
			titre: 'Bréviaire romain',
			sous: 'les heures complètes',
			oeuvre: oeuvres.romain
		},
		{
			id: 'parvum',
			href: `/lecture/office${bref}breviaire=parvum`,
			titre: 'Sainte Vierge',
			sous: 'le petit office',
			oeuvre: oeuvres.parvum
		}
	]);
	const avril = $derived(date.slice(5, 7) === '04');
	const jourEtMesse: Piece[] = $derived([
		{
			id: 'saint',
			href: `/saint${q}`,
			titre: vie.jour?.est_fete_sanctorale === false ? 'L’office du jour' : 'Le saint du jour',
			sous: vie.jour?.office,
			oeuvre: oeuvres.saint
		},
		{ id: 'messe', href: `/messe${q}`, titre: 'La messe du dimanche', sous: 'à lire la veille', oeuvre: oeuvres.messe },
		...(avril
			? [
					{
						id: 'visites',
						href: '/recueils?r=liguori-visites',
						titre: 'Visites au Saint-Sacrement',
						sous: `la visite du ${Number(date.slice(8, 10))}`,
						oeuvre: oeuvres.visites
					}
				]
			: []),
		{
			id: 'spirituel',
			href: `/lecture/spirituel${q}`,
			titre: 'Tout le spirituel',
			sous: 'saint, méditations, roues',
			oeuvre: oeuvres.spirituel
		}
	]);
	const montrees = $derived([...premier, ...(depliees ? autres : []), ...rayonLivres, ...office, ...jourEtMesse].map((p) => p.oeuvre));
</script>

<svelte:head><title>Lecture — Hortus Sacrum</title></svelte:head>

<main class="page entree galerie">
	<div class="tete-page">
		<h1>Lecture</h1>
		{#if autreJour}<p class="date pc chiffres-alignes">{autreJour}</p>{/if}
	</div>

	<section aria-labelledby="t-jour">
		<h2 id="t-jour" class="milieu">{niveau === 'essentiel' ? 'Si vous voulez lire' : 'Pour aujourd’hui'}</h2>
		<Rayon pieces={premier} grand />
		{#if toutLu}<p class="faites" role="status">Lectures du jour faites.</p>{/if}
		<details class="autres" open={depliees} ontoggle={(e) => (touchees = e.currentTarget.open)}>
			<summary>Autres lectures du jour<Icone nom="chevron" taille={18} /></summary>
			{#if depliees}<div class="deplie"><Rayon pieces={autres} /></div>{/if}
		</details>
	</section>

	<PenseeDuJour {date} roue="/roue{q}" />

	<section aria-labelledby="t-livres">
		<div class="tete">
			<h2 id="t-livres">Livres</h2>
			<a href="/lecture/bibliotheque" aria-label="Tous les livres">Tous</a>
		</div>
		{#if livres}<Rayon pieces={rayonLivres} />{/if}
	</section>
	<section aria-labelledby="t-office">
		<h2 id="t-office">Office</h2>
		<Rayon pieces={office} />
	</section>
	<section aria-labelledby="t-messe">
		<h2 id="t-messe">Le jour et la messe</h2>
		<Rayon pieces={jourEtMesse} />
	</section>

	<OeuvresDeLaPage oeuvres={montrees} />
</main>

<style>
	.tete-page {
		margin-bottom: var(--hs-e4);
	}
	.date {
		margin: 0;
		color: var(--hs-encre-douce);
	}
	section {
		margin-top: var(--hs-e6);
	}
	.tete-page + section {
		margin-top: 0;
	}
	h2 {
		margin: 0 0 var(--hs-e2);
	}
	.milieu {
		text-align: center;
	}
	.tete {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	.tete a {
		display: inline-flex;
		align-items: center;
		justify-content: flex-end;
		min-width: 44px;
		min-height: 44px;
	}
	.faites {
		margin: var(--hs-e2) 0 0;
		text-align: center;
		color: var(--hs-encre-douce);
	}
	/* jusqu'aux bords de l'écran, pour que le rayon déplié y glisse comme les autres */
	.autres {
		margin: var(--hs-e3) calc(-1 * var(--hs-marge-mobile)) 0;
	}
	.deplie {
		padding-inline: var(--hs-marge-mobile);
	}
	/* un seul filet entre la ligne et la pensée du jour */
	.galerie > :global(.pensee) {
		margin-top: 0;
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 52px;
		margin-inline: var(--hs-marge-mobile);
		border-top: var(--hs-cheveu) solid var(--hs-filet);
		font-size: 1.1875rem;
	}
	summary :global(svg) {
		transform: rotate(90deg);
		transition: transform var(--hs-duree) var(--hs-courbe);
		color: var(--hs-encre-douce);
	}
	details[open] > summary :global(svg) {
		transform: rotate(-90deg);
	}
	@media (prefers-reduced-motion: reduce) {
		summary :global(svg) {
			transition: none;
		}
	}
</style>
