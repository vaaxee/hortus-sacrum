<script lang="ts">
	/**
	 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md, lot 2) : ce que l'utilisateur porte et le temps qu'il veut
	 * donner chaque jour. Rien n'est renseigné d'avance ; sans réponse, la journée reste celle de tous. Chaque réponse
	 * s'enregistre aussitôt (reponses.ts) et entre dans la journée par `Quand.reponses`. Les explications viennent du plan,
	 * avec leur source ; rien n'y est dit obligatoire que le livre ne dise.
	 */
	import { dateDuProfil } from './dates-profil.ts';
	import { db } from './db.ts';
	import { vivant } from './live.ts';
	import { chargerProgramme } from './programme/charger.ts';
	import type { Programme, ReglageProgramme } from './programme/types.ts';
	import { estDeLaRecollection } from './recollection.ts';
	import { lireReponses, repondre, type ProfilReponses } from './reponses.ts';
	import { commenceParLEssentiel, seuilHabituel } from './seuil.ts';
	import {
		CHOISIES,
		choisirReponse as choisir,
		choisirTemps as poserTemps,
		garderAvecLEssentiel,
		seuilDuTemps,
		suiteDesReponses,
		type Temps
	} from './vos-reponses.ts';

	const profil = vivant(lireReponses, undefined as ProfilReponses | undefined);
	const valeur = (cle: string) => $profil?.reponses?.[cle]?.v ?? '';
	// la neuvaine du baptême n'est demandée qu'à qui a donné la date de son baptême
	const bapteme = vivant(() => dateDuProfil('bapteme'), undefined);

	// ---- temps de chaque jour : rang affiché d'habitude, et les dévotions gardées avec l'essentiel
	let programme = $state.raw<Programme | null>(null);
	chargerProgramme().then((p) => (programme = p));
	const reglages = vivant(() => db.programme.toArray(), [] as ReglageProgramme[]);
	const gardees = $derived(new Set($reglages.filter((r) => r.rang === 'praecipua' && CHOISIES.includes(r.id)).map((r) => r.id)));
	let seuil = $state(seuilHabituel());
	let aChoisir = $state(false);
	const temps = $derived<Temps>(
		seuil === 'supererogatoria' ? 'tout' : seuil === 'praecipua' ? (aChoisir || gardees.size ? 'choisi' : 'essentiel') : ''
	);
	async function choisirTemps(v: Temps) {
		aChoisir = v === 'choisi';
		seuil = seuilDuTemps(v);
		await poserTemps(v);
	}
	async function basculer(id: string, oui: boolean) {
		await garderAvecLEssentiel(id, oui);
		await suiteDesReponses();
	}

	const renseigne = $derived(
		Object.entries($profil?.reponses ?? {}).some(([cle, r]) => r.v && !estDeLaRecollection(cle)) || seuil !== null
	);
	let confirmer = $state(false);
	async function toutEffacer() {
		for (const [cle, r] of Object.entries($profil?.reponses ?? {})) if (r.v && !estDeLaRecollection(cle)) await repondre(cle, null);
		await choisirTemps('');
		confirmer = false;
	}
</script>

