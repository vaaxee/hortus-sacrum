"""tetes.py vols [--ecrire] : titre courant et folio restés au milieu d'une phrase ; ôtés, consignés, mot coupé recollé"""
from lib import *
P=re.compile(r"(?<=[a-zà-ÿ,;-])\s+((?:\d{2,3} )?(?:S\.|SS\.|St|Ste|Sainte?s?|Le|La|L'|Mém\.?|Mémoire)\s[^.;:!?]{3,60}?(?:\.|,)?\s?(?:[A-Z]\S{2,12}\.?,?\s)?[\dioSqgô]{3})\s+(?=[a-zà-ÿ])")
if __name__=='__main__':
    for v in map(int,sys.argv[1].split(',')):
        f=W+f'v{v:02d}.json';J=json.load(open(f));L=[]
        for e in J['entrees']:
            if e.get('source'): continue
            def g(m):
                c=m.string; L.append((v,e['cle'],m.group(1).replace('\n',' '),'','titre courant','folio',c[max(0,m.start()-25):m.start()].replace('\n',' ')+'⟦⟧'+c[m.end():m.end()+25].replace('\n',' '))); return '\x01'
            c=P.sub(g,e['corps']); e['corps']=re.sub(r'\x01',' ',re.sub(r'-\x01','',c))
        print(v,len(L))
        if '--ecrire' in sys.argv and L:
            json.dump(J,open(f,'w'),ensure_ascii=False); open(D+f'lotF_ocr_{v}.tsv','a').write(''.join('\t'.join(map(str,x))+'\n' for x in L))
