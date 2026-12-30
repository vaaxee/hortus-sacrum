"""fin.pkl passé au crible de deux dictionnaires (hunspell latin et français) -> fin2.pkl"""
import pickle,re,subprocess,collections,unicodedata
X=pickle.load(open('fin.pkl','rb')); WL='/tmp/claude-0/s/446290656762/scratchpad/wl/la/la'
def norme(w,lg):
    w=w.strip('.,;:!?*«»()†—"\' ’').replace('’',"'").replace('-','')
    if lg: w=w.replace('æ','ae').replace('œ','oe').replace('Æ','Ae').replace('Œ','Oe').replace('j','i').replace('J','I')
    return w
def bons(ws,lg):
    ws=sorted(ws); p=subprocess.run(['hunspell','-d',WL if lg else 'fr_FR','-i','utf-8','-l'],input='\n'.join(ws),text=True,capture_output=True); return set(ws)-set(p.stdout.split('\n'))
B={}
for lg in (True,False):
    V=set()
    for x in X:
        if x[5]==lg:
            n=norme(x[6],lg)
            if re.fullmatch(r"[^\W\d_]+('[^\W\d_]+)?",n) and len(n)>2: V|={n,n.lower(),n.capitalize()}|{n[:-3]}|{n[:-2]} if lg else {n,n.lower(),n.capitalize()}
    B[lg]=bons({v for v in V if v},lg)
out=[]
for x in X:
    n=norme(x[6],x[5]); b=B[x[5]]; v={n,n.lower(),n.capitalize()}
    if not re.search(r'[a-zà-ÿæœ][A-ZÆŒ]',n) and re.fullmatch(r"[^\W\d_]+('[^\W\d_]+)?",n) and len(n)>2 and (v&b or x[5] and (n[-3:] in('que',) and {n[:-3],n[:-3].lower()}&b or n[-2:]=='ve' and n[:-2].lower() in b)): continue
    out.append(x)
pickle.dump(out,open('fin2.pkl','wb')); print(len(X),len(out),collections.Counter(o[0] for o in out))
