"""Illustrations de l'application : télécharge les œuvres de data/programme/illustrations.json depuis les musées
(images du domaine public), les recadre et les réduit, sans retouche, en WebP. Deux jeux de la même image :
app/static/illustrations/ (560 de large, gardé d'avance sur l'appareil) et app/static/oeuvres/ (1200 de large quand
l'original du musée le permet, jamais agrandie ; chargée seulement là où l'image est montrée en grand).

    python engine/illustrations/construire.py            # les fichiers manquants
    python engine/illustrations/construire.py --tout     # tout refaire

Des œuvres en couleur seulement : une image presque sans couleur est signalée ici et refusée par
le test illustrations.test.ts. Seule exception, cinq gravures (`gravures`), que ce script ne refait pas. `grecques` et `francaises` : les fonds d’or et les œuvres françaises réservés à ces
directions, préparés de même. Écrits dans le JSON : les dimensions (`l`, `h`, et `grand` : largeur et hauteur du grand
fichier), la mesure de la couleur (`couleur`) et la teinte moyenne (`fond`), montrée pendant le chargement. Les fichiers qui ne sont plus dans le JSON sont retirés.

`detourage`, sur les seules œuvres rondes, cintrées ou à pignon qui le demandent : le fond de la photographie, hors du panneau,
est rendu transparent ; l'œuvre n'est pas touchée. `depuis` : les coins (hg, hd, bg, bd) ou les côtés (g, d) d'où l'on part ;
`seuil` : écart admis avec la teinte trouvée là ; `bord` : suivre aussi tout le tour de l'image ; `lisere` : points de plus à
ôter (liseré laissé par le musée). Chaque valeur est réglée et contrôlée à l'œil.
"""

import io
import json
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from functools import cache
from http.client import HTTPException
from pathlib import Path
from threading import Lock
from urllib.error import HTTPError

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

RACINE = Path(__file__).resolve().parents[2]
DONNEES = RACINE / "data" / "programme" / "illustrations.json"
CIBLE = RACINE / "app" / "static" / "illustrations"
GRANDES = RACINE / "app" / "static" / "oeuvres"
PETIT = (560, 840)
GRAND = (1200, 1800)
QUALITE = {PETIT: 68, GRAND: 62}
# Wikimedia : un robot qui se nomme, et ses vignettes de tailles convenues (1280, 960) plutôt que les originaux. Depuis le
# 1er janvier 2027 il refuse un robot sans adresse de contact : ne pas contourner ; les fichiers livrés ne se redemandent pas.
AGENT = "ArtImageFetchBot/1.0"
SEUIL = 9
# marge rognée par défaut, en % : le bord du papier et le fond de la photographie
MARGE = {"tableau": [1, 1, 1, 1], "enluminure": [2, 2, 2, 2], "émail": [1, 1, 1, 1]}


