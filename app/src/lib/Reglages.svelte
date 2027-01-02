<script lang="ts">
	import ConsigneIphone from './ConsigneIphone.svelte';
	import EtatHorsLigne from './EtatHorsLigne.svelte';
	import GrandesImages from './GrandesImages.svelte';
	import { iphoneSansInstall as sansInstall } from './iphone.ts';
	/**
	 * Réglages techniques : une partie à la fois, chacune sur sa page de « L’application » (Profil).
	 */
	import { franceActive, reglerFrance } from '#lib/propre-de-france.ts';
	import { reglerSiegeVacant, siegeVacant } from '#lib/siege-vacant.ts';
	import { suiteDesReponses } from '#lib/vos-reponses.ts';
	import { habitsActifs, reglerHabits } from '#lib/habits.ts';
	import { basculeHoraire, choisirTheme, choixEnVigueur, direction, reglerBascule, type Direction, type Theme } from '#lib/apparence.ts';
	import Badge from '#lib/Badge.svelte';
	import { enregistrerUneCopie } from '#lib/copie.ts';
	import { estPleine } from '#lib/place.ts';
	import { etatSync, refleterTout } from '#lib/sync.ts';
	import { gracesRecues } from '#lib/graces.ts';
	import { db, exporter, importer, sortirDeLaCorbeille, supprimerDefinitivement, type Sauvegarde } from '#lib/db.ts';
	import { vivant } from '#lib/live.ts';
	import type { Texte } from '#lib/types.ts';
	import {
		abonner,
		avisDe,
		desabonner,
		ecrireReglages,
		essai,
		lireEtat,
		lireReglages,
		planifier,
		reparer,
		type EtatRappels,
		type ReglagesRappels
	} from '#lib/rappels.ts';
	import { longue } from '#lib/rappels-textes.ts';

	let { partie }: { partie: 'rappels' | 'apparence' | 'calendrier' | 'sans-reseau' | 'sauvegarde' | 'corbeille' } = $props();
	const corbeille = vivant(async () => (await db.textes.toArray()).filter((t) => t.supprimeLe), [] as Texte[]);
	const compte = vivant(async () => ({ textes: await db.textes.count(), versions: await db.versions.count() }), {
		textes: 0,
		versions: 0
	});

	let imageAccueil = $state('jour');
	try {
		imageAccueil = localStorage.getItem('accueil-image') === 'tableau' ? 'tableau' : 'jour';
	} catch {
		/* stockage indisponible */
	}
	// la bascule horaire allumée, « auto » rend la main à l'heure ; éteinte, il suit l'appareil
	const themes = $derived<[Theme, string][]>([
		['auto', $basculeHoraire.actif ? 'Selon l’heure' : 'Selon l’appareil'],
		['jour', 'Jour'],
		['nuit', 'Nuit']
	]);
	const heureDite = (h: string) => {
		const [hh, mm] = h.split(':');
		return `${+hh} h${mm === '00' ? '' : ` ${mm}`}`;
	};
	/** Une heure vidée (« Effacer » du téléphone) revient à celle d'office : le champ la montre, même si rien n'a changé. */
	function reglerHeure(quand: 'soir' | 'matin', champ: HTMLInputElement) {
		reglerBascule({ [quand]: champ.value });
		champ.value = $basculeHoraire[quand];
	}
	const directions: [Direction, string][] = [
		['latine', 'Latine'],
		['grecque', 'Grecque, outremer et cobalt'],
		['francaise', 'Française']
	];
	// rappels
	let reglages = $state<ReglagesRappels | undefined>();
	let messageRappels = $state('');
	lireReglages().then((r) => (reglages = r));
	const iphoneSansInstall = sansInstall();
	const etatRappels = vivant(lireEtat, {} as EtatRappels);
	const avis = $derived(reglages?.actif && typeof Notification !== 'undefined' ? avisDe($etatRappels, Notification.permission) : null);
	async function sauverRappels() {
		if (!reglages) return;
		await ecrireReglages($state.snapshot(reglages));
		messageRappels = '';
		if (!reglages.actif) return;
		try {
			await planifier();
		} catch (e) {
			messageRappels = `Les rappels n’ont pas pu être préparés : ${(e as Error).message}`;
		}
	}
	async function basculerRappels(oui: boolean) {
		if (!reglages) return;
		messageRappels = '';
		if (oui) {
			const err = await abonner();
			if (err) return (messageRappels = err);
		} else {
			await desabonner();
		}
		reglages.actif = oui;
		await sauverRappels();
	}
	async function repare() {
		if (avis) messageRappels = (await reparer(avis.action)) ?? '';
	}
	async function essayer() {
		const err = await essai();
		messageRappels = err ? `L’essai a échoué : ${err}` : 'Rappel d’essai envoyé : il arrive dans la minute.';
	}

	let message = $state('');
	let attente: Sauvegarde | undefined = $state();
	let aSupprimer: string | undefined = $state();

	async function sauvegarder() {
		try {
			message = (await enregistrerUneCopie()) ? 'Copie enregistrée.' : '';
		} catch (e) {
			console.error('copie', e);
			message = 'La copie n’a pas pu être faite. Recommencez.';
		}
	}

	async function choisir(e: Event) {
		const champ = e.currentTarget as HTMLInputElement;
		const f = champ.files?.[0];
		message = '';
		attente = undefined;
		if (!f) return;
		try {
			const s = JSON.parse(await f.text()) as Sauvegarde;
			if (s.format !== 'hebdomada') throw new Error();
			attente = s;
		} catch {
			message = 'Ce fichier n’est pas une sauvegarde Hebdomada.';
		} finally {
			// le même fichier pourra être choisi de nouveau
			champ.value = '';
		}
	}

	/** L'état d'avant un « Tout remplacer », gardé le temps de cette page : un geste de trop se rattrape. */
	let avant: Sauvegarde | undefined = $state.raw();
	let importe = $state(false);
	const SANS_GRACES =
		'Mais la mémoire de cet appareil est pleine : le carnet de grâces du fichier n’a pas pu être gardé. Celui qui était ici n’a pas changé. Gardez le fichier, libérez de la place, puis recommencez.';
	async function importerIci(s: Sauvegarde, mode: 'remplacer' | 'fusionner', retour = false): Promise<number | null> {
		importe = true;
		try {
			const n = await importer(s, mode, retour);
			refleterTout();
			return n;
		} catch (e) {
			console.error('import', e);
			message = estPleine(e)
				? 'La mémoire de cet appareil est pleine : rien n’a été changé. Libérez de la place, puis recommencez.'
				: 'Ce fichier n’a pas pu être lu en entier. Rien n’a été changé.';
			return null;
		} finally {
			importe = false;
		}
	}
	async function lancer(mode: 'remplacer' | 'fusionner') {
		if (!attente) return;
		const precedent = mode === 'remplacer' ? await exporter() : undefined;
		const n = await importerIci($state.snapshot(attente) as Sauvegarde, mode);
		if (n === null) return;
		avant = precedent;
		message = `Import terminé : ${n} élément${n > 1 ? 's' : ''} ${mode === 'remplacer' ? 'restaurés' : 'ajoutés ou mis à jour'}.`;
		if (!gracesRecues(attente.graces)) message += ` ${SANS_GRACES}`;
		attente = undefined;
	}
	async function revenir() {
		if (!avant || (await importerIci(avant, 'remplacer', true)) === null) return;
		if (!gracesRecues(avant.graces)) {
			// l'état d'avant reste à portée : c'est alors la seule copie de ce carnet
			message =
				'Le reste est revenu, mais pas le carnet de grâces : la mémoire de cet appareil est pleine. Ne quittez pas cette page ; libérez de la place, puis recommencez.';
			return;
		}
		avant = undefined;
		message = 'Tout est revenu comme avant l’import.';
	}
