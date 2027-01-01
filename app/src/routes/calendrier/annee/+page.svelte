<script lang="ts">
	import { tick } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { afterNavigate, goto, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import {
		datesPerso,
		ecart,
		estJeune,
		fetesParRang,
		moisCivils,
		nomCourt,
		plusJours,
		series,
		superpositions,
		temps,
		type GrandeFete
	} from '#lib/annee.ts';
	import { abstinenceDeLAnnee, anneeLiturgique, classe, MOIS_DEVOTION, NOMS_MOIS, teinte, type JourDeLAnnee } from '#lib/calendrier.ts';
	import { db } from '#lib/db.ts';
	import { lirePratiques } from '#lib/jardin.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import { vivant } from '#lib/live.ts';
	import { debutAnnee } from '#lib/roues-calcul.ts';
	import { sansDoublon } from '#lib/propre-de-france.ts';
	import type { FetePerso, Pratique } from '#lib/types.ts';

	/**
	 * Vue d'ensemble de l'année liturgique : mois par mois, ou roue de l'année. Toucher un jour l'ouvre.
	 * En tête, où l'on en est ; puis les mois, dont chaque case porte la couleur de son temps liturgique (ou, au choix, celle
	 * du jour). Les grandes fêtes sont nommées sous le mois, par rang. En page large, un mois tient sur une ligne et chaque
	 * dévotion a la sienne, nommée ; sous 900 px, le mois se range en semaines et les dévotions s'y déplient.
	 */
	const aujourdhui = $derived(jourCourant.date);
	const an = $derived(Number(page.url.searchParams.get('a') ?? debutAnnee(aujourdhui).getFullYear()));
	let jours = $state.raw<JourDeLAnnee[]>([]);
	let charge = $state(false);
	$effect(() => {
		const a = an;
		charge = false;
		anneeLiturgique(a).then((j) => {
			jours = j ?? [];
			charge = true;
		});
	});
	const pratiquesLues = vivant<Pratique[] | null>(() => lirePratiques(), null);
	const fetesLues = vivant<FetePerso[] | null>(() => db.fetes.toArray(), null);
	const pratiques = $derived($pratiquesLues ?? []);
	const fetes = $derived($fetesLues ?? []);

	const debut = $derived(jours[0]?.date ?? '');
	const fin = $derived(jours[jours.length - 1]?.date ?? '');
	const N = $derived(jours.length);
	const segments = $derived(jours.length ? temps(jours) : []);
	const mois = $derived(debut ? moisCivils(debut, fin) : []);
	const lesSeries = $derived(debut ? series(pratiques, debut, fin) : []);
	const couloirs = $derived(Math.max(0, ...lesSeries.map((s) => s.couloir + 1)));
	const doubles = $derived(superpositions(lesSeries));
	/** Une fête de France déjà nommée parmi les grandes fêtes du mois ne revient pas dans les dates personnelles. */
	const nommee = (d: string) => jours.find((j) => j.date === d && j.fete_propre && classe(j.rang) > 0);
	const dates = $derived(debut ? datesPerso(fetes, debut, fin).filter((x) => sansDoublon([x], nommee(x.date)).length) : []);
	/** La plage d'un temps blanc est teintée d'or pâle : blanche sur la page, elle passerait pour vide. */
	const champ = (couleur = 'vert') =>
		couleur === 'blanc' ? 'color-mix(in srgb, var(--hs-lit-or) 60%, var(--hs-lit-blanc))' : `var(--hs-lit-${couleur})`;
	/** La clé des cases « jour » : les valeurs de `teinte()`, l'or compris, que prend le blanc des fêtes de 1re classe. */
	const CLE_DES_COULEURS = [
		['blanc', 'blanc'],
		['or', 'or (blanc de 1re classe)'],
		...['rouge', 'vert', 'violet', 'rose', 'noir'].map((c) => [c, c])
	];
	const parDate = $derived(new Map(jours.map((j) => [j.date, j])));
	const ceJour = $derived(parDate.get(aujourdhui));
	const grandes = $derived(new Set(jours.filter((j) => classe(j.rang, true) === 1).map((j) => j.date)));
	const tempsDu = (d: string) => segments.find((s) => s.debut <= d && s.fin >= d);

	// une couleur par dévotion, dans l'ordre où elles apparaissent
	const PALETTE = [
		'var(--hs-rubrique)',
		'var(--hs-amethyste)',
		'var(--hs-or)',
		'var(--hs-vert)',
		'var(--hs-rose)',
		'var(--hs-or-texte)',
		'var(--hs-lapis)'
	];
	const couleurs = $derived(new Map([...new Set(lesSeries.map((s) => s.pratique))].map((id, i) => [id, PALETTE[i % PALETTE.length]])));
	const legende = $derived([...new Map(lesSeries.map((s) => [s.pratique, s])).values()]);

	/** Les superpositions, regroupées par dévotions qui se croisent : « A et B : 5, 7 et 21 septembre ». */
	const conflits = $derived.by(() => {
		const parNoms = new Map<string, string[]>();
		for (const d of [...doubles].sort()) {
			const noms = lesSeries
				.filter((s) => s.dates.includes(d))
				.map((s) => s.titre)
				.join(' et ');
			parNoms.set(noms, [...(parNoms.get(noms) ?? []), d]);
		}
		return [...parNoms].map(([noms, ds]) => ({ noms, dates: ds })).sort((a, b) => a.dates[0].localeCompare(b.dates[0]));
	});
	/** « 5, 7 et 21 septembre ; 2 octobre » ; une suite de jours devient « du 5 au 9 décembre ». */
	function enJours(ds: string[]): string {
		const plages: [string, string][] = [];
		for (const d of ds) {
			const der = plages[plages.length - 1];
			if (der && ecart(der[1], d) === 1) der[1] = d;
			else plages.push([d, d]);
		}
		return plages.map(([a, b]) => (a === b ? dateCourte(a) : `du ${dateCourte(a)} au ${dateCourte(b)}`)).join(', ');
	}
	// un seul formateur : la page écrit des centaines de dates
	const JOUR_ET_MOIS = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });
	const dateCourte = (d: string) => JOUR_ET_MOIS.format(new Date(d + 'T12:00:00'));

	let vue = $state<'frise' | 'roue'>('frise');
	try {
		if (localStorage.getItem('annee-vue') === 'roue') vue = 'roue';
	} catch {
		/* rien */
	}
	function choisir(v: 'frise' | 'roue') {
		vue = v;
		try {
			localStorage.setItem('annee-vue', v);
		} catch {
			/* rien */
		}
	}
	const etroit = new MediaQuery('max-width: 899px');

	// ---- couleur des cases : celle du temps liturgique (l'année se lit par grandes plages), ou celle de chaque jour
	let couleurDuJour = $state(false);
	try {
		couleurDuJour = localStorage.getItem('annee-couleur') === 'jour';
	} catch {
		/* rien */
	}
	function colorer(v: boolean) {
		couleurDuJour = v;
		try {
			localStorage.setItem('annee-couleur', v ? 'jour' : 'temps');
		} catch {
			/* rien */
		}
	}

	// ---- où l'on en est
	const tempsActuel = $derived(ceJour ? tempsDu(aujourdhui) : undefined);
	const prochaine = $derived(ceJour ? jours.find((j) => j.date > aujourdhui && classe(j.rang) === 1) : undefined);
	const dans = (d: string) => {
		const n = ecart(aujourdhui, d);
		return n === 1 ? 'demain' : `dans ${n} jours`;
	};
	const dateLongue = (d: string) =>
		new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
	async function allerAAujourdhui() {
		if (vue !== 'frise') choisir('frise');
		await allerAuMois(cleMois(aujourdhui));
		document.getElementById(`j-${aujourdhui}`)?.focus({ preventScroll: true });
	}

	// ---- clavier : un seul arrêt de tabulation par mois, les flèches vont d'un jour ou d'une semaine à l'autre
	let arret = $state<string | null>(null);
	const arretDuMois = (m: { debut: string; fin: string }) => [arret, aujourdhui].find((d) => d && d >= m.debut && d <= m.fin) ?? m.debut;
	function fleches(ev: KeyboardEvent) {
		const pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key];
		const d = (ev.target as HTMLElement).id.match(/^j-(.+)$/)?.[1];
		if (!pas || !d || ev.altKey || ev.ctrlKey || ev.metaKey) return;
		const v = plusJours(d, pas);
		if (!parDate.has(v)) return;
		ev.preventDefault();
		arret = v;
		document.getElementById(`j-${v}`)?.focus();
	}

	// ---- retour au même mois : le mois du jour ouvert reste dans l'adresse, et la page y revient une fois chargée
	const cleMois = (d: string) => d.slice(0, 7);
	function retenir(d: string) {
		const u = new URL(page.url.href);
		u.searchParams.set('a', String(an));
		u.searchParams.set('m', cleMois(d));
		replaceState(u, page.state);
	}
	function ouvrir(d: string) {
		retenir(d);
		goto(`/?date=${d}`);
	}
	async function allerAuMois(cle: string) {
		await tick();
		document.getElementById(`m-${cle}`)?.scrollIntoView({ block: 'start' });
	}
	let moisVoulu = $state<string | null>(null);
	afterNavigate(({ to }) => (moisVoulu = to?.url.searchParams.get('m') ?? null));
	// les dévotions, lues dans la base, allongent les mois : attendre qu'elles y soient
	$effect(() => {
		if (!charge || !$pratiquesLues || !$fetesLues || !moisVoulu) return;
		const m = moisVoulu;
		moisVoulu = null;
		if (vue === 'frise') allerAuMois(m);
	});

	const moisCourt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { month: 'short' });

	// ---- téléphone : ce que la frise trace, le mois l'écrit
	const jourSemaine = (d: string) => new Date(d + 'T12:00:00').getDay();
	const dansLeMois = (ds: string[], m: { debut: string; fin: string }) => ds.filter((d) => d >= m.debut && d <= m.fin);
	/** « 5 au 13 », « 2, 9 et 16 », « 21 » : les jours d'une série dans un mois. */
	function joursEcrits(ds: string[]): string {
		const n = ds.map((d) => Number(d.slice(8)));
		if (n.length > 2 && n[n.length - 1] - n[0] === n.length - 1) return `du ${n[0]} au ${n[n.length - 1]}`;
		return n.length > 1 ? `les ${n.slice(0, -1).join(', ')} et ${n[n.length - 1]}` : `le ${n[0]}`;
	}
	const devotionsDu = (m: { debut: string; fin: string }) =>
		legende
			.map((s) => ({
				s,
				ds: [...new Set(lesSeries.filter((x) => x.pratique === s.pratique).flatMap((x) => dansLeMois(x.dates, m)))].sort()
			}))
			.filter((x) => x.ds.length);

	// ---- le mois : ses temps, ses fêtes par rang, et en page large une ligne par dévotion
	const quantieme = (d: string) => Number(d.slice(8));
	const tempsDuMois = (m: { debut: string; fin: string }) =>
		segments
			.filter((s) => s.debut <= m.fin && s.fin >= m.debut)
			.map((s) => ({ s, a: s.debut > m.debut ? s.debut : m.debut, b: s.fin < m.fin ? s.fin : m.fin }));
	/** Suites de jours voisins : une neuvaine fait une barre, des samedis font des points. */
	function suites(ds: string[]): [number, number][] {
		const out: [number, number][] = [];
		for (const n of ds.map(quantieme)) {
			const der = out[out.length - 1];
			if (der && n === der[1] + 1) der[1] = n;
			else out.push([n, n]);
		}
		return out;
	}
	const joursDe = (f: GrandeFete) =>
		f.debut === f.fin
			? `${quantieme(f.debut)}`
			: `${quantieme(f.debut)}${f.debut.slice(5, 7) === f.fin.slice(5, 7) ? '' : ` ${moisCourt(f.debut)}`} – ${quantieme(f.fin)}`;
	const libelle = (j: JourDeLAnnee, perso: string[]) =>
		[
			`${dateCourte(j.date)} : ${j.office}`,
			j.couleur,
			...(grandes.has(j.date) ? ['1re classe'] : []),
			...(j.jeune_abstinence ? [j.jeune_abstinence.libelle.toLowerCase()] : []),
			...perso
		].join(', ');
	const joursDuMois = (m: { an: number; mois: number }) => new Date(m.an, m.mois, 0).getDate();

	// ---- roue : l'année en cercle, à partir du premier dimanche de l'Avent, en haut
	const angle = (i: number) => (i / N) * 2 * Math.PI - Math.PI / 2;
	const pt = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
	function arc(r1: number, r2: number, i0: number, i1: number): string {
		const a0 = angle(i0),
			a1 = angle(i1);
		const grand = i1 - i0 > N / 2 ? 1 : 0;
		return `M ${pt(r2, a0)} A ${r2} ${r2} 0 ${grand} 1 ${pt(r2, a1)} L ${pt(r1, a1)} A ${r1} ${r1} 0 ${grand} 0 ${pt(r1, a0)} Z`;
	}
	const idx = (d: string) => ecart(debut, d);
	const largeur = $derived(Math.min(9, 70 / Math.max(1, couloirs)));
	const rayonCouloir = (c: number) => 150 - c * (largeur + 2);
	function touche(ev: MouseEvent) {
		const svg = ev.currentTarget as SVGSVGElement;
		const r = svg.getBoundingClientRect();
		const x = ((ev.clientX - r.left) / r.width) * 420 - 210,
			y = ((ev.clientY - r.top) / r.height) * 420 - 210;
		if (Math.hypot(x, y) < 66) return;
		let a = Math.atan2(y, x) + Math.PI / 2;
		if (a < 0) a += 2 * Math.PI;
		const d = plusJours(debut, Math.min(N - 1, Math.floor((a / (2 * Math.PI)) * N)));
		// au doigt, un jour de la roue ne fait que 3 px : elle mène au mois, où l'on choisit le jour
		if (etroit.current) {
			choisir('frise');
			allerAuMois(cleMois(d));
		} else ouvrir(d);
	}
	const aujIdx = $derived(debut && aujourdhui >= debut && aujourdhui <= fin ? idx(aujourdhui) : -1);
