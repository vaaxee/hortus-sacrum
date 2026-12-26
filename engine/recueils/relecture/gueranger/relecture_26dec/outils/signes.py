"""signes.py vols [--ecrire] : marques de versets et de répons, « ô » lu 6, guillemets répétés en tête de ligne ;
aucun mot touché. Glyphes vérifiés sur l'image (84 cas) ; « j^. », « i^. », « 1^. » sont ambigus et laissés."""
from lib import *
VER=['f.','y.','t.','"f.','ÿ.'];REP=['^.',"'Bf.",'Bf.','tf.','B?.','fi|.','K.','Rj.','f^.','%','Bî.','fq.','r\\','if.','Vf.']
MOIS='Janvier Février Mars Avril Mai Juin Juillet Août Septembre Octobre Novembre Décembre Le La Les'.split()
if __name__=='__main__':
    L=[]
    for v in [int(x) for x in sys.argv[1].split(',')]:
        J=json.load(open(W+f'v{v:02d}.json'))
        for e in J['entrees']:
            if e.get('source'): continue
            c,sep,notes=e['corps'].partition('\n\n### Notes\n')
            def note(a,b,m,t): L.append((v,e['cle'],a,b,'signe',t,c[max(0,m.start()-25):m.start()].replace('\n',' ')+'⟦⟧'+c[m.end():m.end()+25].replace('\n',' ')))
            def vr(m):
                b='V/.' if m.group(1) in VER else 'R/.'; note(m.group(1),b,m,'glyphe'); return b+m.group(2)
            c=re.sub(r'(?:(?<=[.!?:»,;] )|(?<=\n)|^)('+'|'.join(map(re.escape,sorted(VER+REP,key=len,reverse=True)))+r')( (?=[«"]? ?[A-ZÉÀÊ]))',vr,c)
            def o6(m):
                if m.group(2) in MOIS: return m.group()
                note('6','ô',m,'glyphe'); return 'ô '+m.group(2)
            c=re.sub(r"(?<=[a-zé,;:!] )(6) ([A-ZÉÈ][a-zà-ÿ]+)",o6,c)
            out=[];ouv=False;k=0
            for m in re.finditer(r'(\s*)(\S+)',c):
                sp,w=m.groups();pre=out[-1][-1:] if out else '';deb='\n' in sp or not out
                if ouv and not deb and pre not in ':.!?»' and (w=='«' or re.fullmatch(r"[«(<\"'“]{1,3}|\(I|c\(|<x|\(c",w)):
                    note(w,'',m,'guillemet répété'); continue
                if ouv and not deb and pre not in ':.!?»' and w[0]=='«' and len(w)>1: note(w,w[1:],m,'guillemet répété'); w=w[1:]
                if '»' in w: ouv='«' in w and w.rindex('«')>w.rindex('»')
                elif '«' in w: ouv=True
                out.append(sp+w)
            c=''.join(out); e['corps']=c+sep+notes
        if '--ecrire' in sys.argv: json.dump(J,open(W+f'v{v:02d}.json','w'),ensure_ascii=False)
    open(D+f'lotS_ocr_{sys.argv[1].replace(",","-")}.tsv','w').write(''.join('\t'.join(map(str,x))+'\n' for x in L))
    print(len(L),Counter(x[5]+' '+x[3] if x[5]=='glyphe' else x[5] for x in L))
