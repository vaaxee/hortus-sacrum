"""Texte définitif autour de chaque lettrine (deux ou trois lignes) -> lfin.json ; planches : python3 lfinal.py pl 0 1 …"""
import json,re,difflib,subprocess,sys,string,os
from regles import connu
from fus import kk,cl
from lcomp import BL
J=json.load(open('lcomp.json')); L=json.load(open('llet.json')); WL='/tmp/claude-0/s/446290656762/scratchpad/wl/la/la'
def nor(w,lg):
    w=w.replace('’',"'"); w=w.replace('æ','ae').replace('œ','oe').replace('Æ','AE').replace('Œ','OE') if lg else w
    return (w.lower().replace('j','i') if lg else w.lower())
def hun(ws,lg):
    ws=sorted(ws); p=subprocess.run(['hunspell','-d',WL if lg else 'fr_FR','-i','utf-8','-l'],input='\n'.join(ws),text=True,capture_output=True); return set(ws)-set(p.stdout.split('\n'))
def nu(w): return w.strip('.,;:!?*«»()†—"\'‘’ [|')
def prep():
    W={True:set(),False:set()}
    for j in J:
        for r in j['R']:
            for w in r: W[j['lg']].add(nor(nu(w),j['lg'])); W[j['lg']].add(nor(nu(w),j['lg']).capitalize())
        for _,w in j['cur']: W[j['lg']].add(nor(nu(w),j['lg'])); W[j['lg']].add(nor(nu(w),j['lg']).capitalize())
        if j['R'] and j['R'][0]:
            f=nor(nu(j['R'][0][0]).rstrip('-'),j['lg'])
            for c in string.ascii_lowercase+'éèàêœæ': W[j['lg']]|={nor(c+f,j['lg']),nor(c+f,j['lg']).capitalize()}
    return {lg:hun({w for w in W[lg] if w and len(w)>1},lg) for lg in W}
H=prep()
def su(w,lg):
    x=nor(nu(w),lg); return bool(x) and (connu(nu(w),lg) or x in H[lg] or x.capitalize() in H[lg] or re.fullmatch(r"[IVXLC]+|\d+|[ivxlc]+",nu(w)) is not None)
FAUX=re.compile(r"^[^\w]+$")
def pref(G):
    s=' '.join(G); s=re.sub(r"\bA\s*[NXr][TtrR]?[TtrR]?\b\.?|\bA\s*NT\.?|\bANT\b\.?|\bAr\.|\bAnt\b\.?","ANT.",s); s=re.sub(r"(?<!\w)[yYÿŸ]\.","V/.",s); s=re.sub(r"(?<!\w)(R|K|B|H|E|r|BR|Bk|Be|Ry|Rz|gz)\.(?=\s|$)(?!\s*ANT)","R/.",s); s=re.sub(r"(?<=\d)\s*[,:]?\s*(?=ANT)",'. ',s).replace('. . ','. ').replace('ANT..','ANT.'); return s.split()
