"""titres.py [--ecrire dossier] : intitulés corrigés ; chaque mot changé est cherché dans les titres imprimés des témoins"""
from lib import *
import unicodedata,glob
T0=[l.rstrip('\n').split('|') for l in open(D+'titres.txt')]
M={ # intitulés illisibles : forme imprimée
(1,39):"Saint Thomas, apôtre",(1,42):"VIIe Antienne",(4,35):"Sainte Perpétue et sainte Félicité, martyres",
(1,12):"Saint André, apôtre",(1,20):"Saint Ambroise, évêque et docteur de l'Église",(1,24):"Saint Melchiade, pape et martyr",(1,26):"Sainte Eulalie, vierge et martyre",(1,33):"Saint Eusèbe, évêque de Verceil et martyr",
(1,35):"IIe Antienne",(1,36):"L'Expectation de l'Enfantement de la Sainte Vierge",(1,37):"IIIe Antienne",(1,38):"IVe Antienne",(1,41):"VIe Antienne",
(2,4):"Le Dimanche dans l'Octave de Noël ou le Sixième Jour dans l'Octave de Noël",(2,5):"Saint Sylvestre, pape et confesseur",(2,10):"L'Octave des Saints Innocents",
(3,8):"L'Octave de l'Epiphanie",(3,10):"Saint Félix, prêtre et martyr",(3,"D:01-25"):"La Conversion de saint Paul",(3,"D:01-30"):"Sainte Bathilde, reine de France",
(4,17):"Saint Blaise, évêque et martyr",(4,19):"Sainte Jeanne de Valois, reine de France",(4,20):"Sainte Agathe, vierge et martyre",(4,21):"Sainte Dorothée, vierge et martyre",(4,27):"Saint Valentin, prêtre et martyr",(4,36):"Saint Thomas d'Aquin, docteur de l'Église",(4,37):"Saint Jean de Dieu, confesseur",(4,41):"Les Sept Saints Fondateurs de l'Ordre des Servites de la B. V. Marie",
(5,24):"Saint Patrice, évêque et confesseur",(5,34):"Saint Vincent Ferrier, confesseur",(5,21):"Sainte Françoise, veuve romaine",
(6,2):"Le Vendredi de la Passion : les Sept Douleurs de la Très Sainte Vierge",(6,7):"Le Jeudi Saint à l'Office de la Nuit",
(8,9):"Saint Anselme, évêque et docteur de l'Église",(8,11):"Saint George, martyr",(8,13):"Les saints Clet et Marcellin, papes et martyrs",(8,14):"Saint Paul de la Croix, confesseur",(8,26):"Saint Grégoire de Nazianze, évêque et docteur de l'Église",(8,28):"Saint Gordien et saint Epimaque, martyrs",(8,31):"Saint Boniface, martyr",(8,32):"Saint Ubalde, évêque et confesseur",(8,33):"Saint Jean Népomucène, martyr",(8,35):"Saint Pierre Célestin V, pape",
(9,1):"L'Ascension de Notre-Seigneur",(9,10):"La Fête de Notre-Dame Auxiliatrice",(9,13):"Saint Philippe Néri, confesseur",(9,15):"Saint Bède le Vénérable, confesseur et docteur de l'Église",(9,22):"Sainte Pétronille, vierge",
(12,1):"Saint Pothin et ses compagnons, martyrs",(12,4):"Saint Boniface, évêque et martyr, apôtre de l'Allemagne",(12,5):"Saint Norbert, évêque et confesseur",(12,14):"Les Ss. Vite et Modeste, martyrs, et sainte Crescence, martyre",(12,19):"Saint Silvère, pape et martyr",(12,20):"Saint Louis de Gonzague, confesseur",(12,22):"La Nativité de saint Jean-Baptiste",(12,27):"Saint Léon II, pape et confesseur",(12,29):"Saint Pierre et saint Paul, apôtres",(12,34):"Saint Antoine-Marie Zaccaria, confesseur",(12,36):"Les saints Cyrille et Méthodius, évêques et confesseurs, apôtres des Slaves",(12,38):"Saint Alban, premier martyr de l'Angleterre",(12,35):"L'Octave des Ss. Apôtres Pierre et Paul",
(13,0):"Sainte Elisabeth, reine de Portugal",(13,2):"Saint Pie Ier, pape et martyr",(13,3):"Saint Jean Gualbert, abbé",(13,5):"Saint Bonaventure, cardinal et docteur de l'Église",(13,9):"Saint Camille de Lellis, confesseur",(13,10):"Sainte Symphorose et ses sept fils, martyrs",(13,14):"Sainte Praxède, vierge",(13,20):"Saint Pantaléon, martyr",(13,21):"Les Ss. Nazaire, Celse et Victor, martyrs, et S. Innocent, pape et confesseur",(13,23):"Les saints Abdon et Sennen, martyrs",(13,31):"Saint Sixte II, pape et martyr, et les Ss. Félicissime et Agapit, martyrs",(13,35):"Deuxième Jour dans l'Octave de saint Laurent, les Ss. Tiburce et Susanne, martyrs",(13,36):"Sainte Claire, vierge",(13,40):"Saint Roch, confesseur",(13,34):"La Vigile de saint Laurent. Saint Romain, martyr",
}
M14={'D:08-24':"Saint Barthélemy, apôtre",'D:08-28':"Saint Augustin, évêque et docteur de l'Église",'D:08-30':"Sainte Rose de Sainte-Marie, vierge",'D:08-31':"Saint Raymond Nonnat, confesseur",'D:09-05':"Saint Laurent Justinien, évêque et confesseur",'D:09-08':"La Nativité de la Très Sainte Vierge",'D:09-10':"Saint Nicolas de Tolentino, confesseur",'D:09-11':"Quatrième Jour dans l'Octave de la Nativité",'D:09-12':"Cinquième Jour dans l'Octave de la Nativité",'D:09-09':"Deuxième Jour dans l'Octave de la Nativité",'D:09-16':"Saint Corneille, pape et martyr, et saint Cyprien, évêque et martyr",'D:09-18':"Saint Joseph de Copertino, confesseur",'D:09-22':"Saint Thomas de Villeneuve, évêque et confesseur",'D:09-28':"Saint Wenceslas, duc et martyr",'D:10-02':"Les saints Anges Gardiens",'D:10-04':"Saint François, confesseur",'D:10-07':"Saint Marc, pape et confesseur. Les Ss. Serge, Bacq, Marcel et Apulée, martyrs",'D:10-13':"Saint Edouard le Confesseur, roi d'Angleterre",'D:10-15':"Sainte Thérèse, vierge",'D:10-20':"Saint Jean de Kenty, confesseur"}
M15={'D:11-07':"Septième Jour dans l'Octave de la Toussaint",'D:11-09':"La Dédicace de la Basilique du Très Saint Sauveur"}
REG=[(r'\bapotre',"apôtre"),(r'\bApotres',"Apôtres"),(r'(?i)\bevkque',"évêque"),(r'\b[ÉÊÈB][vV][éèêÊe]que',"évêque"),(r'\bPaques',"Pâques"),(r'\bPentecote',"Pentecôte"),(r'\bPremiere',"Première"),(r'(Troisi|Quatri|Deuxi|Dixi|Huiti|Douzi|Treizi|Septi|Neuvi|Vingti|Uni|Cinqui|Sixi)eme',r'\1ème'),(r'\bCareme',"Carême"),(r'\bApres\b',"après"),(r'\bAprès\b',"après"),(r"\b(de|dans|a|Après|après|Apres) l (?=[AEÉOH])",r"\1 l'"),(r'\bl Epiphanie',"l'Epiphanie"),(r'\bl Avent',"l'Avent"),(r'\bQuinquagesime|Quinquagésime\b',"Quinquagésime"),(r'\bSexagesime\b',"Sexagésime"),(r'\bTr[eè]s Sainte vierge',"Très Sainte Vierge"),(r'\bTres Sain',"Très Sain"),(r'\bSainte vierge(?=$| Marie)',"Sainte Vierge"),(r'\bBienheureuse vierge',"Bienheureuse Vierge"),(r"Immaculée vierge","Immaculée Vierge"),(r',? et Martyre$'," et martyre"),(r'vierge Martyre',"vierge et martyre"),(r'\. (vierge|confesseur|martyrs?|Papes|pape|diacre|veuve|évêque|apôtre)',r', \1'),(r'^Saint Jean apôtre',"Saint Jean, apôtre"),(r'\bPapes\b',"papes"),(r'\bFete de Tous',"Fête de Tous"),(r'Vingt et Unième',"Vingt et Unième"),(r'Dix -',"Dix-"),(r'Vingt -',"Vingt-"),(r'Vingt Troisième',"Vingt-Troisième"),(r'\. a la Messe$| a la Messe$|\. Collecte$',""),(r'^S\. (?=[JFS])',"Saint "),(r'[,.\-•\s]+$',""),(r"l\^Église","l'Église"),(r'\bBenoit','Benoît'),(r'Penitente','pénitente'),(r'Ildefonse, évêque','Ildefonse, évêque'),(r'Timothée, évêque et \. martyr','Timothée, évêque et martyr'),(r', évêque et , martyr',', évêque et martyr'),(r'de la\. ','de la '),(r'Pierre a (Rome|Antioche)',r'Pierre à \1'),(r'Jerome Emilien','Jérôme Emilien'),(r'Gaetan','Gaétan'),(r'Barnabe\b','Barnabé'),(r'Etienne Premier martyr','Etienne, premier martyr'),(r'Etienne, Premier martyr','Etienne, premier martyr'),(r'Scholastique vierge','Scholastique, vierge'),(r'Nolasque confesseur','Nolasque, confesseur'),(r'La Vigile des Saints apôtres','La Vigile des Saints Apôtres'),(r'Joseph\. Époux','Joseph, Époux'),(r'\bBédc\b','Bède')]
def neuf(v,i,cle,t):
    if (v,i) in M: return M[v,i]
    if v==3 and cle=='D:01-25': return M[3,cle]
    if v==3 and 'Bathilde' in t: return M[3,'D:01-30']
    if v==14 and cle in M14: return M14[cle]
    if v==15 and cle in M15: return M15[cle]
    if v==1 and cle=='D:12-21' and t=='Antienne': return "Ve Antienne"
    for _ in 'ab':
        for a,b in REG: t=re.sub(a,b,t)
    return t
