"""oupage.py tome "mots…" : pages (n) contenant la suite de mots"""
import re,sys,html,unicodedata
def cl(s): return re.sub(r'[^a-z]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
x=open(f'/tmp/claude-0/s/446290656762/scratchpad/gue/x{int(sys.argv[1]):02d}/d.xml',encoding='utf8',errors='ignore').read()
P=re.split(r'<OBJECT ',x)[1:]; T=[cl(' '.join(html.unescape(w) for w in re.findall(r'<WORD[^>]*>([^<]*)</WORD>',p))) for p in P]
for q in sys.argv[2:]: print(q[:40],[i for i,t in enumerate(T) if cl(q) in t])
