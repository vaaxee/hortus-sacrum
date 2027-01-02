// Copie les données générées (../data) dans static/data pour l'app, en JSON compact.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decouper, textesCites } from './lots.mjs';
import { separer } from './martyrologe.mjs';
import { parHeure } from './hugueny.mjs';
import { tableDe } from './table-recueil.mjs';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cible = join(racine, 'app', 'static', 'data');
const compact = (de, vers) => writeFileSync(vers, JSON.stringify(JSON.parse(readFileSync(de, 'utf-8'))));
mkdirSync(join(cible, 'prieres'), { recursive: true });
mkdirSync(join(cible, 'calendar'), { recursive: true });
compact(join(racine, 'data', 'prieres', 'jardin.json'), join(cible, 'prieres', 'jardin.json'));
// textes sourcés, en lots (scripts/lots.mjs), et leur manifeste (identifiant → révision et lot) : l'app ne lit que les lots
// où il annonce du nouveau. Les lots d'une construction précédente, et l'ancien fichier entier, ne restent pas.
const { pieces } = JSON.parse(readFileSync(join(racine, 'data', 'prieres', 'sources.json'), 'utf-8'));
const { manifeste, lots } = decouper(pieces, textesCites(racine));
rmSync(join(cible, 'prieres', 'sources.json'), { force: true });
rmSync(join(cible, 'prieres', 'textes'), { recursive: true, force: true });
mkdirSync(join(cible, 'prieres', 'textes'), { recursive: true });
for (const [nom, l] of Object.entries(lots)) writeFileSync(join(cible, 'prieres', 'textes', `${nom}.json`), JSON.stringify({ pieces: l }));
writeFileSync(join(cible, 'prieres', 'sources-manifeste.json'), JSON.stringify(manifeste));
compact(join(racine, 'data', 'prieres', 'indulgences.json'), join(cible, 'prieres', 'indulgences.json'));
// roues symboliques (engine/roues/construire.py)
compact(join(racine, 'data', 'roues.json'), join(cible, 'roues.json'));
// partitions de chant grégorien (engine/chant/construire.py ; app/src/lib/chant.ts)
mkdirSync(join(cible, 'chant'), { recursive: true });
compact(join(racine, 'data', 'chant', 'chant.json'), join(cible, 'chant', 'chant.json'));
// programme unique de la journée (SPEC § 11 ; app/src/lib/programme)
mkdirSync(join(cible, 'programme'), { recursive: true });
compact(join(racine, 'data', 'programme', 'programme.json'), join(cible, 'programme', 'programme.json'));
// examens particuliers de Tronson (engine/recueils/tronson1857/construire.py ; app/src/lib/examen)
mkdirSync(join(cible, 'examens'), { recursive: true });
compact(join(racine, 'data', 'examens', 'tronson.json'), join(cible, 'examens', 'tronson.json'));
// épître et évangile des messes du dimanche : références seules (engine/messe/lectures.py ; app/src/lib/messe.ts)
mkdirSync(join(cible, 'messe'), { recursive: true });
compact(join(racine, 'data', 'messe', 'lectures.json'), join(cible, 'messe', 'lectures.json'));
// dimensions (lot « Dimensions ») : vocabulaire fermé et classement des textes
compact(join(racine, 'data', 'programme', 'dimensions.json'), join(cible, 'programme', 'dimensions.json'));
compact(join(racine, 'data', 'programme', 'cycles.json'), join(cible, 'programme', 'cycles.json'));
// cartes de communion : renvois vers les textes livrés (app/src/lib/communion.ts)
compact(join(racine, 'data', 'programme', 'communion.json'), join(cible, 'programme', 'communion.json'));
// « Mon jardin » : renvois vers les lectures du premier tour (app/src/routes/jardin)
compact(join(racine, 'data', 'programme', 'jardin.json'), join(cible, 'programme', 'jardin.json'));
// illustrations anciennes (engine/illustrations/construire.py ; app/src/lib/illustrations.ts)
compact(join(racine, 'data', 'programme', 'illustrations.json'), join(cible, 'programme', 'illustrations.json'));
// habit propre des grandes fêtes (maquette ; app/src/lib/habits.ts)
compact(join(racine, 'data', 'programme', 'habits.json'), join(cible, 'programme', 'habits.json'));
compact(join(racine, 'data', 'prieres', 'dimensions-textes.json'), join(cible, 'prieres', 'dimensions-textes.json'));
// Officium parvum B.M.V. (engine/office/parvum.py, d'après Divinum Officium)
mkdirSync(join(cible, 'office'), { recursive: true });
compact(join(racine, 'data', 'office', 'parvum.json'), join(cible, 'office', 'parvum.json'));
// propre de France au Bréviaire romain : mémoires, offices entiers (engine/office/breviaire_france.py), app/src/lib/office/breviaire-france.ts
const deFrance = join(racine, 'data', 'office', 'breviaire-france');
for (const f of readdirSync(deFrance, { recursive: true }).filter((f) => f.endsWith('.json'))) {
	mkdirSync(dirname(join(cible, 'office', 'breviaire-france', f)), { recursive: true });
	compact(join(deFrance, f), join(cible, 'office', 'breviaire-france', f));
}
// psautier du Bréviaire romain en français (Fillion 1917, engine/recueils/relecture/fillion), en regard du latin
mkdirSync(join(cible, 'office', 'breviaire-fr'), { recursive: true });
compact(
	join(racine, 'data', 'office', 'breviaire-fr', 'psautier-fillion.json'),
	join(cible, 'office', 'breviaire-fr', 'psautier-fillion.json')
);
// oraisons des fêtes de saints en français (Hugueny 1934), fondues dans la prière de sainte Gertrude (oraisons-fr.ts)
compact(
	join(racine, 'data', 'office', 'breviaire-fr', 'oraisons-hugueny.json'),
	join(cible, 'office', 'breviaire-fr', 'oraisons-hugueny.json')
);
// Ordinaire, Psautier et Commun en français (Hugueny 1934) : un fichier par heure (scripts/hugueny.mjs), chargé à la demande
const hugueny = join(racine, 'data', 'office', 'breviaire-fr', 'hugueny');
const volumes = readdirSync(hugueny)
	.sort()
	.map((f) => JSON.parse(readFileSync(join(hugueny, f), 'utf-8')));
