"""vr.py MD : versets et répons de l'édition (V. et R., que la couche texte lit « . », « *. », « v. », « V. », « R. »,
« B. ») rendus par ℣ et ℟ ; deux versets collés (« vous.. Bénissons ») séparés. Réécrit MD."""
import re, sys
t = open(sys.argv[1]).read()
# versets collés à la phrase précédente : « …vous.. Bénissons » ; « …rendues.. Que les âmes »
t = re.sub(r'(?<=[\wÀ-ÿ!?»)])\.\. (?=[A-ZÀ-Ý])', '.\n\n. ', t)
t = re.sub(r'(?<=[\wÀ-ÿ!?»)]) ; ?\. (?=Priez)', ' ;\n\n. ', t)
t = re.sub(r'(?<=[.!?]) (V\.|B\.|R\.) (?=[A-ZÀ-Ý])', r'\n\n\1 ', t)
t = re.sub(r'(?m)^(?:\*\.|\.|v\.|V\.|y\.) ?(?=\S)', '℣ ', t)
t = re.sub(r'(?m)^(?:R\.|B\.) ?(?=\S)', '℟ ', t)
t = re.sub(r'(?m)^(℣ [^\n]*?) ; R\. ', r'\1 ;\n\n℟ ', t)
P = t.split('\n\n')
for i in range(1, len(P)):
    if P[i].startswith('℣ ') and P[i - 1].startswith('℣ ') and re.match(r'℣ (Et |Priez|Apaisez|Délivrez)', P[i]):
        P[i] = '℟ ' + P[i][2:]
t = '\n\n'.join(P)
open(sys.argv[1], 'w').write(t)
