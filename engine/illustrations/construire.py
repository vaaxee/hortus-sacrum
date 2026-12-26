"""Illustrations de l'application : télécharge les œuvres de data/programme/illustrations.json depuis les musées
(images du domaine public), les recadre et les réduit, sans retouche, en WebP. Deux jeux de la même image :
app/static/illustrations/ (560 de large, gardé d'avance sur l'appareil) et app/static/oeuvres/ (1200 de large quand
l'original du musée le permet, jamais agrandie ; chargée seulement là où l'image est montrée en grand).

    python engine/illustrations/construire.py            # les fichiers manquants
    python engine/illustrations/construire.py --tout     # tout refaire

Des œuvres en couleur seulement : une image presque sans couleur est signalée ici et refusée par
le test illustrations.test.ts. `grecques` : les fonds d'or réservés à la direction grecque, préparés de même. Écrits dans le JSON : les dimensions (`l`, `h`, et `grand` : largeur et hauteur du grand
fichier), la mesure de la couleur (`couleur`) et la teinte moyenne (`fond`), montrée pendant le chargement. Les fichiers qui ne sont plus dans le JSON sont retirés.
"""

import io
import json
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageStat

RACINE = Path(__file__).resolve().parents[2]
DONNEES = RACINE / "data" / "programme" / "illustrations.json"
CIBLE = RACINE / "app" / "static" / "illustrations"
GRANDES = RACINE / "app" / "static" / "oeuvres"
PETIT = (560, 840)
GRAND = (1200, 1800)
QUALITE = {PETIT: 68, GRAND: 62}
SEUIL = 9
# marge rognée par défaut, en % : le bord du papier et le fond de la photographie
MARGE = {"tableau": [1, 1, 1, 1], "enluminure": [2, 2, 2, 2], "émail": [1, 1, 1, 1]}


def telecharger(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    for essai in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except OSError as e:  # les serveurs d'images refusent parfois les demandes rapprochées
            if essai == 3:
                raise RuntimeError(url) from e
            time.sleep(2**essai)
    raise AssertionError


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
    base, region = re.match(r"(https://[^/]+/iiif(?:/image)?/[0-9a-f-]+)/([^/]+)/", u).groups()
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
    return im


def couleur(im: Image.Image) -> float:
    """Écart entre les points de l'image et leur propre teinte dominante : proche de 0 pour une gravure, même sur papier
    jauni ou tirée en rouge ; de 10 à 40 pour une peinture."""
    _, a, b = im.convert("RGB").convert("LAB").split()
    return sum(ImageStat.Stat(x).stddev[0] for x in (a, b))


def une_taille(o: dict, dossier: Path, taille: tuple[int, int], tout: bool) -> Image.Image:
    cible = dossier / f"{o['id']}.webp"
    if cible.exists() and not tout:
        return Image.open(cible)
    im = preparer(o, telecharger(o["fichier"] if taille == PETIT else adresse_grande(o)), taille)
    im.save(cible, "WEBP", quality=QUALITE[taille], method=6)
    return im


def main() -> None:
    donnees = json.loads(DONNEES.read_text(encoding="utf-8"))
    for dossier in (CIBLE, GRANDES):
        dossier.mkdir(parents=True, exist_ok=True)
    tout = "--tout" in sys.argv
    oeuvres = donnees["oeuvres"] + donnees["grecques"]

    def une(o: dict) -> None:
        im = une_taille(o, CIBLE, PETIT, tout)
        o["l"], o["h"] = im.size
        o["couleur"] = round(couleur(im), 1)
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
    ids = {o["id"] for o in oeuvres}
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
