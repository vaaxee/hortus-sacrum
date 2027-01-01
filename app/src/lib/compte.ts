/**
 * Compte : courriel et mot de passe ; mot de passe oublié et connexion de secours par un code reçu par courriel, saisi
 * dans l'app (un lien s'ouvrirait dans le navigateur, qui ne partage rien avec l'app de l'écran d'accueil).
 * L'adresse n'est jamais tenue pour vérifiée : le projet peut ouvrir un compte sans envoyer de courriel.
 */
import type { AuthError } from '@supabase/supabase-js';
import { get, writable } from 'svelte/store';
import { supabase } from './sync.ts';

export const LONGUEUR_MIN = 8;

/** Le courriel dont on attend le code : confirmation d'un compte neuf, connexion par code, mot de passe oublié. */
export type Code = 'inscription' | 'connexion' | 'oubli';
export type Resultat = { ok: true; code?: Code } | { ok: false; message: string };

/**
 * Le serveur peut-il envoyer un courriel ? Non : l'envoi a été abandonné (décision du 1er janv. 2027), static/secours.json le dit, et
 * l'app ne propose pas un code qui n'arriverait jamais (supabase/README.md, point 3). Au doute, non.
 */
export const courrielPret = writable(false);
export async function lireSecours(): Promise<void> {
	try {
		const r = await fetch('/secours.json');
		courrielPret.set(r.ok && ((await r.json()) as { courriel?: boolean }).courriel === true);
	} catch {
		courrielPret.set(false);
	}
}

const MESSAGES: Record<string, string> = {
	invalid_credentials:
		'Adresse ou mot de passe incorrect. Si votre compte a été ouvert avec un code reçu par courriel, il n’a pas encore de mot de passe : touchez «\u00a0Mot de passe oublié\u00a0» pour en choisir un.',
	user_already_exists:
		'Un compte existe déjà à cette adresse. Connectez-vous, ou touchez «\u00a0Mot de passe oublié\u00a0» pour choisir un nouveau mot de passe.',
	weak_password: 'Ce mot de passe est trop facile à deviner. Choisissez-en un plus long, avec des lettres et des chiffres.',
	same_password: 'C’est déjà votre mot de passe. Choisissez-en un autre.',
	email_address_invalid: 'Cette adresse de courriel n’est pas acceptée. Vérifiez-la.',
	otp_expired: 'Ce code n’est pas le bon, ou il a expiré. Vérifiez-le, ou demandez-en un nouveau.',
	otp_disabled: 'Aucun compte n’existe à cette adresse. Vérifiez-la, ou créez votre compte.',
	signup_disabled: 'La création de comptes est fermée pour le moment.',
	over_email_send_rate_limit: 'Trop de courriels ont été demandés. Attendez une heure avant d’en demander un autre.',
	over_request_rate_limit: 'Trop d’essais. Attendez quelques minutes, puis recommencez.',
	email_address_not_authorized: 'Le courriel n’a pas pu être envoyé à cette adresse.',
	reauthentication_needed:
		'Pour changer le mot de passe, déconnectez-vous, puis touchez «\u00a0Mot de passe oublié\u00a0» : un code vous sera envoyé par courriel.',
	user_banned: 'Ce compte est fermé.'
};
/** Les mêmes, quand aucun code ne peut être envoyé. */
const SANS_COURRIEL: Record<string, string> = {
	invalid_credentials: 'Adresse ou mot de passe incorrect. Vérifiez les deux, puis recommencez.',
	user_already_exists: 'Un compte existe déjà à cette adresse. Touchez «\u00a0J’ai déjà un compte\u00a0» pour vous connecter.',
	reauthentication_needed: 'Pour changer le mot de passe, déconnectez-vous, reconnectez-vous avec le mot de passe actuel, puis recommencez.'
};
SANS_COURRIEL.email_exists = SANS_COURRIEL.user_already_exists;
SANS_COURRIEL.current_password_required = SANS_COURRIEL.reauthentication_not_valid = SANS_COURRIEL.reauthentication_needed;
MESSAGES.email_exists = MESSAGES.user_already_exists;
MESSAGES.current_password_required = MESSAGES.reauthentication_not_valid = MESSAGES.reauthentication_needed;

