# susp.py rLOT… : tournures suspectes dans le corps
import json,re,sys
PN=set('Dieu Jésus Seigneur Christ Père Fils Esprit Marie Pierre Paul Jean Judas David Israël Église Eglise Satan Augustin Bernard Marthe Madeleine Sauveur Apôtre Apôtres Calvaire Providence Celui Tout-Puissant'.split())
for f in sys.argv[1:]:
  for p,x in json.load(open(f+'.json')).items():
    n=x['corps'].split('### Notes')[0];v=set()
    for rx in (r' [,.](?!\.)',r'[a-zé][A-ZÉ]',r'#°|°\s*\.',r'[^\w\s.,;:!?«»’()\-—°\n#&]',r'(?<!\bvous )\b(?!vous|nous)(\w+) \1\b',r'\bà (été|dit|eu|fait|pas|que)\b',r'\ba (la|le|un|une|ce|son|sa|mes|mon)\b',r'\w- \w|\w - \w',r'[a-zé,]\n\n[a-z]',r'[^.!?»:)]\n\n(?!#)',r' [bcdefghijkpqrstuvwxz] ',r'\d',r'[a-z]»? [A-ZÉ][a-zé]*',r' [«»] ?$|« »|\n\n[a-z]',r'MÉDITATION|SECTION|[IVX]{3,}\b',r'É|À'):
      for m in re.finditer(rx,n):
        a,b=m.start(),m.end();s=n[max(0,a-28):b+28].replace('\n','¶')
        if rx==r'\d' and (re.search(r'\([^)]*$',n[max(0,a-40):a]) or n[b:b+1]=='°' and n[max(0,a-2):a] in('','\n\n')): continue
        if rx.startswith('[a-z]»?') and (n[a:b].split()[-1] in PN or re.search(r'aint[es]* $|’$',n[:a+1]) or n[b:b+1]=='’' and 0): continue
        if rx=='É|À' and n[max(0,a-1):a]!='': 
            if n[a]=='É': continue
        if (a//8) in v: continue
        v.add(a//8);print(p,s,end=' ▪ ')
  print()
  for p,x in json.load(open(f+'.json')).items():
    n=x['corps'].split('### Notes')[0];o=0
    for m in re.finditer('[«»]',n):
        if (m[0]=='«')==o: print(p,'GUIL',n[max(0,m.start()-40):m.end()+30].replace('\n','¶'))
        o=m[0]=='«'
