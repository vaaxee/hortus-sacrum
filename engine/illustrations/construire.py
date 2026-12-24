"""Illustrations de l'application : télécharge les œuvres de data/programme/illustrations.json depuis les musées
(images du domaine public), les recadre et les réduit, sans retouche, en WebP dans app/static/illustrations/.

    python engine/illustrations/construire.py            # les fichiers manquants
    python engine/illustrations/construire.py --tout     # tout refaire

Des œuvres en couleur seulement : une image presque sans couleur est signalée ici et refusée par
le test illustrations.test.ts. Les dimensions obtenues (`l`, `h`) et la mesure de la couleur (`couleur`) sont écrites dans le JSON, pour réserver la place de l'image avant son
chargement. Les fichiers qui ne sont plus dans le JSON sont retirés.
"""

import io
import json
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageStat

RACINE = Path(__file__).resolve().parents[2]
DONNEES = RACINE / "data" / "programme" / "illustrations.json"
CIBLE = RACINE / "app" / "static" / "illustrations"
LARGEUR, HAUTEUR = 560, 840
SEUIL = 9
# marge rognée par défaut, en % : le bord du papier et le fond de la photographie
MARGE = {"tableau": [1, 1, 1, 1], "enluminure": [2, 2, 2, 2]}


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


def preparer(o: dict, brut: bytes) -> Image.Image:
    im = Image.open(io.BytesIO(brut)).convert("RGB")
    g, h, d, b = (x / 100 for x in o.get("recadrage", MARGE[o["genre"]]))
    im = im.crop((round(im.width * g), round(im.height * h), round(im.width * (1 - d)), round(im.height * (1 - b))))
    im.thumbnail((LARGEUR, HAUTEUR), Image.LANCZOS)
    return im


def couleur(im: Image.Image) -> float:
    """Écart entre les points de l'image et leur propre teinte dominante : proche de 0 pour une gravure, même sur papier
    jauni ou tirée en rouge ; de 10 à 40 pour une peinture."""
    _, a, b = im.convert("RGB").convert("LAB").split()
    return sum(ImageStat.Stat(x).stddev[0] for x in (a, b))


def main() -> None:
    donnees = json.loads(DONNEES.read_text(encoding="utf-8"))
    CIBLE.mkdir(parents=True, exist_ok=True)
    tout = "--tout" in sys.argv

    def une(o: dict) -> None:
        cible = CIBLE / f"{o['id']}.webp"
        if cible.exists() and not tout:
            im = Image.open(cible)
        else:
            im = preparer(o, telecharger(o["fichier"]))
            im.save(cible, "WEBP", quality=68, method=6)
        o["l"], o["h"] = im.size
        o["couleur"] = round(couleur(im), 1)
        if o["couleur"] < SEUIL:
            print(f"presque sans couleur : {o['id']} ({o['couleur']})")

    with ThreadPoolExecutor(6) as ex:
        list(ex.map(une, donnees["oeuvres"]))
    ids = {o["id"] for o in donnees["oeuvres"]}
    for f in CIBLE.glob("*.webp"):
        if f.stem not in ids:
            f.unlink()
    DONNEES.write_text(json.dumps(donnees, ensure_ascii=False, indent="\t") + "\n", encoding="utf-8")
    poids = sum(f.stat().st_size for f in CIBLE.glob("*.webp"))
    print(f"{len(donnees['oeuvres'])} œuvres, {poids / 1e6:.1f} Mo")


if __name__ == "__main__":
    main()
