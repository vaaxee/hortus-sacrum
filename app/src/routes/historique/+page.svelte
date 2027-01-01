<script lang="ts">
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { fetesDes, iso, type FetesCelebrees } from '#lib/calendrier.ts';
	import { db } from '#lib/db.ts';
	import Ornement from '#lib/design/Ornement.svelte';
	import { vivant } from '#lib/live.ts';
	import { occurrences } from '#lib/pratiques.ts';
	import type { Coche, Fait, FetePerso, Pratique } from '#lib/types.ts';
	import { ancienneListe } from '#lib/programme/bascule.ts';
	import { recitations } from '#lib/programme/bilan.ts';
	import { chargerProgramme } from '#lib/programme/charger.ts';
	import { journee } from '#lib/programme/journee.ts';
	import { datesDuProfil } from '#lib/programme/quand.ts';
	import { planEcarte } from '#lib/choix.ts';
	import { garde } from '#lib/rangs.ts';
	import { lireReponses, reponsesDuJour, seuilVecu, type ProfilReponses } from '#lib/reponses.ts';
	import { traduireCoche } from '#lib/programme/migration.ts';
	import type { Ligne, Programme, ReglageProgramme } from '#lib/programme/types.ts';
	import { combatDuJour, type CombatExamen } from '#lib/examen/carnet.ts';

	/** Historique : régularité de chaque pratique du programme et grille de constance, depuis le premier jour coché. */
	const coches = vivant(() => db.coches.toArray(), [] as Coche[]);
	const faits = vivant(() => db.faits.toArray(), [] as Fait[]);
	const pratiques = vivant(() => db.pratiques.toArray(), [] as Pratique[]);

	let semaines = $state(12);
	const J = 86400000;
	const auj = $derived(new Date(jourCourant.date + 'T12:00:00'));
	// la grille finit le dimanche de la semaine en cours ; on remonte de N semaines
	const finGrille = $derived(new Date(auj.getTime() + ((7 - auj.getDay()) % 7) * J));
	const jours = $derived(Array.from({ length: semaines * 7 }, (_, i) => iso(new Date(finGrille.getTime() - (semaines * 7 - 1 - i) * J))));
	const premier = $derived([...$coches.map((c) => c.date), ...$faits.map((f) => f.date)].sort()[0]);
	const compte = (d: string) => !!premier && d >= premier && d <= iso(auj);

	// la journée de chaque jour, calculée par le programme unique ; les anciennes coches sont traduites vers ses lignes
	let programme = $state.raw<Programme | null>(null);
	chargerProgramme().then((p) => (programme = p));
	const reglages = vivant(() => db.programme.toArray(), [] as ReglageProgramme[]);
	const examens = vivant(() => db.examens.toArray(), [] as CombatExamen[]);
	// dates du profil et réponses, comme sur Aujourd'hui ; une réponse ne vaut qu'à partir de son jour : les jours d'avant
	// gardent leur journée, sans ligne « manquée » après coup
	const fetesPerso = vivant(() => db.fetes.toArray(), [] as FetePerso[]);
	const profil = $derived(datesDuProfil($fetesPerso));
	const reponses = vivant(lireReponses, undefined as ProfilReponses | undefined);
	let personnels = $state.raw(new Set<string>());
	ancienneListe().then((l) => (personnels = new Set(l.filter((e) => e.origine === 'personnel').map((e) => e.id))));
	const idsPratiques = $derived(new Set($pratiques.map((p) => p.id)));
	// fêtes transférées (neuvaine de l'Annonciation) : leurs dates viennent du calendrier
	let fetes = $state.raw<FetesCelebrees>({});
	$effect(() => {
		const aLire = jours.filter(compte);
		let courant = true;
		fetesDes(aLire).then((f) => courant && (fetes = f));
		return () => (courant = false);
	});
	/** Lignes prévues chaque jour (sans les pratiques du plan, suivies plus bas). */
	const prevues = $derived.by(() => {
		const m = new Map<string, Ligne[]>();
		if (!programme) return m;
		for (const d of jours) {
			if (!compte(d)) continue;
			const dites = reponsesDuJour($reponses, d);
			const jr = journee(programme, {
				jour: { date: d, fetes },
				pratiques: $pratiques,
				reglages: $reglages,
				profil,
				examenActif: !!combatDuJour($examens, d),
				reponses: dites
			});
			m.set(
				d,
				// une prière laissée par le temps choisi ce jour-là n'est pas manquée ; dite quand même, elle compte
				jr.lignes.filter((l) => !idsPratiques.has(l.id) && (garde(l.rang ?? 'pia', seuilVecu($reponses, d)) || fait(l, d)))
			);
		}
		return m;
	});
	const nCoches = $derived.by(() => {
		const m = new Map<string, number>();
		if (!programme) return m;
		for (const c of $coches) {
			const k = `${c.date}|${traduireCoche(c.elementId, programme, personnels)}`;
			m.set(k, (m.get(k) ?? 0) + 1);
		}
		return m;
	});
	const fait = (l: Ligne, d: string) => (nCoches.get(`${d}|${l.id}`) ?? 0) >= recitations(l);
	const prevu = (id: string, d: string) => prevues.get(d)?.find((l) => l.id === id);

	const parJour = $derived(
		jours.map((d) => {
			const p = prevues.get(d);
			if (!p) return { d, taux: -1 };
			return { d, taux: p.length ? p.filter((l) => fait(l, d)).length / p.length : -1 };
		})
	);
	const niveau = (t: number) => (t < 0 ? 'hors' : t === 0 ? 'n0' : t < 0.34 ? 'n1' : t < 0.67 ? 'n2' : t < 1 ? 'n3' : 'n4');

	const regularite = $derived.by(() => {
		const titres = new Map<string, string>();
		for (const ls of prevues.values()) for (const l of ls) titres.set(l.id, l.titre);
		return [...titres]
			.map(([id, titre]) => {
				const p = jours.filter((d) => prevu(id, d));
				const f = p.filter((d) => fait(prevu(id, d)!, d)).length;
				return {
					id,
					titre,
					prevus: p.length,
					faits: f,
					taux: p.length ? f / p.length : 0,
					cases: jours.slice(-28).map((d) => {
						const l = prevu(id, d);
						return !l ? 'hors' : fait(l, d) ? 'fait' : 'manque';
					})
				};
			})
			.filter((x) => x.prevus > 0);
	});
	const faitsSet = $derived(new Set($faits.map((f) => `${f.pratiqueId}|${f.date}`)));
	const suiviPratiques = $derived(
		$pratiques
			.filter((p) => p.active && !p.supprimeLe && p.type !== 'roue' && premier)
			.map((p) => {
				// une dévotion aux données anciennes ou incomplètes ne doit jamais faire tomber la page
				let occ: ReturnType<typeof occurrences> = [];
				try {
					occ = occurrences(p.regle, jours[0] < premier! ? premier! : jours[0], iso(auj)).filter(
						(o) => faitsSet.has(`${p.id}|${o.date}`) || !planEcarte(p.id, reponsesDuJour($reponses, o.date))
					);
				} catch {
					occ = [];
				}
				const f = occ.filter((o) => faitsSet.has(`${p.id}|${o.date}`)).length;
				return { id: p.id, titre: p.titre, prevus: occ.length, faits: f, taux: occ.length ? f / occ.length : 0 };
			})
			.filter((x) => x.prevus > 0)
	);
	/** Jours de suite où toute la liste a été faite, jusqu'à hier (aujourd'hui n'est pas fini). */
	const serie = $derived.by(() => {
		let n = 0;
		for (let i = parJour.length - 1; i >= 0; i--) {
			const { d, taux } = parJour[i];
			if (d >= iso(auj)) continue;
			if (taux === 1) n++;
			else break;
		}
		return n;
	});
	const pct = (t: number) => `${Math.round(t * 100)} %`;
	const NOMS_JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