mkdirSync(join(cible, 'office', 'breviaire-fr', 'hugueny'), { recursive: true });
for (const [h, t] of Object.entries(parHeure(volumes.flatMap((v) => v.pieces))))
	writeFileSync(join(cible, 'office', 'breviaire-fr', 'hugueny', `${h.normalize('NFD').replace(/\p{M}/gu, '')}.json`), JSON.stringify(t));
// Écriture sainte (engine/ecriture/bible.py) : un fichier par livre, la source à part
mkdirSync(join(cible, 'ecriture'), { recursive: true });
for (const f of readdirSync(join(racine, 'data', 'ecriture'))) {
	if (f.endsWith('.json')) compact(join(racine, 'data', 'ecriture', f), join(cible, 'ecriture', f));
}
// calendrier : les années sans le martyrologe, et ses éloges par mois (scripts/martyrologe.mjs)
const calendrier = separer(
	Object.fromEntries(
		readdirSync(join(racine, 'data', 'calendar')).map((f) => [f, JSON.parse(readFileSync(join(racine, 'data', 'calendar', f), 'utf-8'))])
	)
);
// propre de France : chaque jour porte ce que la France y change (`france`) ; l'app le pose ou l'ôte selon le réglage
for (const [f, jours] of Object.entries(calendrier.annees)) {
	const { jours: france } = JSON.parse(readFileSync(join(racine, 'data', 'calendar-france', f), 'utf-8'));
	writeFileSync(join(cible, 'calendar', f), JSON.stringify(jours.map((j) => (france[j.date] ? { ...j, france: france[j.date] } : j))));
}
mkdirSync(join(cible, 'calendar', 'martyrologe'), { recursive: true });
for (const [m, x] of Object.entries(calendrier.mois)) writeFileSync(join(cible, 'calendar', 'martyrologe', `${m}.json`), JSON.stringify(x));
// recueils de méditations et de lectures, découpés par jour (data/recueils/*.json)
mkdirSync(join(cible, 'recueils'), { recursive: true });
for (const f of readdirSync(join(racine, 'data', 'recueils'))) {
	if (f.endsWith('.json')) compact(join(racine, 'data', 'recueils', f), join(cible, 'recueils', f));
}
// index légers des recueils (sans les textes) : pour afficher le titre de la méditation du jour sans tout charger
mkdirSync(join(cible, 'recueils', 'index'), { recursive: true });
for (const f of readdirSync(join(racine, 'data', 'recueils'))) {
	if (!f.endsWith('.json')) continue;
	const r = JSON.parse(readFileSync(join(racine, 'data', 'recueils', f), 'utf-8'));
	writeFileSync(join(cible, 'recueils', 'index', f), JSON.stringify(tableDe(r)));
}
// Guéranger : un index et un fichier par volume
mkdirSync(join(cible, 'recueils', 'gueranger'), { recursive: true });
for (const f of readdirSync(join(racine, 'data', 'recueils', 'gueranger'))) {
	compact(join(racine, 'data', 'recueils', 'gueranger', f), join(cible, 'recueils', 'gueranger', f));
}
// Somme théologique (engine/somme/construire.py) : index et un fichier par question
mkdirSync(join(cible, 'somme'), { recursive: true });
for (const f of readdirSync(join(racine, 'data', 'somme'))) {
	if (f.endsWith('.json')) compact(join(racine, 'data', 'somme', f), join(cible, 'somme', f));
}
// grande bibliothèque (engine/livres ; app/src/lib/livres.ts) : index et un fichier par livre, pris à la demande
mkdirSync(join(cible, 'livres'), { recursive: true });
for (const f of readdirSync(join(racine, 'data', 'livres'))) {
	if (f.endsWith('.json')) compact(join(racine, 'data', 'livres', f), join(cible, 'livres', f));
}
// Bréviaire romain (engine/office/breviaire.py) : un dossier par année liturgique, un fichier par jour, chargés à la demande
const breviaire = join(racine, 'data', 'office', 'breviaire');
if (existsSync(breviaire)) {
	for (const annee of readdirSync(breviaire)) {
		mkdirSync(join(cible, 'office', 'breviaire', annee), { recursive: true });
		for (const f of readdirSync(join(breviaire, annee)))
			if (f.endsWith('.json')) compact(join(breviaire, annee, f), join(cible, 'office', 'breviaire', annee, f));
	}
}
console.log('données copiées dans static/data');
