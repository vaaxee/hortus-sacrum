"""T. XI (1911), p. 232-233, absentes de la numérisation suivie : fin du huitième dimanche après la Pentecôte.
Lue sur l'image de la 6e édition (Paris, H. Oudin, 1890, archive.org lanneliturgique00fromgoog, p. 210-211), où le texte
autour de la lacune est le même mot à mot. Le neuvième dimanche, collé à la suite dans cette entrée, a sa propre lecture
(T:Pent09-0) : il en est ôté. « supernis civitatibus meream » est coupé ainsi dans le livre.
Usage : python3 -I t11_p232.py <racine du dépôt>"""
import json, sys

CHEMIN = sys.argv[1] + '/data/recueils/gueranger/v11.json'
doc = json.load(open(CHEMIN, encoding='utf-8'))
e = next(x for x in doc['entrees'] if x['cle'] == 'T:Pent08-0')

AVANT_LATIN = 'ubertatis suæ fruc-\n\n'
AVANT = "enrichie des rejetons de ce peuple auquel elle a donné naissance, qu'elle ait"
assert e['corps'].count(AVANT_LATIN) == 1 and e['corps'].count(AVANT + '\n\nJuda pour') == 1

tete = e['corps'].split(AVANT)[0].replace(AVANT_LATIN, 'ubertatis suæ fructibus glorietur. Per eumdem.\n\n')
e['corps'] = tete + AVANT + """ à tirer gloire des fruits de sa fertilité. Par le même Jésus-Christ notre Seigneur.

L'ancienne Préface de l'Eglise Romaine pour ce jour était ainsi conçue.

PRÉFACE.

VERE dignum tibi gratias agere, æterne Deus, ut tibi vovere contriti sacrificium cordis, tibi libare humiliati victimam pectoris, a quo omne bonum sumimus, omnem jucunditatem haurimus. Precamur itaque, ut tibi conscientia nostra famuletur, et ut in te de die in diem meliorata proficiat, tuæ gratiæ intemerata subdatur. Nostris nos, Domine quæsumus, evacua malis, tuisque reple per omnia bonis, ut percepta gratia, quam nostra non exigunt merita, a cunctis adversitatibus liberati, in bonis omnibus confirmati, supernis civitatibus meream

IL est vraiment digne de vous rendre grâces, Dieu éternel, en même temps que de vous dédier le sacrifice d'un cœur contrit, de vous immoler la victime d'une âme humiliée ; car c'est de vous que nous recevons tous les biens, c'est en vous que nous puisons toute joie. Faites donc, nous vous en prions, que vous serve notre conscience, que de jour en jour meilleure elle profite en vous, qu'elle soit soumise dans une pureté parfaite à votre grâce. Seigneur, c'est notre prière, faites en nous le vide de tous maux et remplissez-nous totalement de vos biens, afin que par cette grâce que vous nous donnerez, qui n'est point due à nos mérites, nous soyons délivrés de toute adversité, confirmés en tous biens, et méritions d'être admis parmi les habitants des cieux."""
e['complement'] = 'La fin de cette lecture, absente de la numérisation (p. 232-233), est reprise de la 6e édition, Paris, H. Oudin, 1890, p. 210-211.'
json.dump(doc, open(CHEMIN, 'w', encoding='utf-8'), ensure_ascii=False)
