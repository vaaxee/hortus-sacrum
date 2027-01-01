<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { db } from '#lib/db.ts';
	import { dessinDuJardin } from '#lib/design/jardin-dessin.ts';
	import '#lib/design/jardin.css';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import {
		annulerRenouvellement,
		consacrer,
		etatDuJardin,
		lireJardin,
		moisDuDessin,
		noter,
		prevoir,
		renouveler,
		type CarnetDuJardin
	} from '#lib/jardin.ts';
	import { vivant } from '#lib/live.ts';
	import { chargerRecueil } from '#lib/meditations.ts';
	import type { FetePerso } from '#lib/types.ts';

	/**
	 * « Mon jardin » (docs/conception/JARDIN_SPIRALE_2026-12-31.md) : la consécration de Montfort, son renouvellement annuel et
	 * une lecture facultative par mois. Rien n'entre de soi-même dans Aujourd'hui ; aucune prière n'y est comptée.
	 */
	const aujourdhui = $derived(jourCourant.date);
	/** `undefined` : pas encore lu ; `null` : rien n'est noté. */
	const carnet = vivant(async () => (await lireJardin()) ?? null, undefined as CarnetDuJardin | null | undefined);
	const e = $derived(etatDuJardin($carnet ?? undefined, aujourdhui));
	const dessin = $derived(dessinDuJardin(moisDuDessin(e), 'jardin-cadre'));

	const TOURS = ['Planté', 'Croître et fleurir', 'Porter son fruit'];
	const ORDINAUX = ['Premier', 'Deuxième', 'Troisième'];
	const VOIES = [
		{
			nom: 'Se purifier',
			fleurs: 'des lis',
			la: 'l’année où l’on se purifie',
			texte: 'C’est la voie purgative, dont le but est de purifier l’âme de ses fautes.'
		},
		{
			nom: 'S’éclairer',
			fleurs: 'des soucis',
			la: 'l’année où l’on s’éclaire',
			texte:
				'on aime à suivre Jésus et à imiter ses vertus, et parce que, en le suivant, on marche à la lumière, cette voie s’appelle illuminative'
		},
		{
			nom: 'S’unir à Dieu',
			fleurs: 'des roses',
			la: 'l’année où l’on s’unit à Dieu',
			texte: 'Cherchant constamment à s’unir à Dieu, ils sont dans la voie unitive.'
		}
	];

	const enClair = (s: string) =>
		new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
	const decaler = (s: string, ans: number) => `${Number(s.slice(0, 4)) + ans}${s.slice(4)}`.replace(/-02-29$/, '-02-28');
	const lendemain = $derived.by(() => {
		const d = new Date(aujourdhui + 'T12:00:00');
		d.setDate(d.getDate() + 1);
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
	});

	// une consécration à Marie déjà notée au Profil : proposée, jamais reprise d'office
	const notees = vivant(
		async () =>
			(await db.fetes.toArray()).filter((f) => !f.supprimeLe && f.annee && f.profil === 'consecration' && /marie|montfort/i.test(f.titre)),
		[] as FetePerso[]
	);
	const dejaNotees = $derived(
		$notees
			.map((f) => ({ titre: f.titre, date: `${f.annee}-${String(f.mois).padStart(2, '0')}-${String(f.jour).padStart(2, '0')}` }))
			.filter((f) => f.date <= aujourdhui)
	);

	/** La page s'ouvre des Dévotions ou du Profil : le retour mène d'où l'on vient. */
	let retour = $state(['/devotions', 'Dévotions']);
	afterNavigate(({ from }) => {
		if (from?.url.pathname.startsWith('/profil')) retour = ['/profil/moi', 'Moi'];
	});

	let faite = $state('');
	let choisie = $state('');
	let corriger = $state(false);
	let message = $state('');
	let titre: HTMLHeadingElement | undefined = $state();

	async function dire(action: Promise<void>, mot: string) {
		await action;
		message = mot;
		faite = choisie = '';
		corriger = false;
		// le bouton touché a disparu : le regard et le lecteur d'écran reviennent au jardin
		titre?.focus({ preventScroll: true });
		titre?.scrollIntoView({ block: 'start' });
	}
	const bonneFaite = $derived(/^\d{4}-/.test(faite) && faite >= '1900-01-01' && faite <= aujourdhui);
	const bonneChoisie = $derived(choisie > aujourdhui && choisie <= decaler(aujourdhui, 1));

	// lectures : renvois vers Hamon et Chaignon, retrouvés par tome, page et titre
	interface Lecture {
		tome: number;
		page: number;
		titre: string;
		minutes: number;
	}
	interface Tour<L> {
		recueil: string;
		lectures: L[][];
	}
	type Trouvee = Lecture & { recueil: string; n: number };
	const LIVRES: Record<string, [auteur: string, ouvrage: string, qui: string]> = {
		hamon: ['Hamon', 'Méditations', 'de M. Hamon, curé de Saint-Sulpice'],
		chaignon: ['Chaignon', 'La Méditation', 'du P. Chaignon, de la Compagnie de Jésus']
	};
	let lectures = $state.raw<Tour<Trouvee>[]>([]);
	Promise.all([
		fetch('/data/programme/jardin.json').then((r) => r.json() as Promise<{ tours: Tour<Lecture>[] }>),
		...Object.keys(LIVRES).map((r) => chargerRecueil(`index/${r}`))
	])
		.then(([d, ...recueils]) => {
			const livres = new Map(Object.keys(LIVRES).map((r, i) => [r, recueils[i]?.entrees ?? []]));
			lectures = d.tours.map(({ recueil, lectures }) => ({
				recueil,
				lectures: lectures.map((l) =>
					l
						.map((x) => ({
							...x,
							recueil,
							n: livres.get(recueil)?.findIndex((y) => y.tome === x.tome && y.page === x.page && y.titre === x.titre) ?? -1
						}))
						.filter((x) => x.n >= 0)
				)
			}));
		})
		.catch(() => {
			/* hors ligne au premier passage : la page reste entière, sans les lectures */
		});
	const duMois = $derived(e.phase === 'jardin' && e.annee <= 9 ? lectures[e.tour]?.lectures[e.voie]?.[Math.min(11, e.mois)] : undefined);
	/** Le tour en cours et ceux d'avant ; les suivants paraissent quand on y arrive. */
	const ouvertes = $derived(lectures.slice(0, e.phase === 'jardin' ? e.tour + 1 : 1).filter((t) => t.lectures.some((l) => l.length)));
	const lien = (l: Trouvee) => `/recueils?r=${l.recueil}&n=${l.n}`;
	const beau = (s: string) => s.replace(/'/g, '’').replace(/ ([?!:;])/g, '\u00a0$1');
	const sansPreparation = $derived($carnet?.reponses.preparation?.v === 'non');
</script>

<svelte:head><title>Mon jardin — Hortus Sacrum</title></svelte:head>

{#snippet texteConsecration()}
	<ul class="reglee">
		<li>
			<a href="/prieres/{encodeURIComponent('jardin:consecration-de-soi-meme-a-jesus-christ-la-sagesse-incarnee-')}"
				>Consécration de soi-même à Jésus-Christ, la Sagesse incarnée</a
			>
		</li>
		<li>
			<a href="/prieres/{encodeURIComponent('montfort:preparation-consecration')}"
				>Comment s’y préparer, selon saint Louis-Marie de Montfort</a
			>
		</li>
	</ul>
{/snippet}

{#snippet formulaireFaite(libelle: string)}
	<div class="saisie">
		<label><span>{libelle}</span><input type="date" bind:value={faite} min="1900-01-01" max={aujourdhui} /></label>
		<button class="principal" disabled={!bonneFaite} onclick={() => dire(consacrer(faite), 'Votre consécration est notée.')}
			>Noter ce jour</button
		>
	</div>
{/snippet}

{#snippet formulaireChoisie()}
	<div class="saisie">
		<label
			><span>Le jour où je souhaite la faire</span><input
				type="date"
				bind:value={choisie}
				min={lendemain}
				max={decaler(aujourdhui, 1)}
			/></label
		>
		<button disabled={!bonneChoisie} onclick={() => dire(prevoir(choisie), 'Votre jour est choisi.')}>Choisir ce jour</button>
	</div>
	<p class="petit">Les trente-trois jours de préparation se placeront juste avant.</p>
{/snippet}

{#snippet montrerPreparation()}
	<label class="case-ligne">
		<input type="checkbox" checked={!sansPreparation} onchange={(ev) => noter({ preparation: ev.currentTarget.checked ? null : 'non' })} />
		<span>Montrer les trente-trois jours de préparation dans Aujourd’hui, avant ma date</span>
	</label>
{/snippet}

<main class="page entree">
	<a class="retour" href={retour[0]}><Icone nom="retour" taille={16} /> {retour[1]}</a>
	<div class="tete-page">
		<h1 tabindex="-1" bind:this={titre}>Mon jardin</h1>
		<Ornement nom="fleuron" />
	</div>

	{#if $carnet !== undefined}
		<svg
			class="jardin-spirale"
			viewBox="0 0 400 520"
			role="img"
			aria-label={e.phase === 'jardin'
				? `Un cloître : l’arbre de vie, et le chemin en spirale fleuri jusqu’à la ${e.annee}e année`.replace('1e année', '1re année')
				: 'Un cloître : une jeune pousse au sommet du chemin en spirale'}>{@html dessin}</svg
		>
		<p class="annonce" role="status">{message}</p>

		{#if e.phase === 'seuil'}
			<div class="dit">
				<p class="grand">L’arbre est déjà là, tout petit.</p>
				<p>
					Il grandit avec votre consécration à Jésus par Marie, selon saint Louis-Marie de Montfort. Chaque année où vous la renouvelez, le
					chemin monte un peu plus haut autour du même arbre.
				</p>
			</div>
			<section>
				<h2>Je l’ai déjà faite</h2>
				{#each dejaNotees as f (f.titre + f.date)}
					<p class="reprise">
						Au Profil : {f.titre}, le {enClair(f.date)}.
						<button onclick={() => dire(consacrer(f.date), 'Votre consécration est notée.')}>Prendre cette date</button>
					</p>
				{/each}
				{@render formulaireFaite('Le jour de ma consécration')}
			</section>
			<section>
				<h2>Je veux m’y préparer</h2>
				{@render formulaireChoisie()}
			</section>
			<section>
				<h2>Les textes</h2>
				{@render texteConsecration()}
			</section>
		{:else if e.phase === 'preparation'}
			<div class="dit">
				{#if e.dans > 0}
					<p class="grand">{e.rang ? `Jour ${e.rang} sur 33 de la préparation` : 'Votre jour est choisi'}</p>
					<p>Consécration le {enClair(e.prevue)}.</p>
				{:else if e.dans === 0}
					<p class="grand">C’est le jour que vous avez choisi.</p>
				{:else}
					<p class="grand">Votre jardin vous attend.</p>
					<p>Vous aviez choisi le {enClair(e.prevue)}. Si vous avez fait votre consécration, notez-la ; sinon, prenez un autre jour.</p>
				{/if}
				{#if e.dans <= 0}
					<button class="principal" onclick={() => e.phase === 'preparation' && dire(consacrer(e.prevue), 'Votre consécration est notée.')}
						>J’ai fait ma consécration{e.dans < 0 ? ' ce jour-là' : ''}</button
					>
				{/if}
			</div>
			<section>
				<h2>Les textes</h2>
				{@render texteConsecration()}
			</section>
			<details class="reste">
				<summary>Régler</summary>
				{@render montrerPreparation()}
				{@render formulaireChoisie()}
				{@render formulaireFaite('Je l’ai faite un autre jour')}
				<button class="discret" onclick={() => dire(prevoir(null), 'Aucun jour n’est choisi.')}>Ne plus choisir de jour</button>
			</details>
		{:else}
			{@const v = VOIES[e.voie]}
			<div class="dit">
				<p class="pc tour">{e.annee > 9 ? 'Le jardin est entier' : `${ORDINAUX[e.tour]} tour : ${TOURS[e.tour].toLowerCase()}`}</p>
				<p class="grand">{v.nom}</p>
				<p class="petit">{e.annee === 1 ? '1re' : `${e.annee}e`} année, {v.fleurs} au bord du chemin</p>
				<blockquote>
					«&nbsp;{v.texte}&nbsp;»<cite>Tanquerey, <i>Précis de théologie ascétique et mystique</i>, 1923-1924, p. 228-229</cite>
				</blockquote>
			</div>

			{#if e.attente}
				<section class="geste">
					<h2>Le jour du renouvellement est venu</h2>
					<p>L’année est en fleur. Elle le reste aussi longtemps qu’il vous faut.</p>
					<blockquote>
						«&nbsp;Tous les ans du moins, le même jour, ils renouvelleront la même consécration&nbsp;»<cite
							>Montfort, <i>Traité de la vraie dévotion à la Sainte-Vierge</i>, Gaume, 1843, p. 181</cite
						>
					</blockquote>
					{@render texteConsecration()}
					<button
						class="principal"
						onclick={() => dire(renouveler(aujourdhui), 'Votre renouvellement est noté. Une nouvelle année s’ouvre.')}
						>J’ai renouvelé ma consécration</button
					>
				</section>
			{/if}

			{#if duMois}
				<section>
					<h2>La lecture du mois</h2>
					<p><a class="lecture-du-mois" href={lien(duMois)}>{beau(duMois.titre)}</a></p>
					<p class="petit">
						{LIVRES[duMois.recueil][0]}, <i>{LIVRES[duMois.recueil][1]}</i>, t. {['', 'I', 'II', 'III'][duMois.tome]}, p. {duMois.page} ; {duMois.minutes}
						minutes. Si vous le souhaitez.
					</p>
				</section>
			{/if}

			{#if !e.attente}
				<section>
					<h2>Ma consécration</h2>
					<p>
						Faite le {enClair(e.date)}. Prochain renouvellement à partir du {enClair(e.prochain)}.
					</p>
					{@render texteConsecration()}
				</section>
			{/if}
		{/if}

		{#each ouvertes as t, k (k)}
			<details class="reste">
				<summary>Les lectures du {ORDINAUX[k].toLowerCase()} tour</summary>
				<p class="petit">
					Douze par an, à lire quand on veut. Méditations {LIVRES[t.recueil][2]} ; le choix et l’ordre sont de l’app.
				</p>
				{#each t.lectures as groupe, v (v)}
					<h3>{VOIES[v].nom}</h3>
					<ol>
						{#each groupe as l (l.n)}<li><a href={lien(l)}>{beau(l.titre)}</a></li>{/each}
					</ol>
				{/each}
			</details>
		{/each}

		{#if e.phase === 'jardin'}
			<details class="reste" bind:open={corriger}>
				<summary>Régler</summary>
				{@render montrerPreparation()}
				{@render formulaireFaite('Ma consécration a eu lieu un autre jour')}
				{#if e.dernier}
					{@const an = e.dernier}
					<p>
						<button class="discret" onclick={() => dire(annulerRenouvellement(an), `Le renouvellement de ${an} est annulé.`)}
							>Annuler le renouvellement de {an}</button
						>
					</p>
				{/if}
				<p>
					<button class="discret" onclick={() => dire(noter({ date: null }), 'La date est retirée.')}>Retirer ma date du jardin</button>
				</p>
			</details>
		{/if}

		<details class="reste">
			<summary>D’où vient ce jardin</summary>
			<p>Montfort compare Marie à un arbre planté dans l’âme :</p>
			<blockquote>
				«&nbsp;Si Marie, qui est l’arbre de vie, est bien cultivée en notre âme par la fidélité aux pratiques de cette dévotion, elle
				portera son fruit en son temps, et son fruit n’est autre que Jésus-Christ.&nbsp;»<cite
					><i>Traité de la vraie dévotion à la Sainte-Vierge</i>, Gaume, 1843, p. 172</cite
				>
			</blockquote>
			<p>Les noms des trois tours viennent de lui :</p>
			<blockquote>
				«&nbsp;Heureuse une âme en qui Marie, l’Arbre de vie, est plantée ; plus heureuse celle en qui Elle a pu déjà croître et fleurir ;
				très-heureuse celle en qui Elle porte son fruit ; mais la plus heureuse de toutes est celle qui goûte et conserve son fruit jusqu’à
				la mort et dans les siècles des siècles.&nbsp;»<cite
					><i>Le Secret de Marie dévoilé à l’âme pieuse</i>, Montréal et Saint-Hyacinthe, avec imprimatur, p. 38</cite
				>
			</blockquote>
			<p>
				L’eau descend du pied de l’arbre. Il faut aller à Jésus par Marie, «&nbsp;notre médiatrice d’intercession&nbsp;», et au Père par
				Jésus, «&nbsp;notre médiateur de rédemption&nbsp;» (<i>Traité</i>, p. 65).
			</p>
			<p>
				Unir les trois voies, les années et l’arbre est un choix de l’app, comme les trois ans de chaque tour et les fleurs. C’est une image
				: elle ne mesure pas votre âme.
			</p>
		</details>
	{/if}
</main>

<style>
	h1:focus {
		outline: none;
	}
	.jardin-spirale {
		display: block;
		width: 100%;
		max-width: 25rem;
		height: auto;
		margin: 0 auto;
	}
	.annonce {
		margin: var(--hs-e3) 0 0;
		text-align: center;
		font-style: italic;
		color: var(--hs-encre-douce);
	}
	.annonce:empty {
		margin: 0;
	}
	.dit {
		text-align: center;
		margin-top: var(--hs-e5);
	}
	.dit p {
		margin: 0 auto var(--hs-e2);
		max-width: var(--hs-mesure);
		text-wrap: pretty;
	}
	.grand {
		font-family: var(--hs-titre);
		font-size: var(--hs-t3);
		line-height: 1.15;
	}
	.tour {
		color: var(--hs-rubrique);
	}
	section,
	.geste {
		margin-top: var(--hs-e6);
	}
	section h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e2);
	}
	.geste {
		padding-top: var(--hs-e5);
		border-top: var(--hs-cheveu) solid var(--hs-or);
	}
	blockquote {
		margin: var(--hs-e3) auto;
		max-width: var(--hs-mesure);
		font-style: italic;
		line-height: 1.5;
	}
	cite {
		display: block;
		margin-top: 4px;
		font-size: 1rem;
		font-style: normal;
		color: var(--hs-encre-douce);
	}
	cite i {
		font-style: italic;
	}
	.saisie {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--hs-e3);
		margin: var(--hs-e3) 0;
	}
	.saisie label {
		flex: 1 1 14rem;
		min-width: 0;
	}
	.lecture-du-mois {
		font-size: var(--hs-t2);
		line-height: 1.3;
	}
	li a,
	.lecture-du-mois {
		display: block;
		padding: 10px 0;
	}
	.geste button {
		margin-top: var(--hs-e5);
	}
	.reste {
		margin-top: var(--hs-e6);
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.reste + .reste {
		margin-top: 0;
	}
	.reste[open] {
		padding-bottom: var(--hs-e5);
	}
	.reste summary {
		padding: 12px 0;
		color: var(--hs-encre-douce);
		font-variant-caps: all-small-caps;
		letter-spacing: var(--hs-chasse-petites-cap);
	}
	.reste h3 {
		margin: var(--hs-e4) 0 0;
		font-size: var(--hs-t1);
	}
	.case-ligne {
		display: flex;
		gap: var(--hs-e3);
		align-items: center;
		min-height: 44px;
		margin: var(--hs-e3) 0;
	}
	.case-ligne span {
		font-family: var(--hs-lecture);
		font-size: var(--hs-t1);
		font-variant-caps: normal;
		text-transform: none;
		letter-spacing: normal;
		line-height: 1.4;
		color: var(--hs-encre);
	}
	.case-ligne input {
		flex: none;
		width: 22px;
		height: 22px;
	}
</style>
