/**
 * Où en est le parcours de première ouverture, d'après `meta['profil-reponses']` : de quoi décider, sur Aujourd'hui, s'il
 * s'ouvre ou se propose, sans charger le parcours lui-même.
 */
import type { ProfilReponses } from '../reponses.ts';

/** `etape` d'un parcours fini. Sept, comme les sept questions d'avant janvier 2027 : qui les avait finies n'est pas rappelé. */
export const FINI = 7;

/** Une app neuve où rien n'a encore été dit ni remis à plus tard : le parcours s'ouvre de lui-même, une seule fois. */
export const jamaisVu = (p: ProfilReponses | undefined): boolean => !p?.vu && !Object.values(p?.reponses ?? {}).some((r) => r.v);

/** `etape` d'un parcours commencé depuis que les nouveaux ont leurs propres cases (choix.ts, `ECARTES_NEUF`), et pas encore fini. */
export const COMMENCE = 1;
/** Interrompu puis repris, un tel parcours garde les mêmes règles. À ne lire que sur une app partie des quatre (seuil.ts). */
export const enCours = (p: ProfilReponses | undefined): boolean => (p?.etape ?? 0) >= COMMENCE && (p?.etape ?? 0) < FINI;

/** Le parcours a été ouvert et n'est pas allé au bout : l'accueil propose de le reprendre, sans jamais le rouvrir seul. */
export const aReprendre = (p: ProfilReponses | undefined): boolean => !!p?.vu && (p.etape ?? 0) < FINI;
