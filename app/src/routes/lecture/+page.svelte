<script lang="ts">
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { db } from '#lib/db.ts';
	import Case from '#lib/design/Case.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import PenseeDuJour from '#lib/design/PenseeDuJour.svelte';
	import { ecrireRef, enClair, lectureDu } from '#lib/ecriture.ts';
	import { etatDesLectures } from '#lib/programme/lectures.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';
	import { gravureDuJour, oeuvreDeLecture } from '#lib/illustrations.ts';
	import { journeeVivante } from '#lib/programme/vivant.svelte.ts';
	import { elementDu } from '#lib/roues-calcul.ts';
	import { articleDuJour, chargerIndex, chargerQuestion, lireMarque } from '#lib/somme.ts';
	import type { Coche, Pratique } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';

	/**
	 * Lecture (SPEC § 11) : ce qui se lit sort de la liste du jour. Quatre sections : Office, Écriture, Doctrine, Spirituel ;
	 * puis la Bibliothèque, hors du compte du jour.
	 * « Lectures du jour (n/N) » se calcule ici comme sur Aujourd'hui (programme/lectures.ts) ; chaque lecture se coche,
	 * l'office heure par heure. La pensée du jour (lib/pensee.ts) n'a ni case ni compte.
	 */
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	const q = $derived(laDate.suffixe);
	const vie = journeeVivante(() => date);
	const vue = oeuvreDePage(
		() => date,
		(d, j) => gravureDuJour(d, j) ?? oeuvreDeLecture(d, [], j)
	);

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
	/** Autres lectures spirituelles du programme (méditation de l'Avent de S. Alphonse…), titrées par leur section du jour. */
	const autresSpirituel = $derived(
		(etat?.lectures ?? []).filter((x) => x.lecture.section === 'spirituel' && !['lec:meditation', 'lec:saint'].includes(x.lecture.id))
	);
	const sousTitre = (l: { sections: { extrait?: { section?: string } }[] }) =>
		l.sections.find((s) => s.extrait?.section)?.extrait?.section?.replace(/^#+\s*/, '') ?? '';
	async function lire(id: string) {
		if (coches[id]) await db.coches.where('[date+elementId]').equals([date, id]).delete();
		else await db.coches.add({ date, elementId: id, rang: 0, horodatage: new Date().toISOString() });
	}

	const office = $derived.by(() => {
		const id = vie.jr?.lectures.find((l) => l.id === 'lec:office')?.sections.find((s) => s.texte)?.texte;
		return id ? vie.textes.get(id) : undefined;
	});
	/** Article du jour de la Somme (marque-page de l'appareil). */
	let somme = $state<{ ref: string; titre: string } | undefined>();
	$effect(() => {
		const d = date;
		Promise.all([chargerIndex(), lireMarque()]).then(async ([ix, m]) => {
			if (!ix?.articles.length) return;
			const e = articleDuJour(ix, m, d).entree;
			const qn = await chargerQuestion(e.fichier);
			somme = { ref: e.ref, titre: qn?.articles.find((a) => a.ref === e.ref)?.titre.fr ?? '' };
		});
	});
	let evangile = $state<{ href: string; libelle: string } | undefined>();
	$effect(() => {
		const d = date;
		db.pratiques.get('roue:lecture-evangiles').then((r: Pratique | undefined) => {
			const ref = r && !r.supprimeLe ? lectureDu(r, d, elementDu(r, d)) : undefined;
			evangile = ref ? { href: `/ecriture?ref=${encodeURIComponent(ecrireRef(ref))}`, libelle: enClair(ref) } : undefined;
		});
	});
</script>

<svelte:head><title>Lecture — Hortus Sacrum</title></svelte:head>

<main class="ecran entree livre">
	<div class="page-gauche">
		<header class="portique">
			<p class="etiquette">Lecture</p>
			<h1>Lectures du jour</h1>
			<Ornement nom="fleuron" />
		</header>
		<Ouverture oeuvre={vue.oeuvre} sans={vue.sans}>
			{#if etat}<p class="compte pc chiffres-alignes">{etat.lues} / {etat.total}</p>{/if}
		</Ouverture>
	</div>
	<div class="page-droite">
		<section aria-labelledby="t-office">
			<h2 id="t-office" class="pc rub">Office</h2>
			<ul class="lectures">
				<li class:lu={de('lec:office')?.lu}>
					<span class="avancement pc chiffres-alignes" aria-hidden="true"
						>{de('lec:office')?.faites ?? 0}/{de('lec:office')?.total ?? 8}</span
					>
					<a href="/lecture/office{q}">
						<strong>Petit bréviaire du Sacré-Cœur</strong>
						<span
							>{office ? office.titre.replace('Petit bréviaire du Sacré-Cœur — ', '') : 'office du jour'} · une heure à la fois ; {de(
								'lec:office'
							)?.faites ?? 0} heure{(de('lec:office')?.faites ?? 0) > 1 ? 's' : ''} dite{(de('lec:office')?.faites ?? 0) > 1
								? 's'
								: ''}</span
						>
					</a>
				</li>
				<li class="sans-case">
					<a href="/lecture/office{q}{q ? '&' : '?'}breviaire=romain"
						><strong>Bréviaire romain</strong><span>les heures complètes, en latin ; psaumes en français en regard</span></a
					>
				</li>
				<li class="sans-case">
					<a href="/lecture/office{q}{q ? '&' : '?'}breviaire=parvum"
						><strong>Officium parvum de la sainte Vierge</strong><span>le petit office, en latin</span></a
					>
				</li>
			</ul>
		</section>

		<section aria-labelledby="t-ecriture">
			<h2 id="t-ecriture" class="pc rub">Sainte Écriture</h2>
			<ul class="lectures">
				<li class:lu={de('lec:ecriture')?.lu}>
					<Case libelle="Évangile : lu" bind:cochee={() => !!de('lec:ecriture')?.lu, () => lire('lec:ecriture')} />
					<a href={evangile?.href ?? '/ecriture'}>
						<strong>Évangile</strong><span>{evangile?.libelle ?? 'les quatre Évangiles, à la suite'}</span>
					</a>
				</li>
				<li class="sans-case">
					<a href="/messe{q}"><strong>La messe du dimanche</strong><span>l’Introït, l’épître et l’évangile, à lire la veille</span></a>
				</li>
			</ul>
		</section>

		<section aria-labelledby="t-doctrine">
			<h2 id="t-doctrine" class="pc rub">Doctrine</h2>
			<ul class="lectures">
				<li class:lu={de('lec:doctrine')?.lu}>
					<Case libelle="Somme théologique : article lu" bind:cochee={() => !!de('lec:doctrine')?.lu, () => lire('lec:doctrine')} />
					<a href="/lecture/doctrine{q}">
						<strong>Somme théologique</strong><span
							>{somme ? somme.ref + (somme.titre && ` · ${somme.titre}`) : 'un article par jour, à la suite ; latin en regard'}</span
						>
					</a>
				</li>
			</ul>
		</section>

		<section aria-labelledby="t-spirituel">
			<h2 id="t-spirituel" class="pc rub">Spirituel</h2>
			<ul class="lectures">
				<li class:lu={de('lec:meditation')?.lu}>
					<Case libelle="Méditation du jour : lue" bind:cochee={() => !!de('lec:meditation')?.lu, () => lire('lec:meditation')} />
					<a href="/meditation{q}"><strong>Méditation du jour</strong><span>selon le mois et le temps</span></a>
				</li>
				{#each autresSpirituel as x (x.lecture.id)}
					<li class:lu={x.lu}>
						<Case libelle="{x.lecture.titre} : lue" bind:cochee={() => x.lu, () => lire(x.lecture.id)} />
						<a href="{x.lecture.route}{q}"><strong>{x.lecture.titre}</strong><span>{sousTitre(x.lecture)}</span></a>
					</li>
				{/each}
				<li class="sans-case">
					<a href="/lecture/spirituel{q}"><strong>Tout le spirituel du jour</strong><span>office et vie du saint, Guéranger, roues</span></a
					>
				</li>
			</ul>
		</section>

		<PenseeDuJour {date} roue="/roue{q}" />

		<section aria-labelledby="t-bibliotheque">
			<h2 id="t-bibliotheque" class="pc rub">Bibliothèque</h2>
			<ul class="lectures">
				<li class="sans-case">
					<a href="/lecture/bibliotheque"><strong>Livres spirituels</strong><span>à lire en entier, à votre pas</span></a>
				</li>
			</ul>
		</section>
	</div>
</main>

<style>
	.ecran {
		max-width: 760px;
		margin: 0 auto;
		padding: var(--hs-e5) var(--hs-marge-mobile) var(--hs-e7);
	}
	header {
		text-align: center;
		margin-bottom: var(--hs-e5);
	}
	.compte {
		margin: 0;
		color: var(--hs-encre-douce);
	}
	section {
		margin-top: var(--hs-e5);
	}
	h2 {
		margin: 0 0 var(--hs-e2);
	}
	.lectures {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.lectures li {
		display: flex;
		align-items: center;
		gap: 14px;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.lectures li.sans-case {
		padding-left: 40px;
	}
	.lectures a {
		flex: 1;
		display: grid;
		gap: 2px;
		padding: 12px 4px;
		min-height: 44px;
		text-decoration: none;
		color: var(--hs-encre);
	}
	.lectures li.lu strong {
		color: var(--hs-encre-douce);
	}
	.lectures span {
		color: var(--hs-encre-douce);
		font-style: italic;
	}
	.avancement {
		flex: none;
		width: 26px;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--hs-or-texte);
	}
	.lectures li.lu .avancement {
		color: var(--hs-vert);
	}
</style>