<section id="reponses">
	<h2>Vos réponses</h2>
	<p class="aide">
		Ce que vous portez, et le temps que vous voulez donner chaque jour. Rien n’est renseigné d’avance : sans réponse, votre journée reste
		celle de tous{#if commenceParLEssentiel()}, et Aujourd’hui en montre d’abord l’essentiel{/if}. Seul un «&nbsp;non&nbsp;» retire une
		ligne ; tout se rallume ici.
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
			Deux morceaux de laine brune reliés par des cordons : l’habit du Carmel en petit. «&nbsp;Imposé&nbsp;» veut dire qu’un prêtre autorisé
			l’a béni et vous l’a remis. Aucune prière quotidienne n’est exigée pour être de la confrérie. <cite
				>Beringer, Les Indulgences, 1925, t. II, n° 239, p. 187-190.</cite
			>
		</p>
		{#if valeur('scapulaire-carmel') === 'impose' || valeur('scapulaire-carmel') === 'porte'}
			<p class="effet" role="status">
				À la fin du chapelet, avant les litanies, une invocation s’ajoute, une fois : <i lang="la">Regina decor Carmeli, ora pro nobis</i>,
				«&nbsp;Reine, parure du Carmel, priez pour nous&nbsp;». Elle est conseillée, non obligatoire ; cette place est un choix de
				l’application. Le 16 juillet, jour de Notre-Dame du Mont-Carmel, la prière de saint Simon Stock, <i lang="la">Flos Carmeli</i>,
				s’ajoute à la fin de la prière du matin ; elle n’a pas d’indulgence.
				{#if valeur('scapulaire-carmel') === 'porte'}Demandez l’imposition à un prêtre.{/if}
				<cite
					>Enchiridion de 1952, n° 405 ; Beringer, t. II, Supplément, p. 26 ; Flos Carmeli : missel des Carmes, 1953, et La Porte Latine.</cite
				>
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
			Deux petits écussons, un bleu et un noir, avec les mots <i lang="la">Quis ut Deus ?</i>, «&nbsp;Qui est comme Dieu ?&nbsp;». Aucune
			prière n’est obligatoire. <cite>Beringer, t. II, n° 264 et 264 a, p. 251-253.</cite>
		</p>
		{#if valeur('scapulaire-saint-michel') === 'oui'}
			<p class="effet" role="status">
				Chaque soir, à la fin de la prière du soir, une courte prière à saint Michel s’ajoute. C’est un choix, non une obligation ; elle n’a
				pas d’indulgence. <cite>La Porte Latine, «&nbsp;Prières à Saint Michel&nbsp;».</cite>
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

	{#if $bapteme}
		<div class="question">
			<label
				><span>Voulez-vous la neuvaine avant l’anniversaire de votre baptême&nbsp;?</span>
				<select value={valeur('neuvaine-bapteme')} onchange={(ev) => choisir('neuvaine-bapteme', ev.currentTarget.value)}>
					<option value="">Non renseigné</option>
					<option value="oui">Oui</option>
					<option value="non">Non</option>
				</select></label
			>
			<p class="aide">
				Les neuf jours qui précèdent l’anniversaire, environ 14 minutes par jour : une méditation, une pratique et une prière aux quatorze
				saints Auxiliaires. C’est un choix de l’application, non une obligation. <cite
					>Hammer, Mary, Help of Christians, New York, 1909, p. 237-258.</cite
				>
			</p>
			{#if valeur('neuvaine-bapteme') === 'non'}
				<p class="effet" role="status">La neuvaine ne vous est plus proposée. L’anniversaire de votre baptême reste rappelé.</p>
			{/if}
		</div>
	{/if}

	<div class="question">
		<label
			><span>Combien de temps voulez-vous prier chaque jour&nbsp;?</span>
			<select value={temps} onchange={(ev) => choisirTemps(ev.currentTarget.value as Temps)}>
				<option value="">Non renseigné</option>
				<option value="essentiel">L’essentiel</option>
				<option value="tout">Tout</option>
				<option value="choisi">L’essentiel et ce que je choisis</option>
			</select></label
		>
		<p class="aide">
			L’essentiel : la prière du matin, l’Angélus, le chapelet, la prière du soir et les dévotions du plan de l’année. C’est un choix de
			l’application, non une règle : le reste n’est pas supprimé, et se retrouve pour un jour sur Aujourd’hui (sous la liste, «&nbsp;Tout
			afficher&nbsp;»).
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
		{#if temps === '' && commenceParLEssentiel()}
			<p class="effet" role="status">
				Sans réponse, Aujourd’hui ne montre d’abord que l’essentiel. Pour voir toute la journée chaque jour, choisissez «&nbsp;Tout&nbsp;».
			</p>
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