if __name__=='__main__':
    n=lambda s:re.sub(r'[^a-z ]+',' ',''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('œ','oe').replace('æ','ae')) if not unicodedata.combining(c))).split()
    W1={v:[n(open(f,errors='ignore').read()) for f in [D+f'cf/{v}/t.txt']+[x for x in glob.glob(D+'ia/*/t.txt')] if __import__('os').path.exists(f)] for v in []}
    import os
    txt={}
    def tem(v):
        if v not in txt:
            s=[]
            for f in [D+f'cf/{v}/t.txt']+glob.glob(D+'ia/*/t.txt'):
                if os.path.exists(f): s.append((f.split('/')[-2],' '+' '.join(n(open(f,errors='ignore').read()))+' '))
            txt[v]=s
        return txt[v]
    out=[]
    for v,i,cle,t in T0:
        v=int(v);i=int(i);u=neuf(v,i,cle,t)
        if u==t: continue
        seul=' '.join(n(t))==' '.join(n(u))
        q=n(u);bon=[]
        if not seul:
            for k in (len(q),4,3):
                bon=[a for a,s in tem(v) if ' '+' '.join(q[:k])+' ' in s]
                if bon: break
            bon=[f'{k}/{len(q)}']+bon if bon else ['ABSENT']
        out.append((v,cle,t,u,'intitulé','accent, casse ou ponctuation' if seul else 'titre imprimé, témoins '+' '.join(bon[:4]),i))
    for o in out: print(*(o if 'accent' not in o[5] else o[:4]+('=',)),sep=' | ')
    if '--ecrire' in sys.argv:
        dst=sys.argv[-1]
        for v in range(1,16):
            f=f'{dst}/v{v:02d}.json';J=json.load(open(f))
            for o in out:
                if o[0]==v: assert J['entrees'][o[6]]['titre'] in (o[2],o[3]); J['entrees'][o[6]]['titre']=o[3]
            json.dump(J,open(f,'w'),ensure_ascii=False)
        open(D+"titres.tsv",'w').write(''.join('\t'.join(map(str,o[:6]))+'\n' for o in out))
    print(len(out))
