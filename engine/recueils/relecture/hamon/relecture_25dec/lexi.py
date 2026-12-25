import json,re,sys,glob,pickle,os
S='/tmp/claude-0/s/751796777212/scratchpad/hamon/';sys.path.insert(0,S+'lex/spy')
_p=S+'lex/w.pkl'
if os.path.exists(_p): MOTS=pickle.load(open(_p,'rb'))
else:
    MOTS=set(json.load(open(glob.glob(S+'lex/x-an*/package/index.json')[0])));pickle.dump(MOTS,open(_p,'wb'))
_d=None;_c={}
def connu(w):
    """w : mot, casse quelconque"""
    global _d
    if w in _c:return _c[w]
    l=w.lower()
    ok=l in MOTS
    if not ok:
        if _d is None:
            from spylls.hunspell import Dictionary
            _d=Dictionary.from_files(glob.glob(S+'lex/x-dic*/package')[0]+'/index')
        ok=any(_d.lookup(x) for x in dict.fromkeys((w,l,l.capitalize())))
    _c[w]=ok;return ok
