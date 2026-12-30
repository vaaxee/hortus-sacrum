"""plage.py tome entree "début" "fin" < texte : ajoute à ret2.txt une plage réécrite d'après l'image (alinéas séparés par une ligne vide)"""
import sys,re
t,e,a,b=sys.argv[1:]; x=sys.stdin.read().strip('\n')
x=re.sub(r'\n+','⏎⏎',x)
open('ret2.txt','a').write(f"{t} {e}\t{a}[…]{b}\t{x}\n" if b else f"{t} {e}\t{a}\t{x}\n")
