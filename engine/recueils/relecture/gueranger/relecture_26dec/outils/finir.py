"""finir.py v… : reliquat « vitæ? » d'un « a? » lu pour æ, dans le texte et dans les listes de décisions de essai/"""
from lib import *
for v in map(int,sys.argv[1:]):
    f=W+f'v{v:02d}.json';J=json.load(open(f));n=0
    for nom in ('lot1_ocr','lot2_ocr','manocr'):
        try: R=[l.rstrip('\n').split('\t') for l in open(D+f'{nom}_{v}.tsv')]
        except FileNotFoundError: continue
        for r in R:
            if 'a?' in r[2] and 'æ?' in r[3]:
                pre,_,post=r[6].partition('⟦⟧')
                for e in J['entrees']:
                    if e['cle']!=r[1] or e.get('source'): continue
                    for t in range(12,2,-3):
                        m=re.search(r'\s+'.join(map(re.escape,(pre[-t:]+r[3]).split())),e['corps'])
                        if m: break
                    if m:
                        z=m.group().replace('æ?','æ'); e['corps']=e['corps'][:m.start()]+z+e['corps'][m.end():]; r[3]=r[3].replace('æ?','æ'); n+=1; break
        open(D+f'{nom}_{v}.tsv','w').write(''.join('\t'.join(r)+'\n' for r in R))
    Z=[]
    RG=[(r'\^?Eternus(?= Pater, æternus)','Æternus'),(r'\^?Egyptioruni(?= tenebras)','Ægyptiorum'),(r'\^?Lngelus(?= Gabriel)','Angelus'),(r"(?<![\w'’])\\'{1,2}(?=V[a-zà-ÿ]{2})",''),(r"(?<!\S)[\^§\\](?=(?:(?!Eter|Egy|Ln)[A-ZÉ][a-zà-ÿ]{3,}|garde|génie|de|et|le)\b)",''),(r"(?<=[ivx]{2})\^(?= siècle)",'e'),(r"(?<=\s)\S*y{6,}\S*(?=\s|$)",''),(r"(?<=\s)(?=\S*\^\S*\^\S*\^)[^\s]{14,}(?=\s|$)",''),(r"(?<=\s)<S\S{20,}(?=\s|$)",''),
        (r'souvenez\. point','souvenez point'),(r'son, frère Tiburce','son frère Tiburce'),(r'Isaac\. porta','Isaac porta'),(r'souffrant a (?=Vulnerum|Vulrerum)','souffrant a im- '),(r"à la' seule condition",'à la seule condition')]
    for e in J['entrees']:
        if e.get('source'): continue
        for a,b in RG:
            def g(m):
                c=m.string; Z.append((v,e['cle'],m.group(),b,'signe','signe non imprimé',c[max(0,m.start()-25):m.start()].replace('\n',' ')+'⟦⟧'+c[m.end():m.end()+25].replace('\n',' '))); return b
            e['corps']=re.sub(a,g,e['corps'])
        e['corps']=re.sub(r'\n{3,}','\n\n',re.sub(r' {2,}',' ',e['corps'])).strip()
    if Z: open(D+f'lotF_ocr_{v}.tsv',sys.argv[0].endswith('x') and 'w' or 'a').write(''.join('\t'.join(map(str,x))+'\n' for x in Z))
    json.dump(J,open(f,'w'),ensure_ascii=False); print(v,n,len(Z))
