/**
 * Parcours de première ouverture (docs/conception/PREMIERE_OUVERTURE.md, lot 4) : les questions, dans l'ordre, et ce
 * qu'elles écrivent. Rien n'est stocké ici : les réponses vont dans `meta['profil-reponses']` (reponses.ts), les dates
 * dans le Profil (dates-profil.ts), le temps dans le seuil habituel (vos-reponses.ts). « Passer » n'écrit rien.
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
	/** Rang de la question pour qui la lit (« 2 sur 7 ») ; une sous-question garde celui de sa question. */
	numero: number;
	/** Œuvre ancienne déjà livrée (data/programme/illustrations.json). */
	oeuvre: string;
	titre: string;
	genre: 'choix' | 'bapteme' | 'sacrements' | 'temps';
	/** Clé de la réponse (`Quand.reponses`). */
	cle?: string;
	choix?: Choix[];
	aide: string;
	source?: string;
	/** N'est posée que si cette réponse a cette valeur. */
	si?: { cle: string; v: string };
}

/** Espaces insécables du français : devant « ? », « ; », « : », et dans les guillemets. Rien d'autre ne change. */
export const typo = (s: string): string => s.replace(/ ([?;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

const LISTE: Question[] = [
	{
		id: 'carmel',
		numero: 1,
		oeuvre: 'therese-rubens',
		titre: 'Portez-vous le scapulaire brun du Mont-Carmel ?',
		genre: 'choix',
		cle: 'scapulaire-carmel',
		choix: [
			{
				v: 'impose',
				nom: 'Oui, un prêtre me l’a imposé',
				effet:
					'À la fin du chapelet, une invocation s’ajoute, une fois : « Reine, parure du Carmel, priez pour nous ». Elle est conseillée, non obligatoire. Le 16 juillet, la prière de saint Simon Stock, Flos Carmeli, s’ajoute à la prière du matin.'
			},
			{
				v: 'porte',
				nom: 'Je le porte, sans imposition',
				effet:
					'À la fin du chapelet, une invocation s’ajoute, une fois : « Reine, parure du Carmel, priez pour nous ». Elle est conseillée, non obligatoire. Le 16 juillet, la prière de saint Simon Stock, Flos Carmeli, s’ajoute à la prière du matin. Demandez l’imposition à un prêtre.'
			},
			{ v: 'non', nom: 'Non', effet: 'Rien ne change dans votre journée.' },
			{ v: 'inconnu', nom: 'Je ne sais pas', effet: 'Rien ne change dans votre journée.' }
		],
		aide: 'Deux morceaux de laine brune reliés par des cordons : l’habit du Carmel en petit. « Imposé » veut dire qu’un prêtre autorisé l’a béni et vous l’a remis. Aucune prière quotidienne n’est exigée pour être de la confrérie.',
		source:
			'Beringer, Les Indulgences, 1925, t. II, n° 239, p. 187-190 ; Enchiridion de 1952, n° 405 ; Flos Carmeli : missel des Carmes, 1953, et La Porte Latine.'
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
		id: 'medaille',
		numero: 2,
		oeuvre: 'immaculee-murillo',
		titre: 'Portez-vous la médaille miraculeuse ?',
		genre: 'choix',
		cle: 'medaille-miraculeuse',
		choix: [
			{
				v: 'oui',
				nom: 'Oui',
				effet: 'La supplique du 27 de chaque mois et l’invocation des dizaines du chapelet sont dans votre journée.'
			},
			{
				v: 'non',
				nom: 'Non',
				effet:
					'La supplique du 27 et son rappel de 17 h 30 ne vous sont pas proposés. L’invocation à la fin de chaque dizaine du chapelet reste, comme pour tous.'
			}
		],
		aide: 'Aucune prière n’est obligatoire ; on conseille de redire souvent son invocation. Faites-la bénir : ses indulgences le demandent.',
		source: 'Beringer, t. I, n° 911-912, p. 475-477.'
	},
	{
		id: 'michel',
		numero: 3,
		oeuvre: 'michel-lathem',
		titre: 'Portez-vous le scapulaire de saint Michel ?',
		genre: 'choix',
		cle: 'scapulaire-saint-michel',
		choix: [
			{
				v: 'oui',
				nom: 'Oui',
				effet:
					'Chaque soir, à la fin de la prière du soir, une courte prière à saint Michel s’ajoute. C’est un choix, non une obligation ; elle n’a pas d’indulgence.'
			},
			{ v: 'non', nom: 'Non', effet: 'Rien ne change dans votre journée.' }
		],
		aide: 'Deux petits écussons, un bleu et un noir, avec les mots Quis ut Deus ?, « Qui est comme Dieu ? ». Aucune prière n’est obligatoire.',
		source: 'Beringer, t. II, n° 264 et 264 a, p. 251-253 ; prière : La Porte Latine, « Prières à Saint Michel ».'
	},
	{
		id: 'cordon',
		numero: 4,
		oeuvre: 'joseph-kupelwieser',
		titre: 'Portez-vous le cordon de saint Joseph ?',
		genre: 'choix',
		cle: 'cordon-saint-joseph',
		choix: [
			{ v: 'oui', nom: 'Oui', effet: 'Les sept Gloria Patri de chaque jour sont dans votre journée.' },
			{
				v: 'non',
				nom: 'Non',
				effet:
					'Les sept Gloria Patri et le renouvellement du mercredi ne vous sont pas proposés. La prière à saint Joseph pour la pureté reste chaque jour.'
			}
		],
		aide: 'Un cordon bénit, porté pour honorer la pureté de saint Joseph. Sept Gloria par jour sont conseillés, non obligatoires.',
		source: 'Beringer, t. II, n° 266, p. 256-257.'
	},
	{
		id: 'bapteme',
		numero: 5,
		oeuvre: 'bapteme-flandes',
		titre: 'Quand avez-vous été baptisé ?',
		genre: 'bapteme',
		aide: 'L’anniversaire de votre baptême sera rappelé la veille, avec une action de grâces le jour même. Seuls le jour et le mois comptent ; si vous ne les savez pas, passez.',
		source:
			'Neuvaine : Hammer, Mary, Help of Christians, New York, 1909, p. 237-258 ; sa place avant l’anniversaire est un choix de l’application.'
	},
	{
		id: 'sacrements',
		numero: 6,
		oeuvre: 'communion-heures',
		titre: 'Et vos autres sacrements ?',
		genre: 'sacrements',
		aide: 'Pour chaque date donnée : un rappel la veille, et une action de grâces proposée le jour même. C’est un choix de l’application. Le mariage, l’ordination et le saint patron se renseignent dans le Profil.'
	},
	{
		id: 'temps',
		numero: 7,
		oeuvre: 'jerome-cima',
		titre: 'Combien de temps voulez-vous prier chaque jour ?',
		genre: 'temps',
		aide: 'L’essentiel : la prière du matin, l’Angélus, le chapelet, la prière du soir et les dévotions du plan de l’année. C’est un choix de l’application, non une règle : le reste n’est pas supprimé, et se retrouve pour un jour sur Aujourd’hui (bouton « Omnia »).'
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

/** Où reprendre : la première question dont le rang n'est pas encore passé ; rien si tout l'est. */
export function reprise(p: ProfilReponses | undefined): Question | undefined {
	return questionsPosees(p).find((q) => q.numero > (p?.etape ?? 0));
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
