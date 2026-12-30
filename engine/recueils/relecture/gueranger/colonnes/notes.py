"""notes de bas de page intercalées dans le texte, relues sur l'image : rangées sous « ### Notes », avec leur page"""
OFF={15:15,14:5,13:9,12:11,11:11,10:11,9:13,8:13,4:11,3:7,1:35}
def notes(F):
    n=0
    for l in sorted(open('notes.txt'),key=lambda l:tuple(map(int,l.split('\t')[:3]))):
        t,e,p,s=l.rstrip('\n').split('\t'); k=(int(t),int(e)); y=F[k][2].rstrip()
        F[k][2]=y+('' if '### Notes' in y else '\n\n### Notes')+f'\n\nPage {int(p)-OFF[int(t)]} : {s}'; n+=1
    return n
