<script lang="ts">
	import { avecInitiale, oeuvresDesSouffles, souffles } from '#lib/aeration.ts';
	import { direction } from '#lib/apparence.ts';
	import { tick, untrack } from 'svelte';
	import { afterNavigate, beforeNavigate, goto, pushState } from '$app/navigation';
	import { page } from '$app/state';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { iso } from '#lib/calendrier.ts';
	import { db } from '#lib/db.ts';
	import MesIntentions from '#lib/MesIntentions.svelte';
	import OraisonPreparee from '#lib/OraisonPreparee.svelte';
	import { oraisonPreparee } from '#lib/oraison.ts';
	import {
		ANGELIQUE,
		couronneDe,
		fruitDe,
		garderGrain,
		grainDit,
		meditationDe,
		mystereDe,
		PETITE_COURONNE,
		ROSAIRE,
		salutationsDe,
		SELON_LE_TEMPS
	} from '#lib/chapelet.ts';
	import Case from '#lib/design/Case.svelte';
	import ChapeletGrains from '#lib/design/ChapeletGrains.svelte';
	import Icone from '#lib/design/Icone.svelte';
	import Illustration from '#lib/design/Illustration.svelte';
	import {
		chargerIllustrations,
		choisir,
		credit,
		illustrationDePage,
		selonDirection,
		type DonneesIllustrations
	} from '#lib/illustrations.ts';
	import MeditationDuMystere, { type Meditation } from '#lib/design/MeditationDuMystere.svelte';
	import Offrandes from '#lib/design/Offrandes.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Pourquoi from '#lib/design/Pourquoi.svelte';
	import Souffle from '#lib/design/Souffle.svelte';
	import { dimensionsEffectives } from '#lib/dimensions.ts';
	import { chargerClassements } from '#lib/programme/dimensions.ts';
	import ModeEglise from '#lib/ModeEglise.svelte';
	import ExamenDuJour from '#lib/examen/ExamenDuJour.svelte';
	import Office from '#lib/Office.svelte';
	import { heuresDe } from '#lib/programme/heures.ts';
	import { enMinutes } from '#lib/durees.ts';
	import { avecLeNom } from '#lib/gertrude.ts';
	import { allerA, placeLue } from '#lib/ligne-lue.ts';
	import { garderPlace, oublierPlace, placeDe, rechargee, type Place } from '#lib/reprise.ts';
	import BoutonLangue from '#lib/BoutonLangue.svelte';
	import { chargerIndulgences, type Indulgences } from '#lib/indulgences.ts';
	import { avecSonBouton, plier, rendrePriere, type PriereRendue } from '#lib/langues.ts';
	import NoteDesIntentions from '#lib/NoteDesIntentions.svelte';
	import { TEXTES_DES_INTENTIONS } from '#lib/siege-vacant.ts';
	import { langueDuLatin, rendre } from '#lib/markup.ts';
	import { contenuDe, minutesDUneRecitation, recitations } from '#lib/programme/bilan.ts';
	import { cocher } from '#lib/programme/suivi.ts';
	import { rubriqueDeTete } from '#lib/programme/texte.ts';
	import { AUJOURDHUI, type ClassementTexte, type Ligne, type SectionResolue } from '#lib/programme/types.ts';
	import { journeeVivante } from '#lib/programme/vivant.svelte.ts';
	import type { Coche, Fait } from '#lib/types.ts';
	import { lireReponses } from '#lib/reponses.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { choisirReponse } from '#lib/vos-reponses.ts';
	import TitreLie from '#lib/design/TitreLie.svelte';

	/**
	 * Page d'une pratique du jour (SPEC § 11, principe 4) : ses prières à la suite, composées à l'affichage à partir des
	 * textes sourcés ; les petites pratiques insérées à leur place ; notices et heures repliées.
	 */
	const id = $derived(decodeURIComponent(page.params.id ?? ''));
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	const voir = $derived(page.url.searchParams.get('voir'));
	const vie = journeeVivante(
		() => date,
		() => voir
	);
	/** Page facultative (heure sainte) : ouverte depuis la page d'une autre ligne, où l'on revient ensuite. */
	const facultative = $derived(vie.jr?.proposees.find((l) => l.id === id));
	const ligne = $derived(vie.jr?.lignes.find((l) => l.id === id) ?? facultative);
	/** L'exercice de saint Jean Eudes qui a aussi sa page en heures (recollection-heures.ts). */
	const ANNEES_DE_LA_VIE = 'eudes1905:reparer-manquements-chapelet-gloire-de-jesus';
	/** Celles que cette page-ci propose. */
	const proposees = $derived(vie.jr?.proposees.filter((l) => l.dans === id) ?? []);
	const lienDe = (x: string) => `/pratique/${encodeURIComponent(x)}${laDate.suffixe}`;
	const hote = $derived(facultative && vie.jr?.lignes.find((l) => l.id === facultative.dans));
	const lecture = $derived(vie.jr?.lectures.find((l) => l.id === id));
	// « voir » : une autre variante de la même page, prise un autre jour de la même semaine (les autres mystères du
	// chapelet, pour dire le rosaire entier) ; la case reste celle du jour
	const ligneVue = $derived(voir ? vie.jrAutre?.lignes.find((l) => l.id === id) : ligne);
	const sections = $derived(ligneVue?.sections ?? lecture?.sections ?? []);
	/** Les variantes de la page dans la semaine (un jour par sous-titre différent). */
	const variantes = $derived.by(() => {
		const st = vie.programme?.entrees.find((e) => e.id === id)?.page?.sous_titre;
		if (id !== 'prog:chapelet' || !st || typeof st === 'string') return [];
		const d0 = new Date(date + 'T12:00:00');
		const vus = new Map<string, string>();
		for (let k = -3; k <= 3; k++) {
			const d = new Date(d0.getTime() + k * 864e5);
			const nom = st.valeurs[d.getDay()];
			if (nom && !vus.has(nom)) vus.set(nom, iso(d));
		}
		return [...vus];
	});
	const lienVariante = (d: string) =>
		page.url.pathname + (d === date ? laDate.suffixe : `${laDate.suffixe ? `${laDate.suffixe}&` : '?'}voir=${d}`);
	let illustrationsLivrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (illustrationsLivrees = d));
	const illustrations = $derived(illustrationsLivrees && selonDirection(illustrationsLivrees, $direction));
	const oeuvre = $derived(
		illustrations && vie.jour ? illustrationDePage(illustrations, id, ligneVue?.sousTitre, vie.jour, ligneVue?.titre) : null
	);
	const titre = $derived(ligne?.titre ?? lecture?.titre ?? '');

	/** Avant la première lecture de la base : aucune récitation n'est encore connue. */
	const PAS_LUES: Coche[] = [];
	const coches = vivantSelon(() => {
		const k = date;
		return () => db.coches.where('date').equals(k).toArray();
	}, PAS_LUES);
	const faits = vivantSelon(() => {
		const k = date;
		return () => db.faits.where('date').equals(k).toArray();
	}, [] as Fait[]);
	const idsPratiques = $derived(new Set(vie.pratiques.map((p) => p.id)));
	const parId = $derived.by(() => {
		const n: Record<string, number> = {};
		for (const c of coches.v) n[c.elementId] = (n[c.elementId] ?? 0) + 1;
		return n;
	});
	/** Un texte entier qui est un office à plusieurs heures : une heure à la fois (Office.svelte). */
	const heuresDeLaSection = (s: SectionResolue) => (s.texte && !s.extrait ? heuresDe(vie.corps(s.texte) ?? '') : []);
	const faites = (l: Ligne) =>
		idsPratiques.has(l.id) ? (faits.v.some((f) => f.pratiqueId === l.id) ? 1 : 0) : coches.v.filter((c) => c.elementId === l.id).length;

	// les fiches d'indulgence disent si le latin vient d'abord
	let ind = $state.raw<Indulgences | null>(null);
	let fichesLues = $state(false);
	chargerIndulgences()
		.then((x) => (ind = x))
		.finally(() => (fichesLues = true));
	/** Le texte d'une section, prêt à afficher (nom du saint à la place de « N. »), une langue visible et l'autre pliée. */
	function rendu(s: SectionResolue, t = contenuDe(s, vie.corps)): PriereRendue {
		// renvois déclarés (programme.json › renvois) : liens vers la prière nommée, sauf vers ce texte-ci
		const renvois = (vie.programme?.renvois ?? []).filter((r) => r.texte !== s.texte);
		const texte = s.texte ? vie.textes.get(s.texte) : undefined;
		if (texte && !s.nom) return rendrePriere(texte, t, ind?.fiches[texte.id], renvois);
		return { nom: null, html: plier(langueDuLatin(rendre(s.nom ? avecLeNom(t, s.nom) : t, renvois)), s.texte ?? id) };
	}
	/** D'un seul tenant, le bouton de langue en tête. */
	const html = (s: SectionResolue, t?: string) => avecSonBouton(rendu(s, t), s.texte ?? id);
	function htmlOuvert(k: number): string {
		const h = avecSonFruit(k, rendu(sections[k], fruits.prieres.get(k)).html);
		// une dizaine a déjà la sienne
		return ouvrent.has(k) && !dansUnGroupe.has(k) ? avecInitiale(h) : h;
	}
	// le chapelet grain à grain : les cinq mystères de la page, avec ce qu'elle met à la fin de chaque dizaine
	const mysteres = $derived.by(() => {
		if (id !== 'prog:chapelet') return [];
		const out = sections.flatMap((s, k) => {
			const m = s.genre === 'texte' && s.origine === ligneVue?.id ? mystereDe(contenuDe(s, vie.corps)) : null;
			return m ? [{ ...m, k, suite: k + 1 }] : [];
		});
		for (const m of out) while (sections[m.suite]?.genre === 'texte' && sections[m.suite].origine !== ligneVue?.id) m.suite++;
		return out.length === 5 ? out : [];
	});
	/** Le fruit de chaque mystère : montré sous le titre (rang du mystère), ôté de la prière qui suit la dizaine (rang de l'invitée). */
	const fruits = $derived.by(() => {
		const sousLeTitre = new Map<number, string>();
		const prieres = new Map<number, string>();
		for (const m of mysteres)
			for (let k = m.k + 1; k < m.suite; k++) {
				const f = fruitDe(contenuDe(sections[k], vie.corps));
				if (!f) continue;
				sousLeTitre.set(m.k, `<div class="fruit">${rendre(f.fruit)}</div>`);
				prieres.set(k, f.priere);
			}
		return { sousLeTitre, prieres };
	});
	/**
	 * Réglage « Méditer selon le temps et le jour » : le texte du jour se lit avant la dizaine (rang du mystère). Le livre qui a sa
	 * propre offrande la met à la place de celle de Montfort ; tout le reste de la méthode demeure.
	 */
	const meditations = $derived.by(() => {
		const out = new Map<number, { m: Meditation; avant: string; apres: string; offrande?: string }>();
		for (const m of mysteres) {
			const k = sections.findIndex((s, i) => i > m.k && i < m.suite && s.meditation);
			if (k < 0) continue;
			const { livre, offrande: propre, hors_chapelet } = sections[k].meditation!;
			const lu = meditationDe(contenuDe(sections[k], vie.corps), propre);
			const montfort = contenuDe(sections[m.k], vie.corps);
			const i = montfort.indexOf('*Notre Père');
			const pret = (t: string) => html(sections[k], t);
			out.set(m.k, {
				avant: lu.offrande ? `### ${m.titre}\n\n${lu.offrande}` : montfort.slice(0, i),
				apres: montfort.slice(i),
				...(lu.offrande && { offrande: lu.offrande }),
				m: {
					debut: pret(lu.debut),
					...(lu.fruit && { fruit: pret(lu.fruit) }),
					...(lu.tout && { tout: pret(lu.tout) }),
					livre: rendre(livre).replace(/^<p>|<\/p>$/g, ''),
					...(hors_chapelet && { horsChapelet: true })
				}
			});
		}
		return out;
	});
	const reponses = vivantSelon(() => lireReponses, undefined);
	const selonLeTemps = $derived(reponses.v?.reponses?.[SELON_LE_TEMPS]?.v === 'oui');
	const avecSonFruit = (k: number, h: string) => {
		const fruit = fruits.sousLeTitre.get(k);
		return fruit ? h.replace('</h4>', () => `</h4>${fruit}`) : h;
	};
	const htmlDeLaSection = (k: number) => avecSonFruit(k, html(sections[k], fruits.prieres.get(k)));
	/**
	 * Le chapelet de saint Michel grain à grain : la section des neuf salutations, puis celle des quatre Notre Père, telles que
	 * la page les porte (Beringer 1925, n° 913) ; la prière reprend à la section qui les suit.
	 */
	const angelique = $derived.by(() => {
		if (id !== 'prog:couronne-angelique') return null;
		const k = sections.findIndex((s) => s.genre === 'texte' && salutationsDe(contenuDe(s, vie.corps)).length === ANGELIQUE.groupes);
		if (k < 0 || sections[k + 1]?.genre !== 'texte') return null;
		return { k, salutations: salutationsDe(contenuDe(sections[k], vie.corps)), suite: k + 2 };
	});
	/** Les trois couronnes de la petite couronne : chaque Je vous salue avec sa louange, telle que la page la porte. */
	const petites = $derived.by(() => {
		if (id !== 'prog:petite-couronne') return [];
		const out = sections.flatMap((s, k) => {
			const c = s.genre === 'texte' ? couronneDe(contenuDe(s, vie.corps)) : null;
			return c ? [{ ...c, k }] : [];
		});
		return out.length === PETITE_COURONNE.groupes ? out : [];
	});
	const forme = $derived(angelique ? ANGELIQUE : petites.length ? PETITE_COURONNE : ROSAIRE);
	/** Ce qui distingue les comptes gardés d'une même forme : les mystères du jour ; les deux autres couronnes n'en ont pas. */
	const compteDe = $derived(angelique ? 'Couronne angélique' : petites.length ? 'Petite couronne' : (ligneVue?.sousTitre ?? ''));
	const dizaines = $derived(
		angelique
			? [
					...angelique.salutations.map((x) => ({ titre: '', offrande: rendre(`### ${x.titre}\n\n${x.texte}`), fin: '' })),
					{ titre: '', offrande: html(sections[angelique.k + 1]), fin: '' }
				]
			: petites.length
				? petites.map((c, i) => ({
						titre: `${['Première', 'Deuxième', 'Troisième'][i]} couronne`,
						offrande: '',
						fin: rendre(c.fin),
						grains: c.louanges.map((x) => rendre(x))
					}))
				: mysteres.map((m) => ({
						titre: m.titre,
						offrande: (fruits.sousLeTitre.get(m.k) ?? '') + rendre(meditations.get(m.k)?.offrande ?? m.offrande),
						meditation: meditations.get(m.k)?.m,
						fin: [
							rendre(m.fin),
							...sections.slice(m.k + 1, m.suite).map((s, i) => (s.meditation ? '' : htmlDeLaSection(m.k + 1 + i)))
						].join('')
					}))
	);
	const oeuvresDesMysteres = $derived.by(() => {
		const sujets = illustrations?.pages[id];
		const s = sujets && !Array.isArray(sujets) ? sujets[ligneVue?.sousTitre ?? ''] : undefined;
		return dizaines.map((_, i) => (illustrations && s?.[i] ? choisir(illustrations, [s[i]], date) : null));
	});
	/** Au milieu des grains : l'œuvre de chaque mystère, ou celle de la page quand elle n'en a qu'une. */
	const oeuvresDesGrains = $derived(angelique || petites.length ? [oeuvre] : oeuvresDesMysteres);
	/**
	 * Les dizaines du chapelet et les trois couronnes de la petite couronne : chacune dans son cadre, avec ce que la page met à sa
	 * fin. Par rang de la première section : la fin (non comprise) et le rang de la dizaine.
	 */
	const groupes = $derived.by(() => {
		const debuts = mysteres.length
			? mysteres.map((m) => [m.k, m.suite])
			: id === 'prog:petite-couronne'
				? sections.flatMap((s, k) => (s.genre === 'texte' && /^## I{1,3} — /.test(contenuDe(s, vie.corps)) ? [[k, k + 1]] : []))
				: [];
		return new Map(debuts.map(([k, fin], i) => [k, { fin, rang: i + 1, sur: debuts.length }]));
	});
	const dansUnGroupe = $derived(new Set([...groupes].flatMap(([k, g]) => sections.slice(k, g.fin).map((_, i) => k + i))));
	/** Les prières de fin de dizaine, une fois chacune : leur titre, leur raison et leur source, repliés après les cinq dizaines. */
	const invitesDesDizaines = $derived(
		mysteres.length
			? sections.flatMap((_, k) => (dansUnGroupe.has(k) && sections[k].origine !== ligneVue?.id && nouveauTexte(k) ? [k] : []))
			: []
	);
	const auxGrains = $derived(!!page.state.grains && dizaines.length > 0);
	/** Relu à chaque fermeture : le bouton propose alors de reprendre. */
	const commence = $derived(!auxGrains && grainDit(date, compteDe, undefined, forme) > 0);
	/** Les cinq dizaines dites : la page reprend à la prière qui les suit. */
	async function apresLesGrains() {
		garderGrain(date, compteDe, 0, undefined, forme);
		const suite = angelique?.suite ?? (petites.length ? petites[2].k + 1 : mysteres[4].suite);
		history.back();
		await tick();
		// la prière qui suit ouvre souvent sa propre partie : c'est à elle qu'on revient, rouverte si on l'avait repliée
		const partie = main?.querySelector<HTMLDetailsElement>(`[data-partie="${suite}"]`);
		if (partie) partie.open = true;
		const cible = partie ?? main?.querySelector(`[data-section="${CSS.escape(cleDe(suite))}"]`);
		setTimeout(() => cible?.scrollIntoView({ block: 'start' }), 60);
	}
	const titreDe = (s: SectionResolue) => s.titre ?? (s.texte ? vie.textes.get(s.texte)?.titre : '') ?? '';
	/** Le titre d'un texte ne se répète pas : texte coupé en morceaux, invité dit à chaque dizaine. */
	const dernierMorceau = (k: number) =>
		!sections.slice(k + 1).some((x) => x.texte === sections[k].texte && x.origine === sections[k].origine);
	/** Le texte suit un titre de mise en page (page composée) : son propre titre ne s'ajoute pas. */
	const sousUnTitre = (k: number) =>
		k > 0 &&
		(sections[k - 1].genre === 'editorial' || (sections[k - 1].genre === 'partie' && sections[k - 1].origine === sections[k].origine));
	/** Page composée (elle porte ses propres titres) : ses textes n'ajoutent pas leur titre ; les invités, si. */
	const composee = $derived(sections.some((s) => s.genre === 'editorial'));
	const avecTitre = (k: number) =>
		(!!sections[k - 1]?.titres && !!titreDe(sections[k])) ||
		(nouveauTexte(k) &&
			!dansUnGroupe.has(k) &&
			!sousUnTitre(k) &&
			!sections[k].suite &&
			!(composee && sections[k].origine === (ligneVue?.id ?? id)));
	/** Prière insérée dans la page : elle dit elle-même pourquoi elle est là, une fois, à sa première place. */
	const pourquoiDeLInvite = (k: number) => {
		const s = sections[k];
		const ditSaRaison = (x: SectionResolue) => x.origine === s.origine && (x.genre === 'examen' || (x.genre === 'texte' && !x.depliable));
		return !voir && s.origine !== id && sections.findIndex(ditSaRaison) === k ? vie.jr?.pourquoi[s.origine] : undefined;
	};
	const nouveauTexte = (k: number) => !sections.slice(0, k).some((x) => x.texte === sections[k].texte && x.origine === sections[k].origine);
	/**
	 * Parties de la page (« Prière du matin », « Offrande de la journée ») : chaque partie replie les sections qui la suivent,
	 * jusqu'à la suivante. Une partie vide ce jour-là (rien d'inséré à son point) ne s'affiche pas.
	 */
	const parties = $derived.by(() => {
		const out: { tete?: SectionResolue; k: number; membres: number[] }[] = [{ k: -1, membres: [] }];
		sections.forEach((s, k) => {
			if (s.genre === 'partie') out.push({ tete: s, k, membres: [] });
			else out[out.length - 1].membres.push(k);
		});
		return out.filter((p) => p.membres.length);
	});

	// aérer une page de plusieurs prières (aeration.ts) : une petite œuvre aux grandes frontières, un ornement aux autres
	const respirations = $derived(souffles(sections, (k) => contenuDe(sections[k], vie.corps).length));
	const aeree = $derived(respirations.size > 0);
	/** Les prières qui suivent une respiration reçoivent l'initiale ; ornée, là où une partie s'ouvre sans œuvre. */
	const ouvrent = $derived.by(() => {
		const out = new Map<number, 'simple' | 'ornee'>();
		for (const [k, x] of respirations)
			if (x.texte !== undefined) out.set(x.texte, x.force === 'grande' && !petitesOeuvres.has(k) ? 'ornee' : 'simple');
		return out;
	});
	let classements = $state.raw<Record<string, ClassementTexte> | null>(null);
	let pretes = $state(false);
	Promise.all([chargerIllustrations(), chargerClassements()]).then(([, c]) => {
		classements = c ?? {};
		pretes = true;
	});
	/** Un objet seulement deviné ne choisit pas d'image (comme sur la page de la prière). */
	const objetsDe = (t: string) => {
		const texte = vie.textes.get(t);
		if (!texte) return [];
		const { valeurs, devinees } = dimensionsEffectives(texte, classements?.[t]);
		return devinees.has('objet') ? [] : (valeurs.objet ?? []);
	};
	const petitesOeuvres = $derived(
		illustrations && vie.jour && classements
			? oeuvresDesSouffles(illustrations, sections, respirations, titreDe, objetsDe, vie.jour, oeuvre)
			: new Map<number, never>()
	);

	/** « Fait » : la ligne cochée, puis retour à la liste du jour, à cette ligne (décision du 22 nov.). */
	async function faire(l: Ligne, f: number, n: number) {
		const suffixe = laDate.suffixe;
		oublierPlace(id);
		if (id === 'prog:chapelet') garderGrain(date, '', 0);
		if (id === 'prog:couronne-angelique') garderGrain(date, '', 0, undefined, ANGELIQUE);
		if (id === 'prog:petite-couronne') garderGrain(date, '', 0, undefined, PETITE_COURONNE);
		muet = true;
		await cocher(l, date, f, idsPratiques);
		// décocher laisse sur la page
		if (f < n && f + 1 >= n)
			await goto(facultative && facultative.dans !== AUJOURDHUI ? lienDe(facultative.dans) : `/${suffixe}#ligne-${l.id}`);
	}

	// Reprendre (reprise.ts) : la place se garde en lisant, par section et paragraphe. À une nouvelle ouverture, la page la
	// propose en tête ; après un rechargement (mise à jour comprise) ou le bouton retour, elle s'y remet d'elle-même.
	let main = $state<HTMLElement>();
	const cleDe = (k: number) => `${k}:${sections[k].texte ?? sections[k].genre}`;
	const finie = $derived(!!ligne && faites(ligne) >= recitations(ligne));
	let gardee = $state.raw<Place | null>(null);
	$effect(() => {
		const [i, d] = [id, date];
		untrack(() => (gardee = placeDe(i, d)));
	});
	const proposee = $derived(
		gardee && !finie && gardee.date === date && gardee.voir === voir && sections.some((_, k) => cleDe(k) === gardee!.section)
			? gardee
			: null
	);
	let dOffice = $state(rechargee());
	afterNavigate((n) => {
		if (n.type === 'popstate') dOffice = true;
	});
	async function reprendre() {
		const p = proposee;
		gardee = null;
		await tick();
		if (p && main) allerA(main, p);
	}
	$effect(() => {
		// les petites œuvres posées, la page ne bouge plus
		if (dOffice && proposee && main && pretes) {
			dOffice = false;
			reprendre();
		}
	});
	/** Pratique faite : on ne garde plus rien, jusqu'à ce qu'on remonte en tête de page. */
	let muet = false;
	function noterLaPlace() {
		if (!main || !vie.jr) return;
		const lue = placeLue(main);
		if (!lue) muet = false;
		else if (!muet && !finie) garderPlace(id, { ...lue, date, voir, vuLe: Date.now() });
	}
	beforeNavigate(noterLaPlace);
	$effect(() => {
		if (finie) oublierPlace(id);
	});
	$effect(() => {
		let minuterie: ReturnType<typeof setTimeout> | undefined;
		const defile = () => {
			minuterie ??= setTimeout(() => {
				minuterie = undefined;
				noterLaPlace();
			}, 400);
		};
		const cache = () => document.visibilityState === 'hidden' && noterLaPlace();
		window.addEventListener('scroll', defile, { passive: true });
		window.addEventListener('pagehide', noterLaPlace);
		document.addEventListener('visibilitychange', cache);
		return () => {
			clearTimeout(minuterie);
			window.removeEventListener('scroll', defile);
			window.removeEventListener('pagehide', noterLaPlace);
			document.removeEventListener('visibilitychange', cache);
		};
	});
	const dateFr = $derived(new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
</script>

<svelte:head><title>{titre || 'Pratique'} — Hortus Sacrum</title></svelte:head>

{#snippet tete()}
	<div class="tete-page">
		<p class="etiquette">{dateFr}</p>
		<h1><TitreLie texte={titre.replaceAll(' :', '\u00a0:')} /></h1>
		{#if ligneVue?.sousTitre}<p class="sous-titre">{ligneVue.sousTitre}</p>{/if}
		{#if ligne?.heures?.length}<p class="petit">{ligne.heures.join(' · ')}</p>{:else if ligne?.fois}<p class="petit">
				{ligne.fois} fois par jour
			</p>{/if}
		{#if ligne && minutesDUneRecitation(ligne, vie.corps) > 0}<p class="petit">
				≈ {enMinutes(minutesDUneRecitation(ligne, vie.corps))}{facultative?.dans === AUJOURDHUI ? ' de lecture' : ''}
			</p>{/if}
		{#if !voir}<Pourquoi phrases={[id, ...(ligne?.annotations ?? []).map((a) => a.source)].map((x) => vie.jr?.pourquoi[x])} />{/if}
		<Ornement nom="fleuron" />
		{#if proposee}
			<button type="button" class="reprendre" onclick={reprendre}
				><span class="ou">Reprendre{proposee.nom ? ` à : ${proposee.nom}` : ''}</span></button
			>
		{/if}
	</div>
	<Illustration {oeuvre} attendre={false} livre />
	{#if variantes.length > 1}
		<p class="variantes interface">
			{#each variantes as [nom, d] (nom)}
				<a href={lienVariante(d)} aria-current={ligneVue?.sousTitre === nom ? 'true' : undefined}>{nom}</a>
			{/each}
		</p>
	{/if}
	{#each ligne?.annotations ?? [] as a (a.source)}
		<p class="annotation"><span class="rub">✠</span> {a.texte}</p>
	{/each}
{/snippet}

<!-- le fondu d'entrée attend le texte : il ne se joue pas sur une page encore vide -->
<main class="page livre" class:entree={!!vie.jr} class:aere={aeree} data-prete={vie.jr && fichesLues ? '' : undefined} bind:this={main}>
	<div class="page-gauche">
		<div class="barre-page">
			{#if hote}
				<a class="retour" href={lienDe(hote.id)}><Icone nom="retour" taille={16} /> {hote.titre.split(' : ')[0]}</a>
			{:else}
				<a class="retour" href="/{laDate.suffixe}"><Icone nom="retour" taille={16} /> Aujourd’hui</a>
			{/if}
			<ModeEglise />
		</div>
		{#if vie.jr && (ligne || lecture)}{@render tete()}{/if}
	</div>
	<div class="page-droite">
		{#if !vie.jr || !fichesLues}
			<p class="aide">Préparation de la page…</p>
		{:else if !ligne && !lecture}
			<p>Cette pratique n’est pas au programme du {dateFr}.</p>
		{:else}
			{#snippet section(k: number)}
				{@const s = sections[k]}
				{@const hs = heuresDeLaSection(s)}
				{@const souffle = respirations.get(k)}
				{#if souffle}<Souffle force={souffle.force} oeuvre={petitesOeuvres.get(k)} />{/if}
				{#if s.genre === 'champ'}
					<section class="champ" data-section={cleDe(k)}>
						<!-- « Intentions particulières du jour » : la liste qui reste d'un jour à l'autre, la même qu'à la communion -->
						<h2 class="pc">Mes intentions</h2>
						<MesIntentions />
					</section>
				{:else if s.genre === 'examen' && s.examen}
					<div data-section={cleDe(k)}>
						<ExamenDuJour moment={s.examen} {date} />
						<Pourquoi phrases={[pourquoiDeLInvite(k)]} invite />
					</div>
				{:else if s.genre === 'editorial'}
					<div class="editorial lecture" data-section={cleDe(k)}>{@html rendre(s.contenu ?? '', vie.programme?.renvois)}</div>
				{:else if s.genre === 'notice'}
					<details class="notice" data-section={cleDe(k)}>
						<summary class="pc">{titreDe(s) || 'Notice'}</summary>
						<div class="lecture">{@html html(s)}</div>
						{#if s.texte && TEXTES_DES_INTENTIONS.includes(s.texte)}<NoteDesIntentions />{/if}
					</details>
				{:else if hs.length}
					{#if avecTitre(k) && sections.length > 1}<h2 class="titre-office">{titreDe(s)}</h2>{/if}
					<Office corps={vie.corps(s.texte!) ?? ''} rendu={(t) => html(s, t)} heures={hs} ligne={id} {date} coches={parId} />
				{:else if s.depliable}
					<details class="depliable" data-section={cleDe(k)}>
						<summary>{titreDe(s)}</summary>
						<div class="lecture">{@html html(s)}</div>
					</details>
				{:else}
					<!-- le J de Cormorant descend sur la troisième ligne : pas de lettrine à ces prières -->
					<section
						class="priere"
						class:sans-lettrine={contenuDe(s, vie.corps).startsWith('J')}
						class:invite={ligne && s.origine !== ligne.id}
						data-section={cleDe(k)}
					>
						{#if avecTitre(k)}
							<h2>
								{titreDe(s)}
								{#if s.heure}<span class="heure interface">à {s.heure}</span>{/if}
							</h2>
						{/if}
						{#if !dansUnGroupe.has(k)}<Pourquoi phrases={[pourquoiDeLInvite(k)]} invite />{/if}
						{#if s.offrandes && ligne}
							{@const [rubrique, priere] = rubriqueDeTete(contenuDe(s, vie.corps))}
							{#if rubrique}<div class="lecture">{@html html(s, rubrique)}</div>{/if}
							<Offrandes offrandes={s.offrandes} faites={coches.v === PAS_LUES ? undefined : faites(ligne)} />
							<div class="lecture">{@html html(s, priere)}</div>
							<p class="source-offrande">{s.offrandes.source}</p>
						{:else if meditations.has(k)}
							{@const jour = meditations.get(k)!}
							<div class="lecture">{@html html(s, jour.avant)}</div>
							<MeditationDuMystere m={jour.m} />
							<!-- dans son propre bloc : la consigne n'ouvre pas la prière, elle ne reçoit pas de lettrine -->
							<div><div class="lecture">{@html html(s, jour.apres)}</div></div>
						{:else}
							{@const nom = rendu(s, fruits.prieres.get(k)).nom}
							{#if nom}<BoutonLangue cle={s.texte} {nom} />{/if}
							<div class="lecture" class:ornee={ouvrent.get(k) === 'ornee'}>{@html htmlOuvert(k)}</div>
						{/if}
						{#if s.texte && !dansUnGroupe.has(k) && dernierMorceau(k)}
							<p class="seule"><a href="/prieres/{encodeURIComponent(s.texte)}">la prière seule, sa source et son indulgence</a></p>
						{/if}
					</section>
				{/if}
			{/snippet}

			{#snippet membres(ks: number[])}
				{#each ks as k (k)}
					{@const g = groupes.get(k)}
					{#if g}
						{#if mysteres[0]?.k === k && date >= iso(new Date())}
							<label class="selon-le-temps">
								<input
									type="checkbox"
									checked={selonLeTemps}
									onchange={(ev) => choisirReponse(SELON_LE_TEMPS, ev.currentTarget.checked ? 'oui' : '')}
								/>
								<span
									>Méditer selon le temps et le jour
									<small>Avant chaque dizaine, quelques lignes d’un livre ancien.</small></span
								>
							</label>
						{/if}
						{#if g.rang === 1 && dizaines.length}
							<p class="aux-grains">
								<button type="button" onclick={() => pushState('', { grains: true })}
									>{commence ? 'Reprendre grain à grain' : `Dire ${petites.length ? 'la couronne' : 'les dizaines'} grain à grain`}</button
								>
							</p>
						{/if}
						<div class="dizaine">
							<p class="reperes" aria-hidden="true">
								{#each { length: g.sur }, i (i)}<span class:dite={i < g.rang - 1} class:ici={i === g.rang - 1}></span>{/each}
							</p>
							{#each ks.filter((x) => x >= k && x < g.fin && !(sections[x].meditation && meditations.has(k))) as x (x)}{@render section(
									x
								)}{/each}
						</div>
						{#if g.rang === g.sur && invitesDesDizaines.length}
							<details class="notice">
								<summary class="pc"
									>{meditations.size
										? 'À chaque dizaine : d’où viennent ces textes'
										: 'À la fin de chaque dizaine : d’où viennent ces prières'}</summary
								>
								{#each invitesDesDizaines as x (x)}
									<div class="invitee">
										<h3>{titreDe(sections[x])}</h3>
										<Pourquoi phrases={[pourquoiDeLInvite(x)]} invite />
										<p class="seule">
											<a href="/prieres/{encodeURIComponent(sections[x].texte!)}">la prière seule, sa source et son indulgence</a>
										</p>
									</div>
								{/each}
							</details>
						{/if}
					{:else if !dansUnGroupe.has(k)}
						{#if angelique?.k === k}
							<p class="aux-grains">
								<button type="button" onclick={() => pushState('', { grains: true })}
									>{commence ? 'Reprendre grain à grain' : 'Dire la couronne grain à grain'}</button
								>
							</p>
						{/if}
						{@render section(k)}
					{/if}
				{/each}
			{/snippet}

			{#each parties as p (p.k)}
				{@const souffle = respirations.get(p.k)}
				{#if souffle}<Souffle force={souffle.force} oeuvre={petitesOeuvres.get(p.k)} />{/if}
				{#if p.tete}
					<details class="partie" data-partie={p.k} open={!p.tete.replie}>
						<summary><h2 class="pc">{p.tete.contenu}</h2></summary>
						{@render membres(p.membres)}
					</details>
				{:else}
					{@render membres(p.membres)}
				{/if}
			{/each}

			{#if oraisonPreparee() && vie.jr?.lectures.some((l) => l.id === 'lec:meditation')}
				<!-- l'oraison à ses heures, si on l'a demandé : annexe repliée, ni case ni durée ; rien quand la méditation n'est pas au programme -->
				{#if id === 'prog:priere-du-soir'}<OraisonPreparee {date} moment="veille" />
				{:else if id === 'prog:angelus'}<OraisonPreparee {date} moment="bouquet" />{/if}
			{/if}

			{#if petitesOeuvres.size}
				<div class="colophon">
					<p class="etiquette">Œuvres de cette page</p>
					<ul>
						{#each petitesOeuvres.values() as o (o.id)}
							<li><a href={o.page} target="_blank" rel="noopener"><em>{o.titre}</em>, {credit(o)}</a></li>
						{/each}
					</ul>
				</div>
			{/if}

			{#if facultative?.dans === AUJOURDHUI}
				<p class="seule">
					{#if sections.some((s) => s.texte === ANNEES_DE_LA_VIE)}<a href="/recollection/heures">Faire cet exercice en heures</a> ·
					{/if}<a href="/recollection">Régler la récollection</a>
				</p>
			{/if}

			{#each proposees as x (x.id)}
				<aside class="proposee" aria-labelledby="proposee-{x.id}">
					<p class="etiquette">Si vous le souhaitez</p>
					<h2 id="proposee-{x.id}">{x.titre}</h2>
					<p class="petit">
						Facultative, ≈ {enMinutes(minutesDUneRecitation(x, vie.corps))}{faites(x) ? ' · faite' : ''}
					</p>
					<p><a class="bouton" href={lienDe(x.id)}>Ouvrir : {x.titre}</a></p>
				</aside>
			{/each}

			{#if ligne}
				{@const n = recitations(ligne)}
				{@const f = faites(ligne)}
				<div class="fait">
					<!-- toute la ligne répond au doigt : le texte est l'étiquette de la case -->
					<label class="toucher">
						<Case libelle="{ligne.titre} : fait" bind:cochee={() => f >= n, () => faire(ligne, f, n)} />
						<span>{n > 1 ? `Récitations faites : ${f} sur ${n}` : f ? 'Fait' : 'Marquer comme fait'}</span>
					</label>
					{#if f && f < n && ligne.heures?.[f]}
						<!-- la case reste vide jusqu'à la dernière récitation : dire que celle-ci est notée -->
						<span class="notee" role="status">C’est noté. La suivante : {ligne.heures[f]}</span>
					{/if}
				</div>
			{/if}
		{/if}
	</div>
</main>
{#if auxGrains}
	<ChapeletGrains
		{date}
		mysteres={compteDe}
		{dizaines}
		oeuvres={oeuvresDesGrains}
		fermer={() => history.back()}
		achever={apresLesGrains}
		{forme}
		nom={angelique ? 'Le chapelet de saint Michel grain à grain' : petites.length ? 'La petite couronne grain à grain' : undefined}
		fini={angelique || petites.length ? 'La couronne est dite' : undefined}
	/>
{/if}

<style>
	.retour {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		text-decoration: none;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
	}
	.sous-titre {
		margin: 0;
		font-style: italic;
		color: var(--hs-encre-douce);
	}
	.aux-grains {
		margin: var(--hs-e5) 0 0;
		text-align: center;
	}
	.selon-le-temps {
		display: flex;
		align-items: flex-start;
		justify-content: center;
		gap: 12px;
		min-height: 44px;
		margin: var(--hs-e5) auto 0;
		max-width: 24rem;
		line-height: 1.35;
		cursor: pointer;
	}
	.selon-le-temps small {
		display: block;
		margin-top: 2px;
		font-variant: normal;
		letter-spacing: normal;
		text-transform: none;
		font-size: 0.875rem;
		color: var(--hs-encre-douce);
	}
	.variantes {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px 14px;
		font-size: var(--hs-t0);
	}
	.variantes a {
		text-decoration: none;
		color: var(--hs-encre-douce);
		padding: 6px 0;
		border-bottom: 1px solid transparent;
	}
	.variantes a[aria-current='true'] {
		color: var(--hs-encre);
		border-bottom-color: currentColor;
	}
	.reprendre {
		margin-top: var(--hs-e4);
		max-width: 100%;
	}
	.reprendre .ou {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.annotation {
		font-style: italic;
		color: var(--hs-encre-douce);
		margin: var(--hs-e2) 0;
	}
	.priere {
		margin-top: var(--hs-e5);
	}
	.priere.invite {
		padding-left: var(--hs-e3);
		border-left: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.priere h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e2);
	}
	.heure {
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
		margin-left: 8px;
	}
	.seule {
		margin: var(--hs-e2) 0 0;
		font-size: 0.875rem;
		text-align: right;
	}
	.source-offrande {
		margin: var(--hs-e3) 0 0;
		font-size: 0.875rem;
		font-style: italic;
		line-height: 1.4;
		color: var(--hs-encre-douce);
	}
	.notice,
	.depliable {
		margin-top: var(--hs-e4);
		border-block: var(--hs-cheveu) solid var(--hs-filet);
	}
	.notice summary,
	.depliable summary {
		padding: 12px 0;
		cursor: pointer;
		color: var(--hs-encre-douce);
	}
	/* une dizaine du chapelet, une couronne de la petite couronne : on la retrouve d'un regard, chapelet en main */
	.notice + .editorial {
		margin-top: var(--hs-e4);
	}
	.dizaine {
		margin-top: var(--hs-e7);
	}
	.aux-grains + .dizaine,
	summary + .dizaine {
		margin-top: var(--hs-e5);
	}
	.reperes {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 10px;
		margin: 0;
	}
	.reperes::before,
	.reperes::after {
		content: '';
		flex: 1;
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.reperes span {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		border: 1px solid var(--hs-or-texte);
	}
	.reperes .dite {
		background: var(--hs-or-texte);
	}
	.reperes .ici {
		width: 12px;
		height: 12px;
		border-color: var(--hs-rubrique);
		background: var(--hs-rubrique);
	}
	.dizaine .priere {
		margin-top: var(--hs-e4);
	}
	.dizaine .priere.invite {
		margin-top: var(--hs-e3);
		padding-left: 0;
		border-left: 0;
	}
	/* le mystère en titre ; la couronne, puis chacun de ses Je vous salue */
	.dizaine .priere:not(.invite) :global(.lecture > :is(h3, h4):first-child) {
		margin: 0 0 var(--hs-e4);
		font-family: var(--hs-titre);
		font-size: var(--hs-t3);
		font-style: normal;
		font-weight: 500;
		line-height: 1.2;
		text-align: center;
		text-wrap: balance;
		color: var(--hs-rubrique);
	}
	.dizaine .priere:not(.invite) :global(.lecture > h4:not(:first-child)) {
		margin: var(--hs-e5) 0 var(--hs-e2);
	}
	/* le fruit (app.css › .fruit) se tient tout contre le titre du mystère */
	.dizaine .priere :global(.lecture > h4:first-child:has(+ .fruit)) {
		margin-bottom: var(--hs-e1);
	}
	/* la consigne des dix Je vous salue : là où la page se quitte des yeux */
	.dizaine .priere:not(.invite) :global(.lecture:not(.meditation .lecture) > p:has(> em:only-child)) {
		margin: var(--hs-e4) 0;
		text-align: center;
		text-wrap: balance;
		color: var(--hs-rubrique);
	}
	/* une page facultative : proposée à part, sans case */
	.proposee {
		margin-top: var(--hs-e7);
		padding: var(--hs-e5) var(--hs-e4) 0;
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
		text-align: center;
	}
	.proposee h2 {
		margin: 0;
		font-size: var(--hs-t3);
	}
	.proposee p {
		margin: 0 0 var(--hs-e2);
	}
	.invitee {
		margin-bottom: var(--hs-e4);
	}
	.invitee h3 {
		margin: 0;
		font-size: var(--hs-t1, 1rem);
	}
	/* parties d'une longue page (prière du matin, du soir) : un titre qu'on replie pour s'arrêter et reprendre */
	.partie {
		margin-top: var(--hs-e6, 48px);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.partie > summary {
		display: flex;
		align-items: baseline;
		gap: 10px;
		min-height: 44px;
		padding-top: var(--hs-e3);
		cursor: pointer;
		list-style: none;
	}
	.partie > summary::-webkit-details-marker {
		display: none;
	}
	.partie > summary::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		border-right: 1.5px solid var(--hs-lapis);
		border-bottom: 1.5px solid var(--hs-lapis);
		transform: translateY(-3px) rotate(-45deg);
		transition: transform 0.15s;
	}
	.partie[open] > summary::before {
		transform: translateY(-5px) rotate(45deg);
	}
	.partie > summary h2 {
		margin: 0;
		font-size: var(--hs-t2);
		color: var(--hs-lapis);
	}
	@media (prefers-reduced-motion: reduce) {
		.partie > summary::before {
			transition: none;
		}
	}
	/* page aérée : les titres au milieu, comme dans un livre de prières ; plus de filet ni de trait en marge */
	.aere .partie {
		margin-top: 0;
		border-top: 0;
	}
	.aere .page-droite > .partie:first-child {
		margin-top: var(--hs-e5);
	}
	.aere .partie > summary {
		flex-direction: column-reverse;
		align-items: center;
		gap: 6px;
		padding: 0;
		text-align: center;
	}
	.aere .partie > summary::before,
	.aere .partie[open] > summary::before {
		border-color: var(--hs-or);
	}
	.aere .partie > summary h2 {
		font-size: clamp(1.375rem, 6.2vw, 1.75rem);
		line-height: 1.2;
		font-style: normal;
		text-wrap: balance;
	}
	.aere .priere {
		margin-top: var(--hs-e6);
	}
	.aere .priere.invite:has(> h2) {
		padding-left: 0;
		border-left: 0;
	}
	.aere .priere > h2 {
		text-align: center;
		text-wrap: balance;
		margin-bottom: var(--hs-e3);
	}
	.aere .priere :global(.lecture > h3) {
		margin-top: var(--hs-e7);
	}
	.aere .priere :global(.lecture > :is(h3, h4):first-child) {
		margin-top: var(--hs-e3);
	}
	.aere .priere:has(> h2) > :global(.pourquoi) {
		margin-inline: auto;
		text-align: center;
	}
	/* la source reste à portée, sans rayer la page de rouge */
	.aere .seule {
		margin-top: var(--hs-e3);
		text-align: center;
	}
	.aere .seule a {
		color: var(--hs-encre-douce);
		text-decoration-color: var(--hs-or-trait);
	}
	.colophon {
		margin-top: var(--hs-e7);
		font-size: 0.8125rem;
		line-height: 1.45;
		text-align: center;
		color: var(--hs-encre-douce);
	}
	.colophon ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.colophon a {
		color: inherit;
		text-decoration: none;
	}
	:global(:root[data-eglise]) .colophon {
		display: none;
	}
	@media print {
		.colophon {
			display: none;
		}
	}
	.titre-office {
		font-size: var(--hs-t2);
		margin: var(--hs-e5) 0 var(--hs-e2);
	}
	.champ {
		margin-top: var(--hs-e5);
	}
	.champ h2 {
		font-size: var(--hs-t1, 1rem);
		color: var(--hs-encre-douce);
	}
	.fait {
		margin: var(--hs-e7) 0 var(--hs-e5);
		padding-top: var(--hs-e4);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.toucher {
		display: flex;
		align-items: center;
		gap: 14px;
		min-height: 48px;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	/* le texte courant, non les petites capitales des étiquettes de formulaire (app.css) */
	.toucher > span {
		margin: 0;
		font: inherit;
		letter-spacing: normal;
		text-transform: none;
		color: inherit;
	}
	.notee {
		display: block;
		color: var(--hs-encre-douce);
		font-style: italic;
	}
</style>
