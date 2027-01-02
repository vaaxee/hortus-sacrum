<script lang="ts">
	import PasEncoreLa from '#lib/PasEncoreLa.svelte';
	import BoutonLangue from '#lib/BoutonLangue.svelte';
	import { introitVersCorps, jourDu, rangLisible, type Jour } from '#lib/calendrier.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import { enClair, lireRef, passage } from '#lib/ecriture.ts';
	import { illustrationDuJour } from '#lib/illustrations.ts';
	import { dateDeLaPage, jourCourant } from '#lib/jour.svelte.ts';
	import { depliees } from '#lib/langues.ts';
	import { lierSignes, rendre } from '#lib/markup.ts';
	import { chargerLectures, dimancheDe, estSamedi, lecturesDe, rappelDuSamedi, reglerRappelDuSamedi } from '#lib/messe.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';
	import SansCalendrier from '#lib/SansCalendrier.svelte';
	import TitreLie from '#lib/design/TitreLie.svelte';

	/**
	 * La messe du dimanche, à lire la veille : l'Introït, l'épître et l'évangile. Facultative : on y vient par Lecture, ou par
	 * une ligne d'Aujourd'hui le samedi, si on l'a demandée au bas de la page.
	 */
	const laDate = dateDeLaPage({ priere: true });
	const dimanche = $derived(dimancheDe(laDate.date));
	type Passage = NonNullable<Awaited<ReturnType<typeof passage>>> & { lieu: string };
	interface Lecture {
		cle: string;
		nom: string;
		passages: Passage[];
	}
	let jour = $state.raw<Jour | undefined>();
	let lectures = $state.raw<Lecture[]>([]);
	let charge = $state(false);
	/** Un livre de la Bible n'est pas encore sur l'appareil : l'épître ou l'évangile manque. */
	let manque = $state(false);
	let essai = $state(0);
	const lire = async (refs: string[], absent: () => void) =>
		(
			await Promise.all(
				refs.map(async (x) => {
					const r = lireRef(x);
					const p = r && (await passage(r));
					if (p === null) absent();
					return p ? [{ ...p, lieu: enClair(r) }] : [];
				})
			)
		).flat();
	$effect(() => {
		void essai;
		const d = dimanche;
		charge = false;
		let absents = 0;
		const absent = () => void absents++;
		Promise.all([jourDu(d), chargerLectures()])
			.then(async ([j, donnees]) => {
				const l = j && donnees ? lecturesDe(donnees, j) : undefined;
				const lues = l
					? [
							{ cle: 'messe-epitre', nom: 'Épître', passages: await lire(l.epitre, absent) },
							{ cle: 'messe-evangile', nom: 'Évangile', passages: await lire(l.evangile, absent) }
						]
					: [];
				if (d !== dimanche) return;
				jour = j;
				lectures = lues.filter((x) => x.passages.length);
				manque = absents > 0;
			})
			.catch((e) => console.error(e))
			.finally(() => (charge = true));
	});
	const source = $derived(lectures[0]?.passages[0]?.source);
	const vue = oeuvreDePage(() => dimanche, illustrationDuJour);
	const dateLongue = $derived(
		new Date(dimanche + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
	);
	const demain = $derived(estSamedi(jourCourant.date) && dimanche === dimancheDe(jourCourant.date));
	const texte = (v: [number, string][]) => lierSignes(v.map(([, t]) => t).join(' '));

	let rappel = $state(rappelDuSamedi());
	function regler(oui: boolean) {
		rappel = oui;
		reglerRappelDuSamedi(oui);
	}
</script>

<svelte:head><title>La messe du dimanche — Hortus Sacrum</title></svelte:head>

{#if jour}
	<main class="page entree livre">
		<div class="page-gauche">
			<a class="retour interface" href="/lecture{laDate.suffixe}"><Icone nom="retour" taille={16} /> Lecture</a>
			<div class="tete-page">
				<p class="etiquette">{demain ? 'La messe de demain' : 'La messe du dimanche'}</p>
				<h1><TitreLie texte={jour.office} /></h1>
				<p class="petit">{dateLongue} · {rangLisible(jour)} · {jour.couleur}</p>
				<Ornement nom="fleuron" />
			</div>
			<Ouverture oeuvre={vue.oeuvre} sans={vue.sans} />
		</div>
		<div class="page-droite">
			{#if jour.introit}
				<section aria-labelledby="t-introit">
					<h2 id="t-introit" class="pc rub">Introït</h2>
					<div class="lecture" lang="la">{@html rendre(introitVersCorps(jour.introit.la))}</div>
					{#if jour.introit.fr}
						<BoutonLangue cle="introit" nom="Français" />
						<div class="autre-langue lecture" data-autre="introit" hidden={!$depliees.has('introit')}>
							{@html rendre(introitVersCorps(jour.introit.fr))}
						</div>
					{/if}
				</section>
			{/if}
			{#each lectures as l (l.cle)}
				<section aria-labelledby="t-{l.cle}">
					<h2 id="t-{l.cle}" class="pc rub">{l.nom}</h2>
					{#each l.passages as p (p.lieu)}
						<p class="lieu">{p.lieu}</p>
						<div class="lecture"><p>{texte(p.fr)}</p></div>
					{/each}
					<BoutonLangue cle={l.cle} />
					<div class="autre-langue lecture" lang="la" data-autre={l.cle} hidden={!$depliees.has(l.cle)}>
						{#each l.passages as p (p.lieu)}<p>{texte(p.la)}</p>{/each}
					</div>
				</section>
			{/each}
			{#if manque}<PasEncoreLa quoi="Une des lectures de cette messe" reessayer={() => essai++} />
			{:else if charge && !lectures.length}<p class="petit centre">L’épître et l’évangile ne sont pas encore sur cet appareil.</p>{/if}
			<div class="cul"><Ornement nom="pampre" /></div>
			<p class="source petit">
				Introït et choix des lectures : Missel romain d’avant 1955, d’après Divinum Officium.
				{#if source}Texte suivi de la Bible : {source.fr.ouvrage}, {source.fr.edition} ; latin : {source.la.ouvrage}. Au missel, les
					premiers ou les derniers mots diffèrent parfois.{/if}
			</p>
			<label class="case rappel"
				><input type="checkbox" checked={rappel} onchange={(e) => regler(e.currentTarget.checked)} />
				<span>Le samedi, me la proposer dans Aujourd’hui</span></label
			>
		</div>
	</main>
{:else if charge}
	<SansCalendrier date={dimanche} />
{/if}

<style>
	section {
		margin-top: var(--hs-e6);
	}
	h2 {
		margin: 0 0 var(--hs-e2);
		text-align: center;
	}
	.lieu {
		margin: 0 0 var(--hs-e3);
		text-align: center;
		font-style: italic;
		color: var(--hs-encre-douce);
	}
	.lecture + .lieu {
		margin-top: var(--hs-e5);
	}
	.cul {
		max-width: 90px;
		margin: var(--hs-e6) auto var(--hs-e3);
		text-align: center;
	}
	.source,
	.centre {
		text-align: center;
	}
	.rappel {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-top: var(--hs-e5);
	}
</style>