def final(j):
    lg=j['lg']; cur=[w for _,w in j['cur']]; R=[[w for w in r if not FAUX.match(w) or w in('*',':',';','!','?','†','—')] for r in j['R']]
    if not R or not R[0]: return None
    f=re.sub(r"^[\[\]|\"'‘’!({]+(?=\w)",'',R[0][0]) if not re.match(r"[‘'’][A-ZÉÈÊÂÔ]",R[0][0]) else "'"+R[0][0][1:]
    lu=L[str(j['q'])].upper()[:1]; ok=j['ok'].upper() if j['ok'] not in('','?') else ''
    cand=[c for c in (lu,ok) if c]; base=nu(f).rstrip('-').lstrip("'")
    flag=[]
    m1=[kk(w) for w in cur]
    from_cur=[w[0].upper() for w in cur if kk(w)[1:]==kk(f) and kk(f)]
    cand+=from_cur; 
    if f.startswith("'"): c=lu if lu in 'LDJCNSMQT' and lu else (from_cur or ['L'])[0]; first=c+f
    else:
        good=[c for c in cand if su(c+f,lg)]
        if lu and lu in 'OAÀY' and not su(lu+f,lg) and su(f,lg): first=lu+' '+f; c=lu
        elif good: c=max(set(good),key=good.count); first=c+f
        else:
            al=[c for c in string.ascii_uppercase+'ÉÆŒ' if su(c+f,lg)]
            c=(al if len(al)==1 else cand or al or ['?'])[0]; first=c+f
            if len(al)!=1: flag.append(first)
        if len(set(good))>1 or (good and len(set(cand))>1): flag.append('L')
    toks=pref(j['G']); np_=len(toks); toks+=first.split(' ')
    if len(kk(f))<4 : flag.append('court')
    # premier mot : la lecture déjà tranchée, si elle est connue
    if ' ' not in first:
        z=[w for w in cur if len(kk(w))>3 and su(w,lg) and w[:1].isupper() and difflib.SequenceMatcher(None,kk(w),kk(first)).ratio()>.72]
        if not su(first,lg) and z:
            first=re.sub(r"^\W+","",z[0]).upper(); toks[np_:]=[first]
            if len(kk(first))>4 or c==first[0]: flag=[x for x in flag if x!='court' and x[1:]!=f]
        elif su(first,lg) and first.isalpha()==False and first[:-1].upper()==first[:-1]: pass
        if su(nu(toks[np_]),lg): toks[np_]=toks[np_].upper() if sum(k.isupper() for k in toks[np_])>1 and "'" not in toks[np_] else toks[np_]
    rest=[(w,k==len(r)-1) for r in [R[0][1:]]+R[1:] for k,w in enumerate(r)]; used=set(); saute=False
    PC=(':',';','!','?')
    def essai(w,seuil):
        b=None;br=seuil
        for k,m in enumerate(cur):
            if k in used: continue
            r=difflib.SequenceMatcher(None,kk(w),kk(m)).ratio() if kk(w) and kk(m) else 0
            if min(len(kk(w)),len(kk(m)))<=2 and r<1: r=0
            if w.endswith('-') and len(kk(w))>=2 and kk(m).startswith(kk(w)): r=max(r,.9)
            if w.lower() in('à','ô','a','o','â') and nu(m) in('ô','à','a','Ô','À','O'): r=max(r,.8)
            if r>br: b,br=k,r
        return b
    ex={}
    for q,(w,_) in enumerate(rest):
        b=essai(w,.999)
        if b is not None: ex[q]=b; used.add(b)
    for q,(w,fin) in enumerate(rest):
        if saute:
            saute=False
            if kk(toks[-1]).endswith(kk(w)) and kk(w): 
                if w[-1] in '.,;:!?' and toks[-1][-1] not in '.,;:!?': toks[-1]+=w[-1]
                continue
        if w in PC and toks and toks[-1].rstrip()[-1:]==w: continue
        b=ex.get(q)
        if b is None:
            b=essai(w,.62)
            if b is not None: used.add(b)
        if b is not None:
            m=cur[b]
            if kk(m)==kk(w):
                x=m if su(m,lg) or not su(w,lg) else w
                if nu(m).lower()==nu(w).lower() and nu(m)!=nu(w): x=w
                if nu(w).lower() in ('à','ô','o','a') and nu(m)!=nu(w): x=m if nu(m) in('ô','à') else w
            elif w.endswith('-') and kk(m).startswith(kk(w)): x=m; saute=fin
            elif su(m,lg): x=m; (su(w,lg) and len(kk(w))>1) and flag.append(x)
            elif su(w,lg): x=w
            else: x=m; flag.append(x)
            if w[-1:]==',' and x[-1:]=='.': x=x[:-1]+','
            if w.endswith('-') and not x.endswith('-') and kk(x)==kk(w): x+='-'
        else:
            x=w
            if not su(w,lg) and not w.endswith('-') and w not in PC+('*','†','—'): flag.append(x)
        if toks and toks[-1].endswith('-') and len(toks)>np_ and x[:1].islower() and re.search(r'[^\W\d_]-$',toks[-1]) and q and rest[q-1][1]: toks[-1]=toks[-1][:-1]+x
        else: toks.append(x)
    perdu=[m for k,m in enumerate(cur) if k not in used and len(kk(m))>2 and su(m,lg) and not any(kk(m) in kk(t) or difflib.SequenceMatcher(None,kk(m),kk(t)).ratio()>.7 for t in toks)]
    M=BL[(j['n'],j['i'],j['b'],j['c'])][2]
    if len(j['R'])==1:
        bas=[k for k in range(len(cur)) if k not in used and (M[j['cur'][k][0]][1][2]+M[j['cur'][k][0]][1][4])/2>j['l'][1]+38]
        toks+=[cur[k] for k in bas]; perdu=[p for p in perdu if p not in toks]
    T=[]
    for t in toks:
        if t in PC and T: T[-1]+='' if T[-1][-1]==t else ' '+t
        elif t==',' and T: T[-1]+='' if T[-1][-1] in ',;' else ','
        else: T.append(t)
    s=' '.join(T); s=re.sub(r"^(?:À|A|Y|y|g|rs|K|Rv|IY|R)\.? (?=(?:br\. )?[A-ZÉÈÀÇŒÆ])(?=\S+\.|br|$)","R/. ",s) if 0 else re.sub(r"^À\. ","R/. ",s)
    s=re.sub(r"^((?:\d\. |I\. )?(?:ANT\. |R/\. |V/\. )?(?:br\. )?)CEST ",r"\1C'EST ",s); s=re.sub(r"\bO D(?:ieu|rEu)\b","O DIEU",s); s=re.sub(r"^ODrEu","O DIEU",s); s=re.sub(r"^S1 ","SI ",s); s=re.sub(r"^((?:ANT\. |R/\. |V/\. )?)Vous ",r"\1VOUS ",s); s=re.sub(r"^([A-ZÉ]+) (\1)\b",r"\1",s,flags=re.I)
    s=re.sub(r" [—_■*^•-]+(?= [a-zé])",lambda m: m.group(0) if '*' in m.group(0) else '',s) if '*' not in s else s
    s=re.sub(r"^(\S+) mus Domine","\\1 Domine",s).replace('quæsumus mus','quæsumus').replace('PRJE','PRÆ').replace('HJEC','HÆC').replace('HXC','HÆC').replace('Avous','A VOUS').replace('AVOUS','A VOUS').replace('OUE ','QUE ') 
    s=re.sub(r"^((?:ANT\. )?)(?:LUE|JUE) ",r"\1QUE ",s); s=re.sub(r"^((?:ANT\. )?)IE ",r"\1JE ",s); s=re.sub(r"^((?:\d\. )?(?:ANT\. )?(?:V/\. )?)IACOB",r"\1JACOB",s); s=re.sub(r"(?<= )[YÿyV]\.+(?= )","V/.",s) if s.startswith('ALLEL') else s
    s=re.sub(r"\. ([a-zé])",lambda m:', '+m.group(1),s) if not re.search(r"\b(?:br|ant|v|r)\.",s) else s
    T=s.split()
    return dict(q=j['q'],T=T,flag=flag,perdu=perdu,pre=np_)
