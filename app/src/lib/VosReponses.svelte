<script lang="ts">
	/**
	 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md, lot 2) : ce que l'utilisateur porte et le temps qu'il veut
	 * donner chaque jour. Rien n'est renseigné d'avance ; sans réponse, la journée reste celle de tous. Chaque réponse
	 * s'enregistre aussitôt (reponses.ts) et entre dans la journée par `Quand.reponses`. Les explications viennent du plan,
	 * avec leur source ; rien n'y est dit obligatoire que le livre ne dise.
	 */
	import { db } from './db.ts';
	import { vivant } from './live.ts';
	import { chargerProgramme } from './programme/charger.ts';
	import type { Programme, ReglageProgramme } from './programme/types.ts';
	import { lireReglages, planifier } from './rappels.ts';
	import { lireReponses, repondre, type ProfilReponses } from './reponses.ts';
	import { poserSeuilHabituel, seuilHabituel } from './seuil.ts';
	import { releverLocaux } from './sync.ts';

	const profil = vivant(lireReponses, undefined as ProfilReponses | undefined);
	const valeur = (cle: string) => $profil?.reponses?.[cle]?.v ?? '';

	/** Après un changement : le compte le reçoit, et les rappels déjà préparés sont refaits. */
	async function suite() {
		await releverLocaux().catch((e) => console.error(e));
		if ((await lireReglages()).actif) planifier().catch((e) => console.error('rappels', e));
	}
	async function choisir(cle: string, v: string) {
		await repondre(cle, v || null);
		// la sous-question ne vaut que pour un scapulaire imposé
		if (cle === 'scapulaire-carmel' && v !== 'impose' && valeur('carmel-office')) await repondre('carmel-office', null);
		await suite();
	}

	// ---- temps de chaque jour : rang affiché d'habitude, et les dévotions gardées avec l'essentiel
	const CHOISIES = ['prog:petite-couronne', 'prog:triple-couronne', 'prog:brigitte'];
	let programme = $state.raw<Programme | null>(null);
	chargerProgramme().then((p) => (programme = p));
	const reglages = vivant(() => db.programme.toArray(), [] as ReglageProgramme[]);
	const gardees = $derived(new Set($reglages.filter((r) => r.rang === 'praecipua' && CHOISIES.includes(r.id)).map((r) => r.id)));
	let seuil = $state(seuilHabituel());
	let aChoisir = $state(false);
	const temps = $derived(
		seuil === 'supererogatoria' ? 'tout' : seuil === 'praecipua' ? (aChoisir || gardees.size ? 'choisi' : 'essentiel') : ''
	);
	async function garder(id: string, oui: boolean) {
		const r = await db.programme.get(id);
		const { rang: _rang, ...reste } = r ?? { id };
		const modifieLe = new Date().toISOString();
		if (oui) await db.programme.put({ ...reste, id, rang: 'praecipua', modifieLe });
		else if (Object.keys(reste).some((k) => k !== 'id' && k !== 'modifieLe')) await db.programme.put({ ...reste, id, modifieLe });
		else if (r) await db.programme.delete(id);
	}
	async function choisirTemps(v: string) {
		aChoisir = v === 'choisi';
		seuil = v === 'tout' ? 'supererogatoria' : v ? 'praecipua' : null;
		poserSeuilHabituel(seuil);
		if (v !== 'choisi') for (const id of gardees) await garder(id, false);
		await suite();
	}
	async function basculer(id: string, oui: boolean) {
		await garder(id, oui);
		await suite();
	}

	const renseigne = $derived(Object.values($profil?.reponses ?? {}).some((r) => r.v) || seuil !== null);
	let confirmer = $state(false);
	async function toutEffacer() {
		for (const [cle, r] of Object.entries($profil?.reponses ?? {})) if (r.v) await repondre(cle, null);
		await choisirTemps('');
		confirmer = false;
	}
</script>

