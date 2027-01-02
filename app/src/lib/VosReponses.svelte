<script lang="ts">
	/**
	 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md, lot 2) : ce que l'utilisateur porte. Le temps et
	 * les prières : ChoisirMesPrieres.svelte. Rien n'est renseigné d'avance ; sans réponse, la journée reste celle de tous. Chaque réponse
	 * s'enregistre aussitôt (reponses.ts) et entre dans la journée par `Quand.reponses`. Les explications viennent du plan,
	 * avec leur source ; rien n'y est dit obligatoire que le livre ne dise.
	 */
	import { estUnChoix } from './choix.ts';
	import { dateDuProfil } from './dates-profil.ts';
	import { vivant } from './live.ts';
	import { APPARTENANCES, OBJETS, type Objet } from './ouverture/parcours.ts';
	import { estDeLaRecollection } from './recollection.ts';
	import { lireReponses, repondre, type ProfilReponses } from './reponses.ts';
	import { choisirReponse as choisir, suiteDesReponses } from './vos-reponses.ts';

	const profil = vivant(lireReponses, undefined as ProfilReponses | undefined);
	const valeur = (cle: string) => $profil?.reponses?.[cle]?.v ?? '';
	// la neuvaine du baptême n'est demandée qu'à qui a donné la date de son baptême
	const bapteme = vivant(() => dateDuProfil('bapteme'), undefined);

	// le temps et les cases de « Choisir mes prières » sont gardés au même endroit, mais se règlent là-haut ; la récollection, sur sa page
	const deSoi = $derived(
		Object.entries($profil?.reponses ?? {}).filter(([cle, r]) => r.v && !estUnChoix(cle) && !estDeLaRecollection(cle))
	);
	const renseigne = $derived(deSoi.length > 0);
	// les objets qui n'ajoutent rien et les confréries : les mêmes lignes qu'à la première ouverture
	const AUTRES = OBJETS.filter((o) => ['medaille-saint-benoit', 'scapulaire-autre', 'medaille-scapulaire', 'cordon-autre'].includes(o.id));
	let confirmer = $state(false);
	async function toutEffacer() {
		for (const [cle] of deSoi) await repondre(cle, null);
		await suiteDesReponses();
		confirmer = false;
	}
</script>

{#snippet simple(o: Objet, titre: string)}
	<div class="question">
		<label
			><span>{titre}</span>
			<select value={valeur(o.id)} onchange={(ev) => choisir(o.id, ev.currentTarget.value)}>
				<option value="">Non renseigné</option>
				<option value="oui">Oui</option>
				<option value="non">Non</option>
			</select></label
		>
		<p class="aide">{o.quoi} <cite>{o.source}</cite></p>
		{#if valeur(o.id) === 'oui'}<p class="effet" role="status">{o.effet}</p>{/if}
	</div>
{/snippet}

<section id="reponses">
	<h2>Vos réponses</h2>
	<p class="aide">
		Ce que vous portez, et ce dont vous faites partie. Rien n’est renseigné d’avance : sans réponse, votre journée ne change pas. Seul un
		«&nbsp;non&nbsp;» retire une ligne ; tout se rallume ici.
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
			<p class="effet" role="status">La supplique du 27 et son rappel de 17 h 30 ne vous sont plus proposés.</p>
		{:else if valeur('medaille-miraculeuse') === 'oui'}
			<p class="effet" role="status">La supplique du 27 est dans votre journée, à son jour.</p>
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
				Les sept Gloria Patri et le renouvellement du mercredi ne vous sont plus proposés. Si vous avez coché saint Joseph, une courte
				prière pour la pureté prend leur place.
			</p>
		{:else if valeur('cordon-saint-joseph') === 'oui'}
			<p class="effet" role="status">Les sept Gloria Patri sont dans votre journée, tant que saint Joseph est coché.</p>
		{/if}
	</div>

	<details class="question">
		<summary>D’autres objets bénits</summary>
		{#each AUTRES as o (o.id)}{@render simple(o, o.aide ? `${o.nom} (${o.aide.toLowerCase()})` : o.nom)}{/each}
	</details>

	<details class="question">
		<summary>Confréries et tiers-ordre</summary>
		<p class="aide">Seulement si vous y êtes inscrit. Sinon, passez : rien ne vous est demandé.</p>
		{#each APPARTENANCES as o (o.id)}{@render simple(o, o.nom)}{/each}
	</details>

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
	.effacer {
		margin-top: var(--hs-e4);
	}
</style>
