import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('attr1.py').read())
bad=re.compile(r"^(\d.{0,3}(°|e|%|°une|°que)?|t|t°|f°|4e|D['’]OCTOBRE|«|—|À\.|O|et|ou|Et|Le|en|on|il|Il|Où|Or|que|dit|pour|Les|paru|avez|appris|ayant|saint|faite|\*)$",re.I)
res={};amb=[]
for k in pages:
    if k not in own or not f[k]: continue
    ix,ys=own[k];y=ys[0];n=len(f[k])
    c=sorted(a.get(k,[]))
    if len(c)==n: res[k]=sum(v[0]<y for v in c);continue
    amb.append(k)
print(len(res),len(amb))