</script>

<svelte:head><title>L’année — Hortus Sacrum</title></svelte:head>

<main class="ecran entree">
	<div class="vues" role="group" aria-label="Vue">
		<a class="bouton" href="/calendrier">Mois</a>
		<a class="bouton" href="/calendrier/semaine">Semaine</a>
		<span class="bouton actif" aria-current="page">Année</span>
	</div>

	<div class="tete-page">
		<p class="etiquette">Année liturgique</p>
		<h1 class="chiffres-alignes">
			<a class="pas" href="/calendrier/annee?a={an - 1}" aria-label="Année précédente"><Icone nom="retour" taille={18} /></a>
			{an}-{an + 1}
			<a class="pas" href="/calendrier/annee?a={an + 1}" aria-label="Année suivante"><Icone nom="chevron" taille={18} /></a>
		</h1>
		{#if debut}<p class="petit">
				Du premier dimanche de l’Avent ({dateCourte(debut)}
				{debut.slice(0, 4)}) au {dateCourte(fin)}
				{fin.slice(0, 4)}.
			</p>{/if}
	</div>

	{#if charge && !jours.length}
		<p class="centre">Le calendrier de cette année n’est pas encore généré. <a href="/calendrier/annee">Revenir à l’année en cours</a></p>
	{:else if jours.length}
		{#if ceJour}
			<section class="ici" aria-label="Aujourd’hui">
				<p class="ici-date">Aujourd’hui, {dateLongue(aujourdhui).replace(/ \d{4}$/, '')}</p>
				<p class="ici-office"><a href="/?date={aujourdhui}" onclick={() => retenir(aujourdhui)}>{ceJour.office}</a></p>
				<p class="ici-temps">
					{#if tempsActuel}<span class="carre" style="--c: {champ(tempsActuel.couleur)}" aria-hidden="true"
						></span>{tempsActuel.titre}{tempsActuel.fin === aujourdhui
							? ', dernier jour'
							: `, jusqu’au ${dateCourte(tempsActuel.fin)}`}.{/if}
					{#if prochaine}<br />Prochaine fête de 1re classe : {prochaine.office}, {dans(prochaine.date)}.{/if}
				</p>
				<button onclick={allerAAujourdhui}>Voir ce jour dans l’année</button>
			</section>
		{:else}
			<p class="centre"><a class="bouton" href="/calendrier/annee">Revenir à l’année en cours</a></p>
		{/if}

		<div class="choix" role="group" aria-label="Forme">
			<button aria-pressed={vue === 'frise'} onclick={() => choisir('frise')}>Mois par mois</button>
			<button aria-pressed={vue === 'roue'} onclick={() => choisir('roue')}>Roue</button>
		</div>

		{#if vue === 'frise'}
			<nav class="sauts" aria-label="Aller à un mois">
				{#each mois as m, i (m.debut)}
					{#if m.an !== mois[i - 1]?.an}<span class="annee-civile chiffres-alignes">{m.an}</span>{/if}
					<a
						href="#m-{cleMois(m.debut)}"
						aria-label="{NOMS_MOIS[m.mois]} {m.an}"
						aria-current={cleMois(aujourdhui) === cleMois(m.debut) ? 'date' : undefined}
						>{moisCourt(m.debut)}
						<span class="ruban" aria-hidden="true"
							>{#each tempsDuMois(m) as { s, a, b } (s.debut)}<i style="--c: {champ(s.couleur)}; flex-grow: {ecart(a, b) + 1}"
								></i>{/each}</span
						></a
					>
				{/each}
			</nav>
			{#snippet lesTemps()}
				<ul>
					{#each segments as s (s.debut)}
						<li aria-current={s === tempsActuel ? 'date' : undefined}>
							<a href="#m-{cleMois(s.debut)}"
								><span class="carre" style="--c: {champ(s.couleur)}" aria-hidden="true"></span><span
									>{s.titre}
									<span class="petit">{dateCourte(s.debut)} – {dateCourte(s.fin)}{s === tempsActuel ? ', en ce moment' : ''}</span></span
								></a
							>
						</li>
					{/each}
				</ul>
			{/snippet}
			{#if etroit.current}
				<details class="les-temps">
					<summary>Les temps liturgiques et leurs dates</summary>
					{@render lesTemps()}
				</details>
			{:else}
				<section class="les-temps" aria-label="Les temps liturgiques et leurs dates">{@render lesTemps()}</section>
			{/if}

			<div class="lire">
				<div class="choix" role="group" aria-label="Couleur des cases">
					<span class="petit">Couleur des cases :</span>
					<button aria-pressed={!couleurDuJour} onclick={() => colorer(false)}>temps</button>
					<button aria-pressed={couleurDuJour} onclick={() => colorer(true)}>jour</button>
				</div>
				<ul class="cle" aria-label="Signes">
					{#if ceJour}<li><span class="signe auj" aria-hidden="true"></span>aujourd’hui</li>{/if}
					<li><span class="signe grande" aria-hidden="true"></span>1re classe</li>
					<li><span class="signe"><span class="jeune" aria-hidden="true"></span></span>jeûne</li>
					{#if dates.length}<li><span class="or" aria-hidden="true">✦</span> mes dates</li>{/if}
					{#if couleurDuJour}
						{#each CLE_DES_COULEURS as [c, nom] (c)}
							<li><span class="carre" style="--c: var(--hs-lit-{c})" aria-hidden="true"></span>{nom}</li>
						{/each}
					{/if}
				</ul>
				<p class="petit">{abstinenceDeLAnnee(jours)}</p>
			</div>

			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div class="frise" class:couleur-du-jour={couleurDuJour} onkeydown={fleches}>
				{#each mois as m (m.debut)}
					{@const n = joursDuMois(m)}
					{@const fetesDuMois = fetesParRang(jours.filter((j) => j.date >= m.debut && j.date <= m.fin))}
					{@const devotions = devotionsDu(m)}
					<section class="mois" id="m-{cleMois(m.debut)}" style="--n: {n}">
						<h2>
							<span class="nom">{NOMS_MOIS[m.mois]} <span class="chiffres-alignes">{m.an}</span></span>
							<span class="devotion">{MOIS_DEVOTION[m.mois]?.nom}</span>
						</h2>
						<ul class="bande">
							{#each tempsDuMois(m) as { s, a, b } (s.debut)}
								<li style="--c: {champ(s.couleur)}; grid-column: {quantieme(a)} / {quantieme(b) + 1}" title={s.titre}>
									{nomCourt(s.titre)}{#if a === s.debut && a !== m.debut}<span class="borne">&nbsp;dès le {quantieme(a)}</span
										>{:else if b === s.fin && b !== m.fin}<span class="borne">&nbsp;jusqu’au {quantieme(b)}</span>{/if}
								</li>
							{/each}
						</ul>
						<div class="semaine" aria-hidden="true">
							{#each ['D', 'L', 'M', 'M', 'J', 'V', 'S'] as x, i (i)}<span>{x}</span>{/each}
						</div>
						<div class="grille" role="group" aria-label="Jours de {NOMS_MOIS[m.mois].toLowerCase()} {m.an}">
							{#each Array(n) as _, k (k)}
								{@const d = `${cleMois(m.debut)}-${String(k + 1).padStart(2, '0')}`}
								{@const j = parDate.get(d)}
								{#if j}
									{@const perso = dates.filter((x) => x.date === d).map((x) => x.titre)}
									<a
										class="jour"
										id="j-{d}"
										href="/?date={d}"
										tabindex={arretDuMois(m) === d ? 0 : -1}
										style="--c: {couleurDuJour ? teinte(j) : champ(tempsDu(d)?.couleur)}; --col: {jourSemaine(d) + 1}; --premier: {k + 1}"
										onclick={() => retenir(d)}
										aria-current={d === aujourdhui ? 'date' : undefined}
										class:dim={jourSemaine(d) === 0}
										class:grande={grandes.has(d)}
										class:auj={d === aujourdhui}
										title="{dateCourte(d)} — {j.office}, {j.couleur}"
										aria-label={libelle(j, perso)}
									>
										<span>{k + 1}</span>
										{#if couleurDuJour}<span class="couleur">{j.couleur}</span>{/if}
										{#if estJeune(j)}<i class="jeune" aria-hidden="true"></i>{/if}
										{#if perso.length}<i class="perso" aria-hidden="true">✦</i>{/if}
									</a>
								{/if}
							{/each}
						</div>
						<div class="fetes">
							{#if fetesDuMois.premiere.length}
								<ul class="premiere" aria-label="Fêtes de 1re classe">
									{#each fetesDuMois.premiere as f (f.debut)}
										<li>
											<a href="/?date={f.debut}" onclick={() => retenir(f.debut)}
												><span class="q chiffres-alignes">{joursDe(f)}</span> <span>{f.titre}</span></a
											>
										</li>
									{/each}
								</ul>
							{/if}
							{#if fetesDuMois.deuxieme.length}
								<p class="deuxieme">
									<span class="pc">2e classe</span>
									{#each fetesDuMois.deuxieme as f, i (f.debut)}{i ? ' · ' : ''}<a href="/?date={f.debut}" onclick={() => retenir(f.debut)}
											>{quantieme(f.debut)}&nbsp;{f.titre}</a
										>{/each}
								</p>
							{/if}
							{#each dates.filter((x) => x.date >= m.debut && x.date <= m.fin) as x (x.id + x.date)}
								<p class="date-perso"><span class="or" aria-hidden="true">✦</span> {quantieme(x.date)} {x.titre}</p>
							{/each}
						</div>
						{#if devotions.length && etroit.current}
							<details class="devotions">
								<summary>Mes dévotions du mois ({devotions.length})</summary>
								<ul>
									{#each devotions as { s, ds } (s.pratique)}<li>{s.titre}, {joursEcrits(ds)}</li>{/each}
								</ul>
							</details>
						{:else if devotions.length}
							<ul class="pistes" aria-label="Mes dévotions du mois">
								{#each devotions as { s, ds } (s.pratique)}
									<li>
										<a href="/devotions/{encodeURIComponent(s.pratique)}" title={s.titre} aria-label="{s.titre}, {joursEcrits(ds)}"
											><span>{s.titre}</span></a
										>
										<span class="piste" aria-hidden="true"
											>{#each suites(ds) as [a, b] (a)}<i class:point={a === b} style="grid-column: {a} / {b + 1}"></i>{/each}</span
										>
									</li>
								{/each}
							</ul>
						{/if}
					</section>
				{/each}
			</div>
		{:else}
			<figure class="roue">
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
				<svg viewBox="-210 -210 420 420" role="img" aria-label="La roue de l’année {an}-{an + 1}" onclick={touche}>
					<!-- mois -->
					{#each mois as m, i (m.debut)}
						{@const mid = angle((idx(m.debut) + idx(m.fin) + 1) / 2)}
						<path d={arc(184, 200, idx(m.debut), idx(m.fin) + 1)} class="anneau-mois" class:pair={i % 2 === 0} />
						{#if idx(m.fin) - idx(m.debut) > 8}
							<text
								x={190 * Math.cos(mid)}
								y={190 * Math.sin(mid)}
								class="nom-mois"
								transform="rotate({(mid * 180) / Math.PI + 90} {190 * Math.cos(mid)} {190 * Math.sin(mid)})">{moisCourt(m.debut)}</text
							>
						{/if}
					{/each}
					<!-- temps liturgiques -->
					{#each segments as s (s.debut)}
						<path d={arc(162, 182, idx(s.debut), idx(s.fin) + 1)} style="fill: {champ(s.couleur)}" class="temps"
							><title>{s.titre}</title></path
						>
					{/each}
					<!-- grandes fêtes -->
					{#each [...grandes] as d (d)}
						<circle cx={158 * Math.cos(angle(idx(d) + 0.5))} cy={158 * Math.sin(angle(idx(d) + 0.5))} r="1.8" class="grande" />
					{/each}
					<!-- dévotions -->
					{#each lesSeries as s (s.pratique + s.debut)}
						{@const r = rayonCouloir(s.couloir)}
						{#if s.dates.length < ecart(s.debut, s.fin) + 1}
							<path
								d={arc(r - largeur / 2 - 0.6, r - largeur / 2 + 0.6, idx(s.debut), idx(s.fin) + 1)}
								style="fill: {couleurs.get(s.pratique)}"
								opacity="0.35"
							/>
							{#each s.dates as d (d)}<circle
									cx={(r - largeur / 2) * Math.cos(angle(idx(d) + 0.5))}
									cy={(r - largeur / 2) * Math.sin(angle(idx(d) + 0.5))}
									r={Math.min(3, largeur / 2)}
									style="fill: {couleurs.get(s.pratique)}"
								/>{/each}
						{:else}
							<path d={arc(r - largeur, r, idx(s.debut), idx(s.fin) + 1)} style="fill: {couleurs.get(s.pratique)}"
								><title>{s.titre}</title></path
							>
						{/if}
					{/each}
					<!-- dates personnelles -->
					{#each dates as x (x.id + x.date)}
						<text x={206 * Math.cos(angle(idx(x.date) + 0.5))} y={206 * Math.sin(angle(idx(x.date) + 0.5)) + 3} class="etoile"
							>✦<title>{x.titre}</title></text
						>
					{/each}
					<!-- aujourd'hui -->
					{#if aujIdx >= 0}
						<line x1="0" y1="0" x2={200 * Math.cos(angle(aujIdx + 0.5))} y2={200 * Math.sin(angle(aujIdx + 0.5))} class="aiguille" />
						<circle cx="0" cy="0" r="3" class="moyeu" />
					{/if}
					<circle r="66" class="centre-roue" />
					<text y="-14" class="centre-titre">Annus Domini</text>
					<text y="8" class="centre-an">{an}-{an + 1}</text>
					{#if aujIdx >= 0}<text y="26" class="centre-temps">{nomCourt(tempsDu(aujourdhui)?.titre ?? '').replace('Temps ', '')}</text>{/if}
				</svg>
				<figcaption class="petit">
					Le premier dimanche de l’Avent est en haut ; l’année tourne dans le sens des aiguilles d’une montre. {etroit.current
						? 'Toucher la roue mène à ce mois.'
						: 'Toucher la roue ouvre ce jour.'}
				</figcaption>
			</figure>
		{/if}

		<section class="legende">
			<Ornement nom="fleuron" />
			<h2 class="pc">{vue === 'roue' ? 'Légende' : 'Toute l’année'}</h2>
			{#if vue === 'roue'}
				<ul class="temps-liste">
					{#each segments as s (s.debut)}<li>
							<span class="carre" style="--c: {champ(s.couleur)}"></span>{s.titre}
							<span class="petit">({dateCourte(s.debut)} – {dateCourte(s.fin)})</span>
						</li>{/each}
				</ul>
			{/if}
			{#if legende.length}
				<details class="conflits" open={vue === 'roue'}>
					<summary><span class="pc">Mes dévotions, d’un bout à l’autre</span> <span class="petit">({legende.length})</span></summary>
					<ul>
						{#each legende as s (s.pratique)}
							<li>
								{#if vue === 'roue'}<span class="pastille" style="--c: {couleurs.get(s.pratique)}"></span>{/if}<a
									href="/devotions/{encodeURIComponent(s.pratique)}">{s.titre}</a
								>
								<span class="petit"
									>— {lesSeries
										.filter((x) => x.pratique === s.pratique)
										.map((x) => (x.debut === x.fin ? dateCourte(x.debut) : `${dateCourte(x.debut)} – ${dateCourte(x.fin)}`))
										.join(' ; ')}</span
								>
							</li>
						{/each}
					</ul>
				</details>
			{:else}
				<p class="petit">Aucune dévotion à jours comptés cette année (neuvaine, trentain, 33 jours…) : elles apparaîtront ici.</p>
			{/if}
			{#if conflits.length}
				<details class="conflits">
					<summary
						><span class="pc rub">Superpositions</span>
						<span class="petit">({doubles.size} jour{doubles.size > 1 ? 's' : ''} où deux dévotions se croisent)</span></summary
					>
					<ul>
						{#each conflits as c (c.noms)}<li><strong>{c.noms}</strong> : {enJours(c.dates)}</li>{/each}
					</ul>
				</details>
			{/if}
			{#if dates.length}
				<h3 class="pc">Mes dates</h3>
				<ul>
					{#each dates as x (x.id + x.date)}<li><span class="or">✦</span> {dateCourte(x.date)} : {x.titre}</li>{/each}
				</ul>
			{/if}
		</section>
	{/if}
</main>

<style>
	.ecran {
		max-width: 46rem;
		margin: 0 auto;
		padding: var(--hs-e6) var(--hs-marge-mobile) var(--hs-e7);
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
	.tete-page {
		text-align: center;
	}
	h1 {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--hs-e3);
	}
	.pas {
		display: inline-grid;
		place-items: center;
		width: 34px;
		height: 34px;
		color: var(--hs-or-texte);
	}
	.choix {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: var(--hs-e2);
	}
	.vues .bouton,
	.choix button,
	.pas {
		min-height: 44px;
		min-width: 44px;
	}
	.centre {
		text-align: center;
	}
	.carre {
		display: inline-block;
		flex: none;
		width: 14px;
		height: 14px;
		margin-right: 8px;
		vertical-align: -2px;
		background: var(--c);
		border: 1px solid var(--hs-encre-douce);
	}

	/* ---- où l'on en est ---- */
	.ici {
		max-width: 30rem;
		margin: var(--hs-e5) auto;
		padding: var(--hs-e4);
		border: 1px solid var(--hs-rubrique);
		text-align: center;
	}
	.ici p {
		margin: 0;
	}
	.ici-date {
		color: var(--hs-rubrique);
	}
	.ici-office {
		font-family: var(--hs-titre);
		font-size: 1.5rem;
		line-height: 1.2;
		text-wrap: balance;
	}
	.ici-office a {
		color: inherit;
		text-decoration: none;
	}
	.ici-temps {
		font-size: 1rem;
		text-wrap: balance;
	}
	.ici button {
		min-height: 44px;
		margin-top: var(--hs-e3);
	}

	/* ---- aller à un mois : l'année entière en miniature, chaque mois souligné de ses temps ---- */
	.sauts {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: var(--hs-e1);
		margin-top: var(--hs-e5);
	}
	.sauts > * {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 5px;
		min-height: 46px;
		font-size: 1rem;
		line-height: 1.1;
	}
	.sauts a {
		color: var(--hs-encre);
		text-decoration: none;
	}
	.annee-civile {
		font-weight: 600;
		color: var(--hs-or-texte);
	}
	.sauts [aria-current] {
		outline: 2px solid var(--hs-rubrique);
		font-weight: 600;
	}
	.ruban {
		display: flex;
		width: calc(100% - 12px);
		height: 8px;
		border: 1px solid var(--hs-encre-douce);
	}
	.ruban i {
		flex: 1 1 0;
		background: var(--c);
	}
	.les-temps {
		margin-top: var(--hs-e3);
	}
	summary {
		cursor: pointer;
		min-height: 44px;
		align-content: center;
	}
	summary::after {
		content: '';
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-left: 10px;
		vertical-align: 3px;
		border: solid var(--hs-rubrique);
		border-width: 0 1.5px 1.5px 0;
		transform: rotate(45deg);
	}
	details[open] > summary::after {
		transform: translateY(4px) rotate(225deg);
	}
	.les-temps:not(details) {
		margin-top: var(--hs-e4);
	}
	.les-temps ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		column-gap: var(--hs-e5);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.les-temps a {
		display: flex;
		align-items: center;
		min-height: 44px;
		line-height: 1.25;
		color: inherit;
		text-decoration: none;
	}
	.les-temps li a .petit {
		display: block;
	}
	.les-temps [aria-current] {
		font-weight: 600;
	}
	a:hover {
		text-decoration: underline;
	}

	/* ---- lire les cases ---- */
	.lire {
		display: grid;
		justify-items: center;
		gap: var(--hs-e2);
		margin-top: var(--hs-e4);
		padding-top: var(--hs-e4);
		border-top: 1px solid var(--hs-or-trait);
	}
	.lire p {
		margin: 0;
		text-align: center;
	}
	.cle {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--hs-e1) var(--hs-e4);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 1rem;
	}
	.signe {
		display: inline-grid;
		place-items: center;
		width: 18px;
		height: 18px;
		margin-right: 6px;
		vertical-align: -3px;
		border: 1px solid var(--hs-or-trait);
	}

	/* ---- les mois, rangés en semaines ---- */
	.frise {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--hs-e7) var(--hs-e6);
		margin-top: var(--hs-e6);
	}
	.mois {
		min-width: 0;
		scroll-margin-top: calc(var(--hs-e5) + env(safe-area-inset-top));
	}
	.mois h2 {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--hs-e3);
		margin: 0 0 var(--hs-e2);
		font-family: var(--hs-titre);
		font-size: 1.6rem;
		line-height: 1.15;
		font-weight: 500;
		font-style: normal;
		text-transform: none;
		letter-spacing: 0;
	}
	.devotion {
		font-style: italic;
		color: var(--hs-encre-douce);
		font-size: 1.05rem;
	}
	.bande {
		display: flex;
		flex-wrap: wrap;
		gap: var(--hs-e1);
		margin: 0 0 var(--hs-e2);
		padding: 0;
		list-style: none;
	}
	.bande li {
		flex: 1 1 auto;
		padding: 1px 8px;
		background: color-mix(in srgb, var(--c) var(--force-dim), var(--hs-fond));
		border: 1px solid color-mix(in srgb, var(--hs-or) 50%, transparent);
		font-size: 0.95rem;
		line-height: 1.4;
	}
	.frise {
		--force: 26%;
		--force-dim: 41%;
	}
	.semaine,
	.grille {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 2px;
	}
	.semaine {
		margin-bottom: 2px;
		text-align: center;
		font-size: 0.85rem;
		color: var(--hs-encre-douce);
	}
	.jour {
		position: relative;
		grid-column: var(--col);
		display: grid;
		place-content: center;
		place-items: center;
		min-height: 46px;
		background: color-mix(in srgb, var(--c) var(--force), var(--hs-fond));
		border: 1px solid color-mix(in srgb, var(--hs-or) 35%, transparent);
		color: var(--hs-encre);
		text-decoration: none;
		font-size: 1.1rem;
		line-height: 1.1;
		font-variant-numeric: lining-nums;
	}
	.jour:hover {
		text-decoration: none;
		border-color: var(--hs-rubrique);
	}
	.jour .couleur {
		font-size: 0.75rem;
	}
	.jour.dim {
		background: color-mix(in srgb, var(--c) var(--force-dim), var(--hs-fond));
		font-weight: 600;
	}
	.jour.grande {
		font-weight: 600;
	}
	.jour.grande,
	.signe.grande {
		box-shadow: inset 0 0 0 2px var(--hs-or-texte);
	}
	.jour.auj,
	.signe.auj {
		background: var(--hs-rubrique);
		color: var(--hs-fond);
		font-weight: 600;
	}
	.jour:focus-visible {
		z-index: 2;
	}
	/* jeûne : un anneau vide sous le chiffre */
	.jeune {
		width: 8px;
		height: 8px;
		border: 1.5px solid currentColor;
		border-radius: 50%;
	}
	.jour .jeune {
		position: absolute;
		top: calc(50% + 0.5em);
		left: calc(50% - 4px);
	}
	.couleur-du-jour .jour .jeune {
		left: auto;
		top: 4px;
		right: 4px;
	}
	.perso {
		position: absolute;
		top: 1px;
		left: 3px;
		font-style: normal;
		font-size: 0.75rem;
	}
	.or {
		color: var(--hs-or-texte);
		font-style: normal;
	}

	/* ---- les fêtes, nommées par rang ---- */
	.fetes {
		margin-top: var(--hs-e2);
	}
	.fetes a {
		color: inherit;
		text-decoration: none;
	}
	.premiere {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.premiere a {
		display: flex;
		gap: var(--hs-e2);
		align-items: baseline;
		padding: 5px 0;
		line-height: 1.25;
	}
	.premiere .q {
		flex: none;
		min-width: 1.6rem;
		font-weight: 600;
		color: var(--hs-rubrique);
	}
	.deuxieme {
		margin: var(--hs-e1) 0 0;
		font-size: 0.95rem;
		line-height: 1.65;
		color: var(--hs-encre-douce);
	}
	.deuxieme .pc {
		margin-right: 4px;
	}
	.date-perso {
		margin: var(--hs-e1) 0 0;
		font-style: italic;
	}
	.devotions {
		margin-top: var(--hs-e1);
	}
	.devotions summary {
		font-size: 0.95rem;
	}
	.devotions ul {
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.95rem;
	}
	.devotions li {
		padding: 2px 0;
	}

	.roue {
		margin: var(--hs-e4) auto 0;
		max-width: 520px;
		text-align: center;
	}
	.roue svg {
		width: 100%;
		height: auto;
		cursor: pointer;
	}
	.anneau-mois {
		fill: color-mix(in srgb, var(--hs-or) 10%, var(--hs-fond));
		stroke: var(--hs-or-trait);
		stroke-width: 0.5;
	}
	.anneau-mois.pair {
		fill: color-mix(in srgb, var(--hs-or) 22%, var(--hs-fond));
	}
	.nom-mois {
		font-family: var(--hs-interface);
		font-size: 10px;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		fill: var(--hs-encre-douce);
		text-anchor: middle;
		dominant-baseline: middle;
	}
	.temps {
		stroke: var(--hs-fond);
		stroke-width: 0.6;
		opacity: 0.85;
	}
	circle.grande {
		fill: var(--hs-or);
	}
	.etoile {
		font-size: 9px;
		fill: var(--hs-or-texte);
		text-anchor: middle;
	}
	.aiguille {
		stroke: var(--hs-rubrique);
		stroke-width: 1.4;
	}
	.moyeu {
		fill: var(--hs-rubrique);
	}
	.centre-roue {
		fill: var(--hs-fond);
		stroke: var(--hs-or-trait);
		stroke-width: 0.8;
	}
	.centre-titre {
		font-family: var(--hs-interface);
		font-size: 10px;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		fill: var(--hs-or-texte);
		text-anchor: middle;
	}
	.centre-an {
		font-family: var(--hs-titre);
		font-size: 17px;
		fill: var(--hs-encre);
		text-anchor: middle;
	}
	.centre-temps {
		font-family: var(--hs-titre);
		font-style: italic;
		font-size: 11px;
		fill: var(--hs-encre-douce);
		text-anchor: middle;
	}

	.legende {
		margin-top: var(--hs-e6);
	}
	.legende h2 {
		text-align: center;
		font-size: 0.85rem;
		margin: var(--hs-e3) 0;
	}
	.legende h3 {
		font-size: 0.8rem;
		margin: var(--hs-e4) 0 var(--hs-e2);
	}
	.legende ul {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 4px;
	}
	.conflits {
		margin-top: var(--hs-e4);
	}
	.conflits summary {
		cursor: pointer;
	}
	.conflits ul {
		margin-top: var(--hs-e2);
	}
	.conflits strong {
		font-weight: 600;
	}
	.pastille {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--c);
		margin-right: 8px;
		vertical-align: baseline;
	}

	/* ---- page large : un mois par ligne, le nom des dévotions dans la marge ---- */
	@media (min-width: 900px) {
		.ecran {
			max-width: 72rem;
		}
		.sauts {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
		}
		.frise {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--hs-e6);
		}
		.mois {
			display: grid;
			grid-template-columns: 13rem minmax(0, 1fr);
			column-gap: var(--hs-e4);
			padding-top: var(--hs-e4);
			border-top: 1px solid var(--hs-or-trait);
		}
		.mois h2 {
			grid-row: 1 / 3;
			display: block;
			margin: 0;
		}
		.nom,
		.devotion {
			display: block;
		}
		.fetes {
			grid-column: 2;
		}
		.semaine,
		.borne,
		.jour .couleur {
			display: none;
		}
		.bande,
		.grille,
		.piste {
			display: grid;
			grid-template-columns: repeat(31, minmax(0, 1fr));
			gap: 2px;
		}
		.bande {
			margin-bottom: 2px;
		}
		.bande li {
			padding: 1px 6px;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		.jour {
			grid-column: auto;
			min-height: 40px;
			font-size: 0.95rem;
		}
		.grille .jour:first-child {
			grid-column-start: var(--premier);
		}
		.jour .jeune,
		.couleur-du-jour .jour .jeune {
			top: calc(50% + 0.5em);
			right: auto;
			left: calc(50% - 4px);
		}
		.jour .perso {
			top: -4px;
			left: 1px;
		}
		.premiere {
			display: flex;
			flex-wrap: wrap;
			gap: 0 var(--hs-e5);
		}
		.premiere .q {
			min-width: 0;
		}
		.pistes {
			grid-column: 1 / -1;
			margin: var(--hs-e2) 0 0;
			padding: 0;
			list-style: none;
		}
		.pistes li {
			display: grid;
			grid-template-columns: 13rem minmax(0, 1fr);
			column-gap: var(--hs-e4);
			align-items: center;
		}
		.pistes a {
			display: flex;
			min-height: 24px;
			align-items: center;
			color: var(--hs-encre-douce);
			font-size: 0.9rem;
			line-height: 1.2;
			text-decoration: none;
		}
		.pistes a span {
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
		}
		.pistes li:hover {
			background: color-mix(in srgb, var(--hs-or) 12%, transparent);
		}
		.piste {
			border-bottom: 1px dotted color-mix(in srgb, var(--hs-encre-douce) 40%, transparent);
			height: 13px;
			align-items: center;
		}
		.piste i {
			height: 8px;
			margin-bottom: -13px;
			background: var(--hs-rubrique);
		}
		.piste i.point {
			justify-self: center;
			width: 8px;
			border-radius: 50%;
		}
	}
	@media (max-width: 899px) {
		.nom-mois {
			font-size: 14.5px;
			letter-spacing: 0;
			text-transform: none;
		}
		.centre-titre,
		.centre-temps {
			font-size: 14.5px;
			letter-spacing: 0;
			text-transform: none;
		}
	}
	/* très petit écran : la grille prend les marges, pour garder des cases de 44 px */
	@media (max-width: 359px) {
		.semaine,
		.grille {
			gap: 0;
			margin-inline: calc(6px - var(--hs-marge-mobile));
		}
	}
	/* imprimée, la page montre ce qui est replié à l'écran */
	@media print {
		details::details-content {
			content-visibility: visible;
			block-size: auto;
		}
	}
</style>