def telecharger(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": AGENT})
    for essai in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except HTTPError as e:
            if e.code == 429 or essai == 3:  # trop de demandes : voir telecharger_commons
                raise RuntimeError(url) from e
            time.sleep(2**essai)
        except (OSError, HTTPException) as e:  # les serveurs d'images refusent parfois les demandes rapprochées
            if essai == 3:
                raise RuntimeError(url) from e
            time.sleep(2**essai)
    raise AssertionError


UN_A_UN = Lock()


@cache
def telecharger_commons(url: str) -> bytes:
    """Wikimedia Commons : un fichier à la fois, en attendant le temps demandé quand il refuse ; le même sert aux deux tailles."""
    for _ in range(30):
        try:
            return telecharger(url)
        except RuntimeError as e:
            cause = e.__cause__
            if not isinstance(cause, HTTPError) or cause.code != 429:
                raise
            time.sleep(int(cause.headers.get("Retry-After") or 15) + 1)
    raise RuntimeError(url)


def original(o: dict, taille: tuple[int, int]) -> bytes:
    if "wikimedia" in o["fichier"]:
        with UN_A_UN:
            return telecharger_commons(o["fichier"])
    return telecharger(o["fichier"] if taille == PETIT else adresse_grande(o))


def adresse_grande(o: dict) -> str:
    """La même image, dans la plus grande taille utile que donne le musée."""
    u = o["fichier"]
    if "clevelandart" in u:
        return u.replace("_web.jpg", "_print.jpg")
    if "metmuseum" in u:
        return u.replace("/web-large/", "/original/")
    if "artic.edu" in u:  # au-delà de 1200, ce serveur renvoie 843
        info = json.loads(telecharger(u.split("/full/")[0] + "/info.json"))
        return u.replace("/843,/", "/1200,/") if info["width"] >= 1200 else u
    if re.search("thewalters|cdn-zbiory|cloudfront|musees-reims", u):  # une seule taille
        return u
    base, region = re.match(r"(https://(?:[^/]+/iiif(?:/image|/2)?/(?:yuag:)?[0-9a-f-]+|iiif\.micr\.io/\w+))/([^/]+)/", u).groups()
    info = json.loads(telecharger(base + "/info.json"))
    pl, ph = map(float, region[4:].split(",")[2:]) if region.startswith("pct:") else (100, 100)
    l, h = info["width"] * pl / 100, info["height"] * ph / 100
    k = min(1, 1300 / l, 1900 / h)  # jamais plus que l'original
    # deux points de moins : ce serveur refuse d'agrandir, même d'un arrondi
    return re.sub(r"/!\d+,\d+/", f"/!{int(l * k) - 2},{int(h * k) - 2}/", u)


def preparer(o: dict, brut: bytes, taille: tuple[int, int]) -> Image.Image:
    im = Image.open(io.BytesIO(brut)).convert("RGB")
    g, h, d, b = (x / 100 for x in o.get("recadrage", MARGE[o["genre"]]))
    im = im.crop((round(im.width * g), round(im.height * h), round(im.width * (1 - d)), round(im.height * (1 - b))))
    im.thumbnail(taille, Image.LANCZOS)
    if "detourage" in o:
        im.putalpha(ImageChops.invert(fond_de_photo(im, **o["detourage"])))
    return im


def fond_de_photo(im: Image.Image, depuis: list[str], seuil: int, bord: bool = False, lisere: int = 0) -> Image.Image:
    """Le fond de la photographie autour du panneau (blanc : à ôter), rempli de proche en proche depuis les points donnés."""
    petite = im.copy()
    petite.thumbnail((600, 900), Image.LANCZOS)
    l, h = petite.size
    lisse = petite.filter(ImageFilter.MedianFilter(3))
    coins = {"hg": (0, 0), "hd": (l - 1, 0), "bg": (0, h - 1), "bd": (l - 1, h - 1)}
    points = [coins[k] for k in depuis if k in coins]
    points += [(0 if k == "g" else l - 1, h * i // 20) for k in depuis if k in ("g", "d") for i in range(1, 20)]
    masque = Image.new("L", petite.size, 0)
    n = max(3, l // 100)
    for x, y in points:
        x0, y0 = min(x, l - n), min(y, h - n)
        teinte = lisse.crop((x0, y0, x0 + n, y0 + n)).resize((1, 1), Image.BOX).getpixel((0, 0))
        proche = Image.new("L", petite.size, 255)
        for canal, t in zip(lisse.split(), teinte):
            proche = ImageChops.darker(proche, canal.point(lambda v, t=t: 255 if abs(v - t) <= seuil else 0))
        # un point de marge tout autour : avec `bord`, le remplissage fait le tour de l'image
        cadre = Image.new("L", (l + 2, h + 2), 255 if bord else 0)
        cadre.paste(proche, (1, 1))
        cadre.putpixel((x + 1, y + 1), 255)
        ImageDraw.floodfill(cadre, (x + 1, y + 1), 128)
        rempli = cadre.crop((1, 1, l + 1, h + 1)).point(lambda v: 255 if v == 128 else 0)
        masque = ImageChops.lighter(masque, rempli)
    # un point pris sur la bordure, puis un bord adouci
    masque = masque.filter(ImageFilter.MaxFilter(3 + 2 * lisere)).filter(ImageFilter.GaussianBlur(0.7))
    return masque.resize(im.size, Image.BICUBIC)


def sur_l_oeuvre(im: Image.Image) -> Image.Image | None:
    """Ce qui compte dans les mesures : l'œuvre, sans le fond ôté."""
    return im.getchannel("A").point(lambda v: 255 if v > 128 else 0) if im.mode == "RGBA" else None


def couleur(im: Image.Image) -> float:
    """Écart entre les points de l'image et leur propre teinte dominante : proche de 0 pour une gravure, même sur papier
    jauni ou tirée en rouge ; de 10 à 40 pour une peinture."""
    _, a, b = im.convert("RGB").convert("LAB").split()
    return sum(ImageStat.Stat(x, sur_l_oeuvre(im)).stddev[0] for x in (a, b))


def une_taille(o: dict, dossier: Path, taille: tuple[int, int], tout: bool) -> Image.Image:
    cible = dossier / f"{o['id']}.webp"
    if cible.exists() and not tout:
        return Image.open(cible)
    im = preparer(o, original(o, taille), taille)
    im.save(cible, "WEBP", quality=QUALITE[taille], method=6)
    return im


def main() -> None:
    donnees = json.loads(DONNEES.read_text(encoding="utf-8"))
    for dossier in (CIBLE, GRANDES):
        dossier.mkdir(parents=True, exist_ok=True)
    tout = "--tout" in sys.argv
    oeuvres = donnees["oeuvres"] + donnees["grecques"] + donnees["francaises"]

    def une(o: dict) -> None:
        im = une_taille(o, CIBLE, PETIT, tout)
        o["l"], o["h"] = im.size
        o["couleur"] = round(couleur(im), 1)
        if "detourage" in o:
            o["fond"] = "#%02x%02x%02x" % tuple(round(v) for v in ImageStat.Stat(im.convert("RGB"), sur_l_oeuvre(im)).mean)
        else:
            o["fond"] = "#%02x%02x%02x" % im.convert("RGB").resize((1, 1), Image.BOX).getpixel((0, 0))
        grand = une_taille(o, GRANDES, GRAND, tout)
        if grand.width < im.width:  # le Met donne parfois un « original » plus petit que son image d'écran
            im.save(GRANDES / f"{o['id']}.webp", "WEBP", quality=QUALITE[PETIT], method=6)
            grand = im
        o["grand"] = list(grand.size)
        if o["couleur"] < SEUIL:
            print(f"presque sans couleur : {o['id']} ({o['couleur']})")

    with ThreadPoolExecutor(4) as ex:
        list(ex.map(une, oeuvres))
    # les gravures de Doré (`gravures`) viennent d'un PDF, redressées une à une : gardées telles que livrées
    ids = {o["id"] for o in oeuvres + donnees["gravures"]}
    for f in [*CIBLE.glob("*.webp"), *GRANDES.glob("*.webp")]:
        if f.stem not in ids:
            f.unlink()
    DONNEES.write_text(json.dumps(donnees, ensure_ascii=False, indent="\t") + "\n", encoding="utf-8")
    for dossier in (CIBLE, GRANDES):
        poids = sum(f.stat().st_size for f in dossier.glob("*.webp"))
        print(f"{dossier.name} : {len(oeuvres)} œuvres, {poids / 1e6:.1f} Mo")
    restees = [f"{o['id']} ({o['grand'][0]})" for o in oeuvres if o["grand"][0] < 1000]
    print(f"grand fichier de moins de 1000 de large ({len(restees)}) : {', '.join(restees)}")


if __name__ == "__main__":
    main()
