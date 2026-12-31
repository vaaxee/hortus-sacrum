"""Trie liste_lectures.tsv (rien n'est corrigé) : faute probable, orthographe ancienne ou mot rare, nom propre, latin, chiffre.
Chaignon, relu à part, est ôté. Le tri est un avis sur la forme et son contexte ; la décision se prend sur l'image."""
import re, collections, pathlib
D = pathlib.Path(__file__).parent
ANCIEN = set("""mélote melote germinant florissait florissaient septiforme préordinations consumantes entretuer profès nautonniers sçavoir jà pécune
conjoincte cuidait preignante tiercement émoyée asseyera tressaillerons tressaillera congruement impourvu éjouit avecque mélodes conjouissons-nous
jaçoit cantoral aruspices triplicité désapproprier stationales avettes bouchette superscription accoise florir quantes fétardie cliner duodénaire
hosannah visir corédemptrice dénoûment sacellaire arrhe supersubstantielle antechrists conjouissent conjouis reviser festales myrophores acolythe
acolythes descocher dévost escoute object jettant sçay luy cœxistant cœxistes trisagion alleluiatique hymnographie innascible lénitude
appréhensible sacrificature guetsapens munifique panthéistique mégalomartyre surnaturaliser transtibérine clarissime diaconnesse rhythmée sabbatine
privément synaxe dénûments dogmatisants mésaisiés avénements cortége séchement remercîments remerciments remerciment protégent résolûment
hypostatiquement scurrilité recélant immortifiée immortifiés évagation indévotion frimats asseoit antiévangéliques puissans desire contens rejète
mourans méchans pélerins tourmens recompense brûlans amusemens misericorde sacramentalement irrevérences interesser impétratoires macerations
paroxismes hazard cloitres rafraichirons aguère abrègeront poëte hétacombes ennoblisant paraitre naitre goû enchainé connaitre baptème verité
sensitrveet inclins étroitessé essort arome chuchottaient employera mémes rythmée nominé prieres maili
satisfiera acolyte septenaire reconnait disparait dipose arômes compénétrées éclésiastique mérites dîne""".split()) - set(
    'ennoblisant sensitrveet hétacombes étroitessé essort nominé maili dipose goû naitre paraitre enchainé connaitre baptème verité inclins reconnait disparait misericorde irrevérences recompense mérites dîne prieres mémes satisfiera'.split())
PROPRE = set('omophorion abbe-pivert domgueranger lithuanienne lithuanien alhambra ichthus gréco gréco-slaves basilien photien hérodiens priscillianistes antonine babylone'.split()) - {'omophorion'}
ANCIEN.add('omophorion')
LATIN = set("""leonianum fermentum irismarium ternum austod fasciola pontificalis ignarus sudatorium roboret sanna over oremus beatitudoï matermea
omittitur famulórum tuórum agnitiónis centem ingerens discessio dormat gestaretur vernantem potentissimas filam exallabilur eratsubdilus reverterttur
putabatvr atjendorum sauprecamur juda bbj""".split()) - {'over', 'bbj', 'beatitudoï'}
CH = re.compile(r'^[ivxlc]+(e|er|ier)?$')
def classe(f):
    g = f.lower()
    if f in PROPRE or g in PROPRE: return 'nom propre'
    if f in LATIN or g in LATIN: return 'latin'
    if CH.match(g) and len(g) > 2 and g not in ('vie', 'viie', 'ilii', 'cie', 'xix') or g in ('ier',): return 'chiffre'
    if g in ANCIEN: return 'ancien ou rare'
    return 'faute probable'
if __name__ == '__main__':
    out, n = [], collections.Counter()
    for l in (D / 'liste_lectures.tsv').read_text().splitlines():
        if l.startswith('#') or l.startswith('chaignon'): continue
        c = classe(l.split('\t')[1]); n[c] += 1; out.append((c, l))
    out.sort(key=lambda x: x[0])
    (D / 'liste_lectures_triee.tsv').write_text('# Tri de liste_lectures.tsv par trier_lectures.py : rien n’est corrigé.\n# classe\tplace\tforme\tnombre\tcontexte\n' + ''.join(f'{c}\t{l}\n' for c, l in out))
    print(sum(n.values()), dict(n))