<section id="reponses">
	<h2>Vos réponses</h2>
	<p class="aide">
		Ce que vous portez, et le temps que vous voulez donner chaque jour. Rien n’est renseigné d’avance : sans réponse, votre journée reste
		celle de tous. Seul un « non » retire une ligne ; tout se rallume ici.
	</p>

	<div class="question">
		<label
			><span>Portez-vous le scapulaire brun du Mont-Carmel&nbsp;?</span>
			<select value={valeur('scapulaire-carmel')} onchange={(ev) => choisir('scapulaire-carmel', ev.currentTarget.value)}>
				<option value="">Non renseigné</option>
				<option value="impose">Oui, un prêtre me l’a imposé</option>
				<option value="porte">Je le porte, sans imposition</option>
				<option value="non">Non</option>
				<option value="inconnu">Je ne sais pas</option>
			</select></label
		>
		<p class="aide">
			Deux morceaux de laine brune reliés par des cordons : l’habit du Carmel en petit. « Imposé » veut dire qu’un prêtre autorisé l’a béni
			et vous l’a remis. Aucune prière quotidienne n’est exigée pour être de la confrérie. <cite
				>Beringer, Les Indulgences, 1925, t. II, n° 239, p. 187-190.</cite
			>
		</p>
		{#if valeur('scapulaire-carmel') === 'impose' || valeur('scapulaire-carmel') === 'porte'}
			<p class="effet" role="status">
				À la fin du chapelet, avant les litanies, une invocation s’ajoute, une fois : <i lang="la">Regina decor Carmeli, ora pro nobis</i>,
				« Reine, parure du Carmel, priez pour nous ». Elle est conseillée, non obligatoire ; cette place est un choix de l’application.
				{#if valeur('scapulaire-carmel') === 'porte'}Demandez l’imposition à un prêtre.{/if}
				<cite>Enchiridion de 1952, n° 405 ; Beringer, t. II, Supplément, p. 26.</cite>
			</p>
		{/if}
	</div>

	{#if valeur('scapulaire-carmel') === 'impose'}
		<div class="question sous">
			<label
				><span>Un prêtre a-t-il changé pour vous le petit Office de la sainte Vierge en une autre prière&nbsp;?</span>
				<select value={valeur('carmel-office')} onchange={(ev) => choisir('carmel-office', ev.currentTarget.value)}>
					<option value="">Non renseigné</option>
					<option value="chapelet">Oui, en chapelet</option>
					<option value="autre">Oui, en autre chose</option>
					<option value="non">Non</option>
					<option value="inconnu">Je ne sais pas</option>
				</select></label
			>
			<p class="aide">
				Seulement pour ceux qui cherchent le privilège du samedi : il demande de porter le scapulaire, de garder la chasteté de son état, et
				de dire chaque jour le petit Office. Un prêtre qui en a le pouvoir peut changer cette prière. On ne la change pas soi-même. <cite
					>Beringer, t. II, p. 190-192.</cite
				>
			</p>
			{#if valeur('carmel-office') === 'chapelet'}
				<p class="effet" role="status">Le chapelet de chaque jour est déjà dans votre journée.</p>
			{:else if valeur('carmel-office') === 'autre'}
				<p class="effet" role="status">Tenez-vous à ce que le prêtre vous a fixé.</p>
			{:else if valeur('carmel-office') === 'non'}
				<p class="effet" role="status">
					Le petit Office se trouve dans <a href="/lecture/office">Lecture › Office</a>. Le chapelet seul ne le remplace pas.
				</p>
			{:else if valeur('carmel-office') === 'inconnu'}
				<p class="effet" role="status">Demandez-le à votre prêtre.</p>
			{/if}
		</div>
	{/if}

	<div class="question">
		<label
			><span>Portez-vous la médaille miraculeuse&nbsp;?</span>
			<select value={valeur('medaille-miraculeuse')} onchange={(ev) => choisir('medaille-miraculeuse', ev.currentTarget.value)}>
				<option value="">Non renseigné</option>
				<option value="oui">Oui</option>
				<option value="non">Non</option>
			</select></label
		>
		<p class="aide">
			Aucune prière n’est obligatoire ; on conseille de redire souvent son invocation. Faites-la bénir : ses indulgences le demandent. <cite
				>Beringer, t. I, n° 911-912, p. 475-477.</cite
			>
		</p>
		{#if valeur('medaille-miraculeuse') === 'non'}
			<p class="effet" role="status">
				La supplique du 27 et son rappel de 17 h 30 ne vous sont plus proposés. L’invocation à la fin de chaque dizaine du chapelet reste,
				comme pour tous.
			</p>
		{:else if valeur('medaille-miraculeuse') === 'oui'}
			<p class="effet" role="status">Rien ne change : la supplique du 27 et l’invocation des dizaines sont déjà dans votre journée.</p>
		{/if}
	</div>

	<div class="question">
		<label
			><span>Portez-vous le scapulaire de saint Michel&nbsp;?</span>
			<select value={valeur('scapulaire-saint-michel')} onchange={(ev) => choisir('scapulaire-saint-michel', ev.currentTarget.value)}>
				<option value="">Non renseigné</option>
				<option value="oui">Oui</option>
				<option value="non">Non</option>
			</select></label
		>
		<p class="aide">
			Deux petits écussons, un bleu et un noir, avec les mots <i lang="la">Quis ut Deus ?</i>, « Qui est comme Dieu ? ». Aucune prière n’est
			obligatoire. <cite>Beringer, t. II, n° 264 et 264 a, p. 251-253.</cite>
		</p>
		{#if valeur('scapulaire-saint-michel') === 'oui'}
			<p class="effet" role="status">
				Chaque soir, à la fin de la prière du soir, une courte prière à saint Michel s’ajoute. C’est un choix, non une obligation ; elle n’a
				pas d’indulgence. <cite>La Porte Latine, « Prières à Saint Michel ».</cite>
			</p>
		{/if}
	</div>

	<div class="question">
		<label
			><span>Portez-vous le cordon de saint Joseph&nbsp;?</span>
			<select value={valeur('cordon-saint-joseph')} onchange={(ev) => choisir('cordon-saint-joseph', ev.currentTarget.value)}>
				<option value="">Non renseigné</option>
				<option value="oui">Oui</option>
				<option value="non">Non</option>
			</select></label
		>
		<p class="aide">
			Un cordon bénit, porté pour honorer la pureté de saint Joseph. Sept <i lang="la">Gloria</i> par jour sont conseillés, non
			obligatoires. <cite>Beringer, t. II, n° 266, p. 256-257.</cite>
		</p>
		{#if valeur('cordon-saint-joseph') === 'non'}
			<p class="effet" role="status">
				Les sept Gloria Patri et le renouvellement du mercredi ne vous sont plus proposés. La prière à saint Joseph pour la pureté reste
				chaque jour.
			</p>
		{:else if valeur('cordon-saint-joseph') === 'oui'}
			<p class="effet" role="status">Rien ne change : les sept Gloria Patri sont déjà dans votre journée.</p>
		{/if}
	</div>

	<div class="question">
		<label
			><span>Combien de temps voulez-vous prier chaque jour&nbsp;?</span>
			<select value={temps} onchange={(ev) => choisirTemps(ev.currentTarget.value)}>
				<option value="">Non renseigné</option>
				<option value="essentiel">L’essentiel</option>
				<option value="tout">Tout</option>
				<option value="choisi">L’essentiel et ce que je choisis</option>
			</select></label
		>
		<p class="aide">
			L’essentiel : la prière du matin, l’Angélus, le chapelet, la prière du soir et les dévotions du plan de l’année. C’est un choix de
			l’application, non une règle : le reste n’est pas supprimé, et se retrouve pour un jour sur Aujourd’hui (bouton « Omnia »).
		</p>
		{#if temps === 'choisi'}
			<div class="gardees" role="group" aria-label="Gardées avec l’essentiel">
				{#each CHOISIES as id (id)}
					{@const e = programme?.entrees.find((x) => x.id === id)}
					{#if e}
						<label class="case"
							><input type="checkbox" checked={gardees.has(id)} onchange={(ev) => basculer(id, ev.currentTarget.checked)} />
							<span class="titre"
								>{e.titre}{#if e.duree}&nbsp;<span class="duree">({e.duree}&nbsp;min)</span>{/if}</span
							></label
						>
					{/if}
				{/each}
			</div>
		{/if}
		{#if temps === 'essentiel' || temps === 'choisi'}
			<p class="effet" role="status">
				Aujourd’hui ne montre d’abord que l’essentiel{#if gardees.size}&nbsp;et ce que vous gardez{/if}. Les rappels à heure fixe suivent le
				même choix.
			</p>
		{/if}
	</div>

	{#if renseigne}
		<div class="rangee effacer">
			{#if confirmer}
				<span class="aide">Effacer toutes vos réponses ?</span>
				<button class="danger" onclick={toutEffacer}>Effacer</button>
				<button class="discret" onclick={() => (confirmer = false)}>Annuler</button>
			{:else}
				<button class="discret" onclick={() => (confirmer = true)}>Effacer mes réponses</button>
			{/if}
		</div>
	{/if}
</section>

<style>
	section {
		margin-top: var(--hs-e6);
	}
	h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e2);
	}
	.question {
		margin: var(--hs-e4) 0 0;
		padding-top: var(--hs-e3);
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.question.sous {
		margin-inline-start: var(--hs-e4);
	}
	.question label > span {
		font-variant-caps: normal;
		letter-spacing: 0;
		font-size: 1.125rem;
		color: var(--hs-encre);
		margin-bottom: var(--hs-e2);
	}
	.question select {
		width: 100%;
		max-width: 26rem;
	}
	.question .aide {
		margin: var(--hs-e2) 0 0;
	}
	cite {
		font-style: italic;
	}
	.effet {
		margin: var(--hs-e2) 0 0;
		font-style: italic;
		color: var(--hs-encre);
	}
	.gardees {
		display: grid;
		gap: var(--hs-e2);
		margin-top: var(--hs-e3);
	}
	.gardees .case {
		min-height: 44px;
		display: flex;
		align-items: center;
		gap: var(--hs-e2);
	}
	.gardees .titre {
		display: inline;
		font: inherit;
		font-variant-caps: normal;
		letter-spacing: 0;
		color: inherit;
		margin: 0;
	}
	.duree {
		color: var(--hs-encre-douce);
	}
	.effacer {
		margin-top: var(--hs-e4);
	}
</style>
