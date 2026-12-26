import json,re,collections
from spellchecker import SpellChecker
sp=SpellChecker(language='fr')
d=json.load(open('/tmp/claude-0/s/751796777212/scratchpad/hamon/h0.json'))
voc=collections.Counter(w.lower() for e in d['entrees'] for w in re.findall(r"[A-Za-zÀ-ÿœŒæÆ]+",e['corps'].split('### Notes')[0]+e['sommaire']))
def connu(w): w=w.lower(); return w in sp or voc[w]>=6
def mots(x): return [w for w in x if w[0].isalpha()]
