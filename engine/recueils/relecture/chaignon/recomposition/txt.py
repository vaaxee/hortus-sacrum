import json,sys
o=json.load(open(sys.argv[1]+'.json'))
open(sys.argv[1]+'.txt','w').write('\n\n'.join(f"@@@ {p} — {x['num']}\n{x['titre']}\n\n{x['corps']}" for p,x in o.items()))