/** Erreur de Supabase, en français simple. */
export function enClair(e: Pick<AuthError, 'message' | 'code' | 'status' | 'name'>): string {
	if (e.code && MESSAGES[e.code]) return (!get(courrielPret) && SANS_COURRIEL[e.code]) || MESSAGES[e.code];
	if (e.name === 'AuthRetryableFetchError' || !e.status) return 'Pas de réponse du serveur. Vérifiez votre réseau, puis recommencez.';
	if (e.status === 429) return MESSAGES.over_request_rate_limit;
	return 'Quelque chose n’a pas marché. Recommencez dans un moment.';
}
const echec = (e: AuthError): Resultat => {
	console.error('compte', e.code ?? e.message);
	return { ok: false, message: enClair(e) };
};

/** Ce qui manque aux champs, ou null. */
export function adresseFausse(courriel: string): string | null {
	return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(courriel.trim()) ? null : 'Cette adresse de courriel n’est pas complète.';
}
export function motDePasseFaux(mdp: string): string | null {
	return mdp.length >= LONGUEUR_MIN ? null : `Le mot de passe doit avoir au moins ${LONGUEUR_MIN} caractères.`;
}

const retour = () => `${location.origin}/reglages`;

/** Ouvre le compte. Selon le projet, on est connecté aussitôt, ou un code de confirmation part par courriel. */
export async function creerCompte(courriel: string, password: string): Promise<Resultat> {
	const { data, error } = await supabase().auth.signUp({ email: courriel.trim(), password, options: { emailRedirectTo: retour() } });
	if (error) return echec(error);
	if (data.session) return { ok: true };
	// adresse déjà prise : Supabase répond sans erreur ni identité, et n'envoie rien
	if (data.user && !data.user.identities?.length)
		return { ok: false, message: (get(courrielPret) ? MESSAGES : SANS_COURRIEL).user_already_exists };
	return { ok: true, code: 'inscription' };
}

export async function seConnecter(courriel: string, password: string): Promise<Resultat> {
	const { error } = await supabase().auth.signInWithPassword({ email: courriel.trim(), password });
	if (!error) return { ok: true };
	if (error.code !== 'email_not_confirmed') return echec(error);
	const envoi = await supabase().auth.resend({ type: 'signup', email: courriel.trim(), options: { emailRedirectTo: retour() } });
	return envoi.error ? echec(envoi.error) : { ok: true, code: 'inscription' };
}

/** Fait partir un code par courriel. */
export async function demanderCode(quoi: Code, courriel: string): Promise<Resultat> {
	const auth = supabase().auth;
	const email = courriel.trim();
	const { error } =
		quoi === 'oubli'
			? await auth.resetPasswordForEmail(email, { redirectTo: retour() })
			: quoi === 'inscription'
				? await auth.resend({ type: 'signup', email, options: { emailRedirectTo: retour() } })
				: // une adresse mal tapée n'ouvre pas un second compte, vide
					await auth.signInWithOtp({ email, options: { emailRedirectTo: retour(), shouldCreateUser: false } });
	return error ? echec(error) : { ok: true, code: quoi };
}

/** Le code reçu ouvre la session. */
export async function verifierCode(quoi: Code, courriel: string, code: string): Promise<Resultat> {
	const { error } = await supabase().auth.verifyOtp({
		email: courriel.trim(),
		token: code.replace(/\s/g, ''),
		type: quoi === 'oubli' ? 'recovery' : 'email'
	});
	return error ? echec(error) : { ok: true };
}

/**
 * Choisit ou change le mot de passe, une fois connecté. Les autres sessions se ferment : si l'adresse n'avait pas été
 * vérifiée, celui qui aurait ouvert le compte avant son propriétaire n'y a plus accès.
 */
export async function changerMotDePasse(password: string): Promise<Resultat> {
	const auth = supabase().auth;
	const { error } = await auth.updateUser({ password });
	if (error) return echec(error);
	await auth.signOut({ scope: 'others' }).catch(() => undefined);
	return { ok: true };
}
