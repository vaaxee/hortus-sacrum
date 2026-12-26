import json,re,difflib,collections
R=__import__('os').environ['DEPOT']+'/data/recueils/hamon.json'
import subprocess
E=json.loads(subprocess.run(['git','-C',__import__('os').environ['DEPOT'],'show','3192f43:data/recueils/hamon.json'],capture_output=True,text=True).stdout)['entrees']
f=json.load(open('final.json'));d=json.load(open('debuts.json'));a=json.load(open('appels.json'))
def notes(e):
    c=e['corps'].split('### Notes')
    if len(c)<2: return []
    return [re.sub(r'^\d+\.\s*','',x.strip()) for x in re.split(r'\n\s*\n(?=\d+\. )',c[1].strip()) if x.strip()]
nz=lambda s:re.sub(r'[^a-z]','',s.lower().replace('æ','ae').replace('œ','oe'))
def sim(x,y):
    x,y=nz(x),nz(y)
    return difflib.SequenceMatcher(None,x,y,autojunk=False).ratio() if x and y else 0
# suite des pages et entrees dans l'ordre du livre
key=lambda k:tuple(map(int,k.split('-')))
pages=sorted(f,key=key)
