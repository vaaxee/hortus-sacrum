"""Décors de la direction française et cul-de-lampe, tirés de planches anciennes du domaine public.

Usage : python3 -I engine/illustrations/decors_francais.py <dossier des planches>
Les planches se prennent sur archive.org (docs/conception/DIRECTION_FRANCAISE_2026-12-31.md donne ouvrages, éditions, pages) :
  voute.png, rinceaux.png : Decloux et Doury, La Sainte-Chapelle du Palais, 1857 ; v88.png, v248.png : Nolhac, 1912.
Rien n'est redessiné : on découpe, on met un motif bout à bout en miroir, et on teinte en or les photographies de Versailles, qui
sont en noir et blanc.
"""

import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

PLANCHES = Path(sys.argv[1])
DESSINS = Path(__file__).parents[2] / "app/src/lib/design"
OR = ("#2b1803", "#b5862c", "#fff0b8")


def ouvrir(nom):
    return Image.open(PLANCHES / nom).convert("RGB")


def miroir(i):
    r = Image.new("RGB", (i.width * 2, i.height))
    r.paste(i, (0, 0))
    r.paste(ImageOps.mirror(i), (i.width, 0))
    return r


def dorer(i, coupe=1):
    return ImageOps.colorize(ImageOps.autocontrast(i.convert("L"), cutoff=coupe), OR[0], OR[2], mid=OR[1])


def hauteur(i, h):
    return i.resize((round(i.width * h / i.height), h), Image.LANCZOS)


def garder(i, nom, qualite=80):
    p = DESSINS / nom
    i.save(p, quality=qualite, method=6)
    print(nom, i.size, p.stat().st_size)


# sombre : la voûte peinte au-dessus du banc du roi (un des deux disques), et le rinceau du bandeau
x, y, r = 615, 591, 528
v = ouvrir("voute.png").crop((x - r, y - r, x + r, y + r)).resize((960, 960), Image.LANCZOS)
rond = Image.new("L", (1920, 1920), 0)
ImageDraw.Draw(rond).ellipse((4, 4, 1915, 1915), fill=255)
v.putalpha(rond.resize((960, 960), Image.LANCZOS))
garder(v, "francais/voute.webp", 62)
f = ouvrir("rinceaux.png")
garder(hauteur(miroir(f.crop((22, 931, 1180, 1235))), 66), "francais/bande-nuit.webp")

# clair : les moulures du vestibule de la chapelle royale
m = ouvrir("v88.png")
garder(hauteur(dorer(miroir(m.crop((255, 1545, 608, 1838)))), 90), "francais/bande-clair.webp")
# le cadre : la même moulure sur quatre côtés, à onglets, prête pour border-image (tranche de 84 px)
T = 84
tuile = hauteur(dorer(miroir(m.crop((410, 1252, 805, 1492)))), T)
L = tuile.width + 2 * T
rang = Image.new("RGB", (L, T))
for k in range(-1, 3):
    rang.paste(tuile, (T + k * tuile.width, 0))
cote = Image.new("RGB", (L, L))
trapeze = Image.new("L", (L, L), 0)
ImageDraw.Draw(trapeze).polygon([(0, 0), (L, 0), (L - T, T), (T, T)], fill=255)
bande = Image.new("RGB", (L, L))
bande.paste(rang, (0, 0))
for a in (0, 90, 180, 270):
    cote.paste(bande.rotate(a), (0, 0), trapeze.rotate(a))
# l'ombre légère des onglets, comme à la jointure d'un cadre de bois doré
trait = Image.new("L", (L, L), 0)
d = ImageDraw.Draw(trait)
for a, b in (((0, 0), (T, T)), ((L, 0), (L - T, T)), ((0, L), (T, L - T)), ((L, L), (L - T, L - T))):
    d.line([a, b], fill=150, width=2)
cote.paste(Image.new("RGB", (L, L), "#4a2c06"), (0, 0), trait)
garder(cote, "francais/cadre.webp")

# le cul-de-lampe : la vigne et le blé de l'ancien autel du Saint-Sacrement, bronze sur marbre
n = ouvrir("v248.png").crop((2010, 560, 2190, 1075)).rotate(90, expand=True)
masque = n.convert("L").filter(ImageFilter.GaussianBlur(5)).point(lambda p: 255 if p < 150 else 0)
# seule la plus grande pièce : on remplit depuis le milieu et on écarte les taches du marbre
essai = masque.filter(ImageFilter.MedianFilter(9))
centre = next((x, y) for y in range(n.height // 2, n.height) for x in range(n.width // 2, n.width) if essai.getpixel((x, y)))
rempli = essai.copy()
ImageDraw.floodfill(rempli, centre, 128)
masque = rempli.point(lambda p: 255 if p == 128 else 0).filter(ImageFilter.GaussianBlur(2))
# les deux bouts, coupés sur la planche, se perdent
fondu = Image.new("L", n.size)
fondu.putdata([min(255, int(255 * (min(x, n.width - 1 - x) / 40) ** 1.3)) for _ in range(n.height) for x in range(n.width)])
masque = ImageChops.multiply(masque, fondu)
p = dorer(n, 2)
p.putalpha(masque)
garder(p.crop(masque.getbbox()), "pampre.webp", 78)
