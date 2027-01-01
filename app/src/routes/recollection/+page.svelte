<script lang="ts">
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import { enMinutes } from '#lib/durees.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import {
		CLE_JOUR,
		CLE_JOURS,
		cleDuMoisChoisi,
		EXERCICES,
		exerciceDuMois,
		jourChoisi,
		moisSuivant,
		prochaine
	} from '#lib/recollection.ts';
	import { lireReponses, type ProfilReponses } from '#lib/reponses.ts';
	import { choisirReponse } from '#lib/vos-reponses.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';

	/** Récollection du mois : le jour, la durée et l'exercice de chaque mois. Facultative ; sans jour choisi, rien ne paraît. */
	const profil = vivantSelon(() => lireReponses, undefined as ProfilReponses | undefined);
	const reponses = $derived(Object.fromEntries(Object.entries(profil.v?.reponses ?? {}).map(([k, r]) => [k, r.v])));
	const choix = $derived(jourChoisi(reponses[CLE_JOUR]));
	const suite = $derived(prochaine(jourCourant.date, reponses));

	const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
	const RANGS = ['premier', 'deuxième', 'troisième', 'quatrième'];
	const quantiemes = Array.from({ length: 31 }, (_, i) => i + 1);
	const jourLong = (d: string) =>
		new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
	/** Douze mois à partir de celui-ci. */
	const mois = $derived.by(() => {
		const out = [jourCourant.date.slice(0, 7)];
		while (out.length < 12) out.push(moisSuivant(out.at(-1)!));
		return out;
	});
	const nomDuMois = (m: string) => new Date(m + '-15T12:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
	const habituel = (m: string) => EXERCICES[Number(m.slice(5, 7)) - 1].cle;
	const changer = (m: string, cle: string) => choisirReponse(cleDuMoisChoisi(m), cle === habituel(m) ? '' : cle);
</script>

<svelte:head><title>Récollection du mois — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<a class="retour" href="/profil"><Icone nom="retour" taille={16} /> Profil</a>
	<div class="tete-page">
		<h1>Récollection du mois</h1>
		<Ornement nom="fleuron" />
		<p class="petit">Un ou deux jours par mois, si vous le souhaitez. Chaque partie peut se passer.</p>
	</div>

	<section class="reglages">
		<label>
			<span>Votre jour</span>
			<select value={choix ? reponses[CLE_JOUR] : ''} onchange={(e) => choisirReponse(CLE_JOUR, e.currentTarget.value)}>
				<option value="">Aucun</option>
				<optgroup label="Un jour de la semaine">
					{#each RANGS as r, i (r)}{#each JOURS as j, k (j)}<option value="{i + 1}-{k}">Le {r} {j} du mois</option>{/each}{/each}
				</optgroup>
				<optgroup label="Une date">
					{#each quantiemes as q (q)}<option value={String(q)}>Le {q === 1 ? '1er' : q} du mois</option>{/each}
				</optgroup>
			</select>
		</label>
		{#if choix}
			<div class="rangee" role="group" aria-label="Durée">
				<button class="puce" aria-pressed={reponses[CLE_JOURS] !== '2'} onclick={() => choisirReponse(CLE_JOURS, '')}>Un jour</button>
				<button class="puce" aria-pressed={reponses[CLE_JOURS] === '2'} onclick={() => choisirReponse(CLE_JOURS, '2')}
					>Deux jours de suite</button
				>
			</div>
		{/if}
		{#if suite}
			<p class="suite">
				La prochaine : <strong>{jourLong(suite.date)}</strong>.<br />
				<em>{suite.exercice.titre}</em>
			</p>
			<p class="aide">La veille au soir et le jour même, un encadré paraît en haut d’Aujourd’hui.</p>
		{/if}
	</section>

	<section>
		<div class="tete-section">
			<Ornement nom="grecque" />
			<h2>Les douze mois</h2>
		</div>
		<p class="petit">
			Le cadre vient du P. Chaignon (<em>La méditation</em>, 1872) ; l’exercice change chaque mois. Cet ordre est un choix de l’app : vous
			pouvez en prendre un autre pour un mois.
		</p>
		<ul class="reglee">
			{#each mois as m (m)}
				{@const e = exerciceDuMois(m, reponses)}
				<li>
					<label>
						<span>{nomDuMois(m)}</span>
						<select value={e.cle} onchange={(x) => changer(m, x.currentTarget.value)}>
							{#each EXERCICES as x (x.cle)}<option value={x.cle}>{x.titre}</option>{/each}
						</select>
					</label>
					<p class="aide">
						{e.livre}{e.minutes ? `, ≈ ${enMinutes(e.minutes)}` : ', une heure par année vécue'}{#if e.cle === 'annees'}
							· <a href="/recollection/heures">le faire en heures</a>{/if}
					</p>
				</li>
			{/each}
		</ul>
	</section>
</main>

<style>
	.reglages {
		display: grid;
		gap: var(--hs-e4);
	}
	.suite {
		margin: 0;
	}
	.reglee li {
		display: block;
		padding: var(--hs-e3) 0;
	}
	.reglee .aide {
		margin: var(--hs-e1, 4px) 0 0;
	}
</style>
