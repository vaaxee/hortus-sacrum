/**
 * « Me parler de vous », la partie facultative de la première ouverture (docs/conception/QUESTIONNAIRE_2027-01.md) : les
 * questions, dans l'ordre, et ce qu'elles écrivent. Rien n'est stocké ici : les réponses vont dans `meta['profil-reponses']`
 * (reponses.ts), les dates dans le Profil (dates-profil.ts). « Passer » n'écrit rien. Le temps et les prières : choix.ts.
 * Les phrases sont celles de « Vos réponses » (Profil) : rien n'y est dit obligatoire que le livre ne dise.
 */
import type { Journee } from '../programme/types.ts';
import type { ProfilReponses } from '../reponses.ts';

export interface Choix {
	v: string;
	nom: string;
	/** Ce que la réponse change, dit aussitôt. */
	effet?: string;
}
export interface Question {
	id: string;
	/** Rang de la question pour qui la lit (« 2 sur 3 ») ; une sous-question garde celui de sa question. */
	numero: number;
	/** Œuvre ancienne déjà livrée (data/programme/illustrations.json). */
	oeuvre: string;
	titre: string;
	genre: 'choix' | 'objets' | 'bapteme' | 'sacrements';
	/** Clé de la réponse (`Quand.reponses`). */
	cle?: string;
	choix?: Choix[];
	aide: string;
	source?: string;
	/** Les cases d'une question « objets ». */
	objets?: Objet[];
	/** N'est posée que si cette réponse a cette valeur. */
	si?: { cle: string; v: string };
}