</script>

<svelte:head><title>Historique — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<div class="tete-page">
		<h1>Historique</h1>
		<Ornement nom="fleuron" />
		<p class="petit">
			La constance se compte depuis le premier jour coché{#if premier}
				({new Date(premier + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}){/if}.
		</p>
	</div>

	{#if !premier}
		<p class="petit">Rien n’a encore été coché : l’historique se remplira de lui-même.</p>
	{:else}
		<div class="rangee choix" role="group" aria-label="Période">
			<button aria-pressed={semaines === 12} onclick={() => (semaines = 12)}>12 semaines</button>
			<button aria-pressed={semaines === 52} onclick={() => (semaines = 52)}>Un an</button>
		</div>

		<section>
			<h2>Grille de constance</h2>
			<div class="grille" style="--n: {semaines}">
				{#each NOMS_JOURS as j, k (k)}<span class="nj" style="grid-row: {k + 1}">{j}</span>{/each}
				{#each parJour as { d, taux }, i (d)}
					<span
						class="cel {niveau(taux)}"
						style="grid-row: {(i % 7) + 1}; grid-column: {Math.floor(i / 7) + 2}"
						title="{new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}{taux >= 0
							? ` : ${pct(taux)}`
							: ''}"
					></span>
				{/each}
			</div>
			<p class="aide legende">
				Moins <span class="cel n0"></span><span class="cel n1"></span><span class="cel n2"></span><span class="cel n3"></span><span
					class="cel n4"
				></span>
				plus
				{#if serie}
					· liste entière tenue {serie} jour{serie > 1 ? 's' : ''} de suite{/if}
			</p>
		</section>

		<section>
			<h2>Régularité de chaque dévotion</h2>
			<p class="aide">Sur la période choisie ; les petites cases montrent les quatre dernières semaines.</p>
			<ul class="reg">
				{#each [...regularite].sort((a, b) => b.taux - a.taux) as r (r.id)}
					<li>
						<span class="nom">{r.titre}</span>
						<span class="mini"
							>{#each r.cases as c, i (i)}<i class={c}></i>{/each}</span
						>
						<span class="taux chiffres-alignes" title="{r.faits} sur {r.prevus}">{pct(r.taux)}</span>
					</li>
				{/each}
			</ul>
		</section>

		{#if suiviPratiques.length}
			<section>
				<h2>Pratiques et séries</h2>
				<ul class="reg">
					{#each suiviPratiques as r (r.id)}
						<li><span class="nom">{r.titre}</span><span class="taux chiffres-alignes">{r.faits} / {r.prevus}</span></li>
					{/each}
				</ul>
			</section>
		{/if}
	{/if}
</main>

<style>
	section {
		margin-top: var(--hs-e6);
	}
	section h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e3);
	}
	.choix {
		justify-content: center;
	}
	.grille {
		display: grid;
		grid-template-columns: 1.2rem repeat(var(--n), 1fr);
		grid-template-rows: repeat(7, auto);
		gap: 3px;
	}
	.nj {
		font-family: var(--hs-interface);
		font-size: 0.625rem;
		color: var(--hs-encre-douce);
		grid-column: 1;
		align-self: center;
	}
	.cel {
		display: inline-block;
		aspect-ratio: 1;
		min-width: 6px;
		border-radius: 2px;
		background: var(--hs-surface-douce);
		border: 0.5px solid var(--hs-filet);
	}
	.legende .cel {
		width: 11px;
		vertical-align: middle;
		margin: 0 1px;
	}
	.cel.hors {
		background: transparent;
		border-color: transparent;
	}
	.cel.n0 {
		background: var(--hs-surface-douce);
	}
	.cel.n1 {
		background: color-mix(in srgb, var(--hs-vert-brut) 25%, var(--hs-fond));
	}
	.cel.n2 {
		background: color-mix(in srgb, var(--hs-vert-brut) 50%, var(--hs-fond));
	}
	.cel.n3 {
		background: color-mix(in srgb, var(--hs-vert-brut) 75%, var(--hs-fond));
	}
	.cel.n4 {
		background: var(--hs-vert-brut);
		border-color: var(--hs-or);
	}
	.reg {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.reg li {
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		padding: 8px 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.nom {
		flex: 1;
		min-width: 0;
		font-size: 1.0625rem;
		line-height: 1.3;
	}
	.mini {
		display: none;
		gap: 2px;
	}
	.mini i {
		width: 6px;
		height: 10px;
		background: var(--hs-surface-douce);
	}
	.mini i.fait {
		background: var(--hs-vert-brut);
	}
	.mini i.manque {
		background: color-mix(in srgb, var(--hs-rubis-brut) 35%, var(--hs-fond));
	}
	.mini i.hors {
		background: transparent;
	}
	.taux {
		flex: none;
		width: 4.2rem;
		text-align: right;
		color: var(--hs-encre-douce);
		font-size: 0.9375rem;
	}
	@media (min-width: 560px) {
		.mini {
			display: flex;
		}
	}
</style>
