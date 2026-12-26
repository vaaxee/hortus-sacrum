// Que faire d'un rappel après l'avoir envoyé à chacun des abonnements de son appareil. Fonctions pures, testées dans
// app/src/lib/rappels-serveur.test.ts.

export type Resultat = "envoye" | "mort" | "refus" | "passager";

/** Ce que veut dire la réponse du service d'envoi (Apple, Google, Mozilla) ; sans code, le réseau a manqué. */
export function lireReponse(code: number | undefined): Resultat {
  if (code === 404 || code === 410) return "mort"; // abonnement expiré : à effacer
  if (code === undefined || code === 408 || code === 429 || code >= 500) return "passager";
  return "refus";
}

export type Suite = { envoye: true } | { echec: string } | { reprendre: true };

/** Reçu quelque part : envoyé, et jamais redit. Sinon on réessaie si l'échec est passager ; sinon on abandonne en le disant. */
export function suite(resultats: Resultat[]): Suite {
  if (resultats.includes("envoye")) return { envoye: true };
  if (resultats.includes("passager")) return { reprendre: true };
  return { echec: resultats.includes("refus") ? "refusé par le service d'envoi" : "aucun abonnement" };
}
