/**
 * Où en est le parcours de première ouverture, d'après `meta['profil-reponses']` : de quoi décider, sur Aujourd'hui, s'il
 * s'ouvre ou se propose, sans charger le parcours lui-même.
 */
import type { ProfilReponses } from '../reponses.ts';

/** Nombre de questions comptées (« 4 sur 7 ») ; vérifié contre la liste des questions (parcours.test.ts). */
export const TOTAL = 7;

/** Une app neuve où rien n'a encore été dit ni remis à plus tard : le parcours s'ouvre de lui-même, une seule fois. */
export const jamaisVu = (p: ProfilReponses | undefined): boolean => !p?.vu && !Object.values(p?.reponses ?? {}).some((r) => r.v);

/** Le parcours a été ouvert et n'est pas allé au bout : l'accueil propose de le reprendre, sans jamais le rouvrir seul. */
export const aReprendre = (p: ProfilReponses | undefined): boolean => !!p?.vu && (p.etape ?? 0) < TOTAL;