</script>

{#if partie === 'rappels'}
	<section>
		{#if reglages}
			<p class="petit">
				Le matin, le soir, la veille des fêtes, des jeûnes et des neuvaines, et aux heures fixes des dévotions (réglées dans «&nbsp;Mes
				prières »). Les rappels arrivent même app fermée&nbsp;; ils sont préparés un mois d’avance, chaque fois que vous ouvrez l’app.
			</p>
			{#if iphoneSansInstall}
				<p class="epreuve">
					Sur iPhone, les notifications ne marchent que depuis l’app installée. <ConsigneIphone /> Ouvrez ensuite Hortus Sacrum depuis l’écran
					d’accueil et revenez ici.
				</p>
			{/if}
			<label class="case"
				><input type="checkbox" checked={reglages.actif} onchange={(e) => basculerRappels(e.currentTarget.checked)} /> Recevoir les rappels sur
				cet appareil</label
			>
			{#if reglages.actif}
				<div role="status" class="etat-rappels">
					{#if avis}
						<p class="epreuve">{avis.texte}</p>
						{#if avis.action}
							<div class="rangee">
								<button onclick={repare}>{avis.action === 'reactiver' ? 'Réactiver' : 'Réessayer'}</button>
							</div>
						{/if}
					{:else if $etatRappels.jusquau}
						<p>Rappels actifs, préparés jusqu’au {longue($etatRappels.jusquau)}.</p>
					{/if}
				</div>
				<div class="rangee heures">
					<label><span>Matin</span><input type="time" bind:value={reglages.matin} onchange={sauverRappels} /></label>
					<label><span>Soir</span><input type="time" bind:value={reglages.soir} onchange={sauverRappels} /></label>
					<label><span>Veille</span><input type="time" bind:value={reglages.veille} onchange={sauverRappels} /></label>
				</div>
				<p class="aide">Effacer une heure supprime ce rappel.</p>
				<label class="case"
					><input type="checkbox" bind:checked={reglages.heuresFixes} onchange={sauverRappels} /> Heures fixes des dévotions (Angélus, agonisants,
					15 h le vendredi…)</label
				>
				{#if reglages.heuresFixes}
					<label
						><span>Pour les dévotions</span>
						<select bind:value={reglages.rangMini} onchange={sauverRappels}>
							<option value="supererogatoria">de tous les rangs</option>
							<option value="pia">Præcipua et Pia</option>
							<option value="praecipua">Præcipua seulement</option>
						</select>
					</label>
				{/if}
				<label class="case"
					><input type="checkbox" bind:checked={reglages.veilleFetes} onchange={sauverRappels} /> La veille des fêtes de 1re et 2e classe</label
				>
				<label class="case"
					><input type="checkbox" bind:checked={reglages.veilleJeune} onchange={sauverRappels} /> La veille des jours de jeûne et d’abstinence</label
				>
				<label class="case"
					><input type="checkbox" bind:checked={reglages.premiersVendrediSamedi} onchange={sauverRappels} /> La veille des premiers vendredis
					et samedis</label
				>
				<label class="case"
					><input type="checkbox" bind:checked={reglages.veillePratiques} onchange={sauverRappels} /> La veille du début d’une neuvaine ou d’une
					série</label
				>
				<label class="case"
					><input type="checkbox" bind:checked={reglages.fetesPerso} onchange={sauverRappels} /> Mes fêtes et anniversaires (la veille et le jour)</label
				>
				<div class="rangee"><button onclick={essayer}>Envoyer un rappel d’essai</button></div>
			{/if}
			{#if messageRappels}<p class="petit" role="status">{messageRappels}</p>{/if}
		{/if}
	</section>
{:else if partie === 'apparence'}
	<section>
		<label
			><span>Image de l’écran d’accueil</span>
			<select
				value={imageAccueil}
				onchange={(ev) => {
					imageAccueil = ev.currentTarget.value;
					try {
						localStorage.setItem('accueil-image', imageAccueil);
					} catch {
						/* */
					}
				}}
			>
				<option value="jour">L’œuvre du jour</option>
				<option value="tableau">Le tableau de Velázquez</option>
			</select>
		</label>
		<p class="aide">Thème</p>
		<div class="rangee" role="group" aria-label="Thème">
			{#each themes as [v, nom] (v)}
				<button aria-pressed={$choixEnVigueur === v} onclick={() => choisirTheme(v)}>{nom}</button>
			{/each}
		</div>
		<label class="case"
			><input type="checkbox" checked={$basculeHoraire.actif} onchange={(e) => reglerBascule({ actif: e.currentTarget.checked })} /> Clair le
			jour, sombre le soir, selon l’heure</label
		>
		{#if $basculeHoraire.actif}
			<div class="rangee heures">
				<label
					><span>Sombre à</span><input
						type="time"
						value={$basculeHoraire.soir}
						onchange={(e) => reglerHeure('soir', e.currentTarget)}
					/></label
				>
				<label
					><span>Clair à</span><input
						type="time"
						value={$basculeHoraire.matin}
						onchange={(e) => reglerHeure('matin', e.currentTarget)}
					/></label
				>
			</div>
			<p class="aide" data-test="aide-bascule">
				L’app passe au sombre à {heureDite($basculeHoraire.soir)} et revient au clair à {heureDite($basculeHoraire.matin)}. Un thème choisi
				à la main (Jour ou Nuit) vaut jusqu’à la bascule suivante ; ensuite l’heure reprend la main. Pour garder toujours le même thème,
				décochez la case.
			</p>
		{:else}
			<p class="aide" data-test="aide-bascule">Le thème choisi ci-dessus est gardé à toute heure.</p>
		{/if}
		<p class="aide">Direction artistique</p>
		<div class="rangee" role="group" aria-label="Direction artistique">
			{#each directions as [v, nom] (v)}
				<button aria-pressed={$direction === v} onclick={() => direction.set(v)}>{nom}</button>
			{/each}
		</div>
		{#if $direction === 'francaise'}
			<p class="aide">
				En sombre, les décors peints de la Sainte-Chapelle (Decloux et Doury, 1857) ; en clair, les moulures de la chapelle royale de
				Versailles (Nolhac, 1912), photographiées en noir et blanc et teintées en or.
			</p>
		{/if}
		<label class="case"
			><input type="checkbox" checked={$habitsActifs} onchange={(e) => reglerHabits(e.currentTarget.checked)} /> Habit des grandes fêtes</label
		>
		<p class="aide">
			Dix-huit fêtes de l’année, et leur octave, changent les couleurs et les ornements de l’app. Les prières et votre liste restent les
			mêmes.
		</p>
	</section>
{:else if partie === 'calendrier'}
	<section>
		<label class="case"
			><input
				type="checkbox"
				checked={$franceActive}
				onchange={(e) => {
					reglerFrance(e.currentTarget.checked);
					void suiteDesReponses();
				}}
			/> Fêtes propres à la France</label
		>
		<p class="aide">
			Sainte Jeanne d’Arc, sainte Geneviève et sainte Clotilde, et le rang de fêtes comme saint Louis et saint Martin, sans diocèse
			particulier. Case décochée, l’app suit le calendrier romain universel. Vos prières et vos fêtes ne changent pas.
		</p>
	</section>
	<section>
		<label class="case"
			><input type="checkbox" checked={$siegeVacant} onchange={(e) => reglerSiegeVacant(e.currentTarget.checked)} /> Siège apostolique vacant</label
		>
		<p class="aide">
			Le Bréviaire romain omet alors les versets pour le pape et pour l’évêque, et les litanies des saints suivent le Rituel. À la
			communion, on prie pour l’élection d’un pape. Case décochée, tout revient.
		</p>
	</section>
{:else if partie === 'sans-reseau'}
	<section>
		<EtatHorsLigne />
		<GrandesImages />
	</section>
{:else if partie === 'sauvegarde'}
	<section>
		<h2>Sauvegarde</h2>
		<p class="petit">
			{$compte.textes} prières, {$compte.versions} versions en historique, gardées sur cet appareil{$etatSync.genre === 'deconnecte'
				? ''
				: ' et dans votre compte'}. Une sauvegarde est un fichier que vous gardez vous-même.
		</p>
		<div class="rangee">
			<button class="principal" onclick={sauvegarder}>Enregistrer une copie</button>
			<label class="bouton fichier">
				Importer une sauvegarde
				<input type="file" accept="application/json,.json" onchange={choisir} />
			</label>
		</div>
		{#if attente}
			<div class="choix">
				<p>Sauvegarde du {new Date(attente.date).toLocaleDateString('fr-FR', { dateStyle: 'long' })}. Que faire ?</p>
				<div class="rangee">
					<button disabled={importe} onclick={() => lancer('fusionner')}>Fusionner</button>
					<button disabled={importe} onclick={() => lancer('remplacer')}>Tout remplacer</button>
					<button class="discret" onclick={() => (attente = undefined)}>Annuler</button>
				</div>
				<p class="petit">
					«&nbsp;Fusionner&nbsp;» n’efface rien. «&nbsp;Tout remplacer&nbsp;» efface ce qui est sur cet appareil et le remplace par la
					sauvegarde{$etatSync.genre === 'deconnecte' ? '' : ' ; votre compte et vos autres appareils suivront'}.
				</p>
			</div>
		{/if}
		{#if message}<p role="status">{message}</p>{/if}
		{#if avant}<button disabled={importe} onclick={revenir}>Revenir à l’état d’avant</button>{/if}
	</section>
{:else if partie === 'corbeille'}
	<section>
		{#each $corbeille as t (t.id)}
			<div class="rangee ligne">
				<a href="/prieres/{encodeURIComponent(t.id)}">{t.titre}</a>
				<Badge objet={t} />
				<span class="espace"></span>
				<button onclick={() => sortirDeLaCorbeille('textes', t.id)}>Rétablir</button>
				{#if aSupprimer === t.id}
					<button class="principal" onclick={() => supprimerDefinitivement('textes', t.id)}>Confirmer la suppression</button>
				{:else}
					<button class="discret" onclick={() => (aSupprimer = t.id)}>Supprimer pour de bon</button>
				{/if}
			</div>
		{:else}
			<p class="petit">La corbeille est vide.</p>
		{/each}
	</section>
{/if}

<style>
	section {
		margin-top: 1.4rem;
	}
	h2 {
		margin-bottom: var(--hs-e3);
		font-size: var(--hs-t2);
	}
	.aide {
		margin: var(--hs-e4) 0 var(--hs-e2);
	}
	.rangee + .case {
		margin-top: var(--hs-e3);
	}
	.fichier {
		position: relative;
		overflow: hidden;
	}
	.fichier input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	.choix {
		margin-top: 0.8rem;
		padding: 0.7rem 0.9rem;
		border: 1px solid var(--hs-filet);
		border-radius: 0;
		background: var(--hs-surface);
	}
	.choix p {
		margin: 0 0 0.5rem;
	}
	.ligne {
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--hs-filet);
	}
</style>