F=[final(j) for j in J]
def dec():
    for l in open('dec_L.txt') if os.path.exists('dec_L.txt') else []:
        l=l.rstrip('\n')
        if not l or l[0]=='#': continue
        q,r=l.split(' ',1); f=F[int(q)]
        if r=='!': f['non']=1; continue
        t=' '.join(f['T'])
        for z in r.split(' | '):
            if 0: pass
            elif '=>' in z:
                a,b=z.split('=>'); assert t.count(a)>=1,(q,a,t); t=t.replace(a,b,1)
            else: t=z
        f['T']=t.split(); f['flag']=[]; f['perdu']=[]
dec(); json.dump(F,open('lfin.json','w'),ensure_ascii=False)
if __name__=='__main__':
    print(len(F),'vides',sum(1 for x in F if not x),'marqués',sum(1 for x in F if x and x['flag']),'perdus',sum(1 for x in F if x and x['perdu']))
    if sys.argv[1:2]==['pl']:
        from PIL import Image,ImageDraw,ImageFont
        ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); LI=[j for j in J]
        for g in map(int,sys.argv[2:]):
            Y=LI[576+g*140:576+g*140+140]; W,HH=400,82; P=Image.new('RGB',(W*5,HH*28),'white'); d=ImageDraw.Draw(P)
            for q,j in enumerate(Y):
                x,y=q%5*W,q//5*HH; x0,y0,x1,y1=j['l']; X0=(j['g'] or [x0-20])[0]; X1=j['d'][2]
                im=Image.open(f"x{j['n']:02d}/n{j['i']}.jpg").convert('RGB').crop((X0,y0-12,X1,y1+10)); s=min((W-6)/im.width,48/im.height); P.paste(im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS),(x+2,y+1))
                fi=F[j['q']]; t=' '.join(fi['T']) if fi else '—'; d.text((x+2,y+50),f"{j['q']}: {t[:60]}",fill='red' if not fi or fi['flag'] else 'blue',font=ft); d.text((x+2,y+65),t[60:130]+('   PERDU '+' '.join(fi['perdu']) if fi and fi['perdu'] else ''),fill='red' if not fi or fi['flag'] else 'blue',font=ft); d.rectangle((x,y,x+W-1,y+HH-1),outline='gray')
            P.save(f'l{g}.png')