/** Espaces insécables du français : devant « ? », « ; », « : », et dans les guillemets. Rien d'autre ne change. */
export const typo = (s: string): string => s.replace(/ ([?;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** Un objet bénit que l'on porte, ou une confrérie dont on est : une case, qui écrit la même réponse que « Vos réponses » (Profil). */
export interface Objet {
	/** Clé de la réponse (`Quand.reponses`). */
	id: string;
	nom: string;
	aide?: string;
	/** Ce que la case écrit ; `imposition` : une seconde case dit qu'un prêtre l'a imposé (`impose`). */
	v: string;
	imposition?: true;
	effet: string;
	/** Ce qu'il est, d'après le livre. */
	quoi: string;
	source: string;
	oeuvre: string;
	derriere?: string;
}
const RIEN = 'Rien ne s’ajoute à votre journée : aucune prière n’est demandée en plus.';
const OBJETS_LIVRES: Objet[] = [
	{
		id: 'scapulaire-carmel',
		nom: 'Scapulaire brun du Mont-Carmel',
		v: 'porte',
		imposition: true,
		oeuvre: 'therese-rubens',
		effet:
			'À la fin du chapelet, une invocation s’ajoute, une fois : « Reine, parure du Carmel, priez pour nous ». Elle est conseillée, non obligatoire. Le 16 juillet, la prière de saint Simon Stock, Flos Carmeli, s’ajoute à la prière du matin.',
		quoi: 'Deux morceaux de laine brune reliés par des cordons : l’habit du Carmel en petit. « Imposé » veut dire qu’un prêtre autorisé l’a béni et vous l’a remis. Aucune prière quotidienne n’est exigée pour être de la confrérie.',
		source:
			'Beringer, Les Indulgences, 1925, t. II, n° 239, p. 187-190 ; Enchiridion de 1952, n° 405 ; Flos Carmeli : missel des Carmes, 1953, et La Porte Latine.'
	},
	{
		id: 'medaille-miraculeuse',
		nom: 'Médaille miraculeuse',
		v: 'oui',
		oeuvre: 'immaculee-murillo',
		effet: 'La supplique du 27 de chaque mois est dans votre journée, à son jour.',
		quoi: 'Aucune prière n’est obligatoire ; on conseille de redire souvent son invocation. Faites-la bénir : ses indulgences le demandent.',
		source: 'Beringer, t. I, n° 911-912, p. 475-477.'
	},
	{
		id: 'medaille-saint-benoit',
		nom: 'Médaille de saint Benoît',
		v: 'oui',
		oeuvre: 'benoit-zurbaran',
		effet: RIEN,
		quoi: 'D’un côté, saint Benoît tient la croix et sa Règle ; de l’autre, une croix et les premières lettres de mots latins, dont « Que la sainte Croix soit ma Lumière ». Elle rappelle ce que fut la croix pour saint Benoît.',
		source: 'Beringer, t. I, n° 915-918, p. 480-485.'
	},
	{
		id: 'cordon-saint-joseph',
		nom: 'Cordon de saint Joseph',
		v: 'oui',
		oeuvre: 'joseph-kupelwieser',
		effet: 'Les sept Gloria Patri de chaque jour sont dans votre journée.',
		quoi: 'Un cordon bénit, porté pour honorer la pureté de saint Joseph. Sept Gloria par jour sont conseillés, non obligatoires.',
		source: 'Beringer, t. II, n° 266, p. 256-257.'
	},
	{
		id: 'scapulaire-saint-michel',
		nom: 'Scapulaire de saint Michel',
		v: 'oui',
		oeuvre: 'michel-lathem',
		effet:
			'Chaque soir, à la fin de la prière du soir, une courte prière à saint Michel s’ajoute. C’est un choix, non une obligation ; elle n’a pas d’indulgence.',
		quoi: 'Deux petits écussons, un bleu et un noir, avec les mots Quis ut Deus ?, « Qui est comme Dieu ? ». Aucune prière n’est obligatoire.',
		source: 'Beringer, t. II, n° 264 et 264 a, p. 251-253 ; prière : La Porte Latine, « Prières à Saint Michel ».',
		derriere: 'Scapulaires'
	},
	{
		id: 'scapulaire-autre',
		nom: 'Un autre scapulaire',
		aide: 'Bleu, rouge, noir ou blanc',
		v: 'oui',
		oeuvre: 'carmel-aguilera',
		effet: RIEN,
		quoi: 'Le bleu honore l’Immaculée Conception ; le rouge, la Passion ; le noir, les sept Douleurs de la sainte Vierge ; le blanc, la très sainte Trinité. Le bleu et le rouge ne demandent aucune inscription ; pour le noir, on est inscrit à la confrérie des Servites.',
		source: 'Beringer, t. I, n° 941 et 945-948, p. 503-513 ; t. II, n° 200, p. 71-72, et n° 247, p. 214-216.',
		derriere: 'Scapulaires'
	},
	{
		id: 'medaille-scapulaire',
		nom: 'Médaille-scapulaire',
		aide: 'À la place d’un scapulaire de laine',
		v: 'oui',
		oeuvre: 'sacre-coeur-bening',
		effet: RIEN,
		quoi: 'D’un côté Jésus montrant son Sacré-Cœur, de l’autre la sainte Vierge. Elle remplace le scapulaire de laine pour qui l’a d’abord reçu ; elle reçoit autant de bénédictions qu’elle remplace de scapulaires. Elle ne remplace pas ceux des tiers-ordres.',
		source: 'Beringer, t. I, n° 937-938, p. 499-500 (décret du 16 décembre 1910).',
		derriere: 'Scapulaires'
	},
	{
		id: 'cordon-autre',
		nom: 'Cordon de saint François ou de saint Thomas',
		v: 'oui',
		oeuvre: 'francois-carracci',
		effet: RIEN,
		quoi: 'Le cordon de saint François se porte autour des reins ; le premier est bénit et donné par un prêtre qui en a le pouvoir. Celui de saint Thomas d’Aquin, à quinze nœuds, est celui de la Milice angélique : on le reçoit d’un prêtre autorisé.',
		source: 'Beringer, t. II, n° 271-272, p. 269-273.',
		derriere: 'Cordons'
	}
];
const soigne = (o: Objet): Objet => ({ ...o, effet: typo(o.effet), quoi: typo(o.quoi) });
export const OBJETS: Objet[] = OBJETS_LIVRES.map(soigne);
/** Confréries et tiers-ordres : chacun ajoute ce que son livre demande à l'associé, et rien de plus. */
export const APPARTENANCES: Objet[] = [
	{
		id: 'apostolat-de-la-priere',
		nom: 'Apostolat de la prière',
		v: 'oui',
		oeuvre: 'sacre-coeur-bening',
		effet:
			'Dans la prière du matin, l’offrande du P. Ramière s’ajoute ; les jours où il y a un acte d’abandon ou une recommandation de la journée, elle prend sa place.',
		quoi: 'On y offre chaque jour à Dieu ses prières, ses actions et ses souffrances, en union avec le Cœur de Jésus. C’est le premier degré, le seul essentiel ; aucune formule n’est imposée.',
		source: 'Beringer, t. II, n° 231, p. 145-150 ; offrande : Ramière, L’Apostolat de la prière, 1864, p. 305-309.'
	},
	{
		id: 'confrerie-du-rosaire',
		nom: 'Confrérie du Rosaire, ou Rosaire vivant',
		v: 'oui',
		oeuvre: 'rosaire-murillo',
		effet: 'Rien ne s’ajoute : le chapelet de chaque jour y suffit.',
		quoi: 'La confrérie demande le rosaire chaque semaine, avec ses quinze mystères, en une ou plusieurs fois ; l’omettre n’est pas un péché. Le Rosaire vivant demande une dizaine par jour.',
		source: 'Beringer, t. II, n° 236, p. 168-174, et n° 240, p. 183-185.'
	},
	{
		id: 'tiers-ordre-saint-francois',
		nom: 'Tiers-ordre de saint François',
		v: 'oui',
		oeuvre: 'francois-crivelli',
		effet: 'Les douze Pater, Ave et Gloria de chaque jour sont dans votre journée.',
		quoi: 'La règle les demande aux laïques qui ne disent ni le bréviaire ni le petit Office, sauf s’ils en sont empêchés pour raison de santé. Si vous dites l’un des deux, ne cochez pas.',
		source: 'Beringer, t. II, n° 365-372, p. 361-363.'
	},
	{
		id: 'garde-d-honneur',
		nom: 'Garde d’honneur du Sacré-Cœur',
		v: 'oui',
		oeuvre: 'plaies-bening',
		effet: 'L’offrande de l’Heure de garde est dans votre journée. Vous la dites à l’heure que vous avez choisie.',
		quoi: 'On choisit une heure de la journée et on l’offre au Cœur de Jésus, sans rien changer à ses occupations. Elle est née à la Visitation de Bourg, en 1863.',
		source: 'Beringer, t. II, n° 227, p. 138-139 ; offrande : Manuel de la Garde d’honneur, 1886, p. 131-132.'
	}
].map(soigne);
const PORTE = ['impose', 'porte', 'oui'];
export const porte = (v: string | undefined): boolean => PORTE.includes(v ?? '');
/**
 * Ce qu'écrit la case d'un objet. Décocher n'est pas dire « non » : la réponse s'efface, ou redevient celle d'avant (`avant`, lue à
 * l'ouverture du parcours), pour qu'un toucher par erreur ne perde ni un « non » ni une imposition déjà dite.
 */
export const reponseObjet = (o: Objet, oui: boolean, avant: string): string => (porte(avant) === oui ? avant : oui ? o.v : '');

const LISTE: Question[] = [
	{
		id: 'porte',
		numero: 1,
		oeuvre: 'therese-rubens',
		titre: 'Portez-vous l’un de ces objets bénits ?',
		genre: 'objets',
		objets: OBJETS,
		aide: 'Cochez seulement ce que vous portez. Porter l’un d’eux n’oblige à aucune prière de plus.'
	},
	{
		id: 'carmel-office',
		numero: 1,
		oeuvre: 'therese-rubens',
		titre: 'Un prêtre a-t-il changé pour vous le petit Office de la sainte Vierge en une autre prière ?',
		genre: 'choix',
		cle: 'carmel-office',
		si: { cle: 'scapulaire-carmel', v: 'impose' },
		choix: [
			{ v: 'chapelet', nom: 'Oui, en chapelet', effet: 'Le chapelet de chaque jour est déjà dans votre journée.' },
			{ v: 'autre', nom: 'Oui, en autre chose', effet: 'Tenez-vous à ce que le prêtre vous a fixé.' },
			{ v: 'non', nom: 'Non', effet: 'Le petit Office se trouve dans Lecture › Office. Le chapelet seul ne le remplace pas.' },
			{ v: 'inconnu', nom: 'Je ne sais pas', effet: 'Demandez-le à votre prêtre.' }
		],
		aide: 'Seulement pour ceux qui cherchent le privilège du samedi : il demande de porter le scapulaire, de garder la chasteté de son état, et de dire chaque jour le petit Office. Un prêtre qui en a le pouvoir peut changer cette prière. On ne la change pas soi-même.',
		source: 'Beringer, t. II, p. 190-192.'
	},
	{
		id: 'appartenances',
		numero: 2,
		oeuvre: 'rosaire-murillo',
		titre: 'Faites-vous partie de l’une d’elles ?',
		genre: 'objets',
		objets: APPARTENANCES,
		aide: 'Seulement si vous y êtes inscrit. Sinon, passez : rien ne vous est demandé.'
	},
	{
		id: 'bapteme',
		numero: 3,
		oeuvre: 'bapteme-flandes',
		titre: 'Quand avez-vous été baptisé ?',
		genre: 'bapteme',
		aide: 'L’anniversaire de votre baptême sera rappelé la veille, avec une action de grâces le jour même. Seuls le jour et le mois comptent ; si vous ne les savez pas, passez.',
		source:
			'Neuvaine : Hammer, Mary, Help of Christians, New York, 1909, p. 237-258 ; sa place avant l’anniversaire est un choix de l’application.'
	},
	{
		id: 'sacrements',
		numero: 4,
		oeuvre: 'communion-heures',
		titre: 'Et vos autres sacrements ?',
		genre: 'sacrements',
		aide: 'Pour chaque date donnée : un rappel la veille, et une action de grâces proposée le jour même. C’est un choix de l’application. Le mariage, l’ordination et le saint patron se renseignent dans le Profil.'
	}
];

const valeur = (p: ProfilReponses | undefined, cle: string) => p?.reponses?.[cle]?.v ?? '';

export const QUESTIONS: Question[] = LISTE.map((q) => ({
	...q,
	titre: typo(q.titre),
	aide: typo(q.aide),
	choix: q.choix?.map((c) => ({ ...c, effet: c.effet && typo(c.effet) }))
}));

/** Les questions posées à cette personne, dans l'ordre : une sous-question ne paraît que sur la réponse qui l'appelle. */
export function questionsPosees(p: ProfilReponses | undefined): Question[] {
	return QUESTIONS.filter((q) => !q.si || valeur(p, q.si.cle) === q.si.v);
}

export interface Changement {
	genre: 'ajout' | 'insertion' | 'retrait';
	/** Titre de la ligne (ajoutée, retirée, ou hôte de la prière insérée). */
	titre: string;
	/** « Pourquoi aujourd'hui ? » de la journée calculée. */
	pourquoi?: string;
}

/**
 * Ce que les réponses changent un jour donné : la journée calculée avec elles, comparée à la même sans elles. Lignes
 * ajoutées, prières insérées dans une ligne, lignes retirées ; chaque ajout porte sa phrase « Pourquoi ? ». `montree` :
 * seulement les lignes que la liste montre (le temps choisi en cache), pour ne rien annoncer qu'on ne verra pas.
 */
export function changements(avec: Journee, sans: Journee, montree: (l: Journee['lignes'][number]) => boolean = () => true): Changement[] {
	const avant = new Map(sans.lignes.map((l) => [l.id, new Set(l.invites)]));
	const apres = new Set(avec.lignes.map((l) => l.id));
	const out: Changement[] = [];
	for (const l of avec.lignes) {
		if (!montree(l)) continue;
		const invites = avant.get(l.id);
		if (!invites) out.push({ genre: 'ajout', titre: l.titre, pourquoi: avec.pourquoi[l.id]?.texte });
		else
			for (const i of l.invites) if (!invites.has(i)) out.push({ genre: 'insertion', titre: l.titre, pourquoi: avec.pourquoi[i]?.texte });
	}
	for (const l of sans.lignes) if (!apres.has(l.id) && montree(l)) out.push({ genre: 'retrait', titre: l.titre });
	return out;
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
/** « 20 mai », « 1er mars ». */
export const jourEtMois = (jour: number, mois: number): string => `${jour === 1 ? '1er' : jour} ${MOIS[mois - 1]}`;

/** Les neuf jours qui finissent la veille d'un anniversaire : premier et dernier jour (année ordinaire). */
export function neuvaineAvant(jour: number, mois: number): { du: string; au: string } {
	const le = (recul: number) => {
		const d = new Date(2027, mois - 1, jour - recul);
		return jourEtMois(d.getDate(), d.getMonth() + 1);
	};
	return { du: le(9), au: le(1) };
}
